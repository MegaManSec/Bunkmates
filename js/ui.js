(() => {
  "use strict";
  const E = Engine;
  const $ = (id) => document.getElementById(id);
  const chart = $("chart"),
    board = $("board"),
    sheet = $("sheet"),
    dates = $("dates"),
    msg = $("msg"),
    wonBox = $("won");
  const modes = [...document.querySelectorAll(".mode")];
  const coarse = matchMedia("(pointer: coarse)");
  const STORAGE_KEY = "bunkmates";
  const VERSION = 3;
  const MAX = E.LEVELS.length;
  const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const HEAD = 44;
  const HOVER_DELAY = 1500;

  const state = {
    p: null,
    st: null,
    history: [],
    moves: 0,
    won: false,
    hard: 1,
  };
  let geo = null,
    bars = [],
    labels = [],
    days = [],
    months = [],
    cols = [],
    beds = [],
    roomEls = [],
    veils = [],
    links = [],
    lines = [],
    names = [],
    twin = null;
  let ghost = null,
    band = null,
    cap = null,
    tag = null,
    rail = null,
    grid = null,
    corner = null,
    gutter = null,
    drag = null,
    pending = null,
    hinted = null,
    spotted = null;
  let width = 0,
    known = null,
    wonTimer = 0,
    hoverTimer = 0;

  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const bedOf = (r) => r - state.p.rooms[state.p.rowRoom[r]].start + 1;
  const spotName = (r) => {
    const i = state.p.rowRoom[r];
    return state.p.rooms[i].beds > 1
      ? `${names[i]}, bed ${bedOf(r)}`
      : names[i];
  };
  const wrongAt = (s, r) => state.p.rowType[r] !== state.p.segType[s];
  const kindName = (size) => (size > 1 ? `${size}-bed dorm` : "single room");
  const withArticle = (size) =>
    (size === 8 || size === 11 || size === 18 ? "an " : "a ") + kindName(size);
  const firstDay = (seed) => Date.UTC(2026, 5, 1) + (seed % 92) * 864e5;
  const dayLabel = (c) => {
    const d = new Date(firstDay(state.p.seed) + c * 864e5);
    return `${WD[d.getUTCDay()]} ${d.getUTCDate()}`;
  };
  const newSeed = () => Math.floor(Math.random() * 2147483647);
  const pack = (st) => ({ rows: Array.from(st.rows), off: Array.from(st.off) });
  const unpack = (x) =>
    x && Array.isArray(x.rows) && Array.isArray(x.off)
      ? { rows: Int16Array.from(x.rows), off: Int8Array.from(x.off) }
      : null;

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.version === VERSION) return saved;
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    return {};
  }
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot()));
    } catch {}
  }
  function snapshot() {
    return {
      version: VERSION,
      level: state.p.level,
      seed: state.p.seed,
      hard: state.hard,
      at: pack(state.st),
      history: state.history.slice(-400),
      moves: state.moves,
    };
  }

  function open(level, seed, hard, restore) {
    const p = E.generate(level, seed, hard);
    Object.assign(state, {
      p,
      st: E.begin(p),
      history: [],
      moves: 0,
      won: false,
      hard,
    });
    closeWon();
    const at = restore && unpack(restore.at);
    if (at && E.valid(p, at)) {
      state.st = at;
      state.moves = restore.moves | 0;
      state.history = Array.isArray(restore.history)
        ? restore.history.filter((h) => h && h.seg >= 0 && h.seg < p.S)
        : [];
    }
    drag = pending = hinted = spotted = known = null;
    chart.classList.add("still");
    chart.classList.remove("won");
    buildChart();
    measure();
    paint();
    board.scrollTop = board.scrollLeft = 0;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => chart.classList.remove("still")),
    );
    const info = E.status(p, state.st);
    if (info.solved) win(false);
    else say(tipFor(info));
    save();
  }

  function mk(cls, parent = chart) {
    const d = document.createElement("div");
    d.className = cls;
    parent.appendChild(d);
    return d;
  }
  function buildChart() {
    const p = state.p,
      first = firstDay(p.seed);
    chart.textContent = "";
    dates.textContent = "";
    cols = [];
    days = [];
    months = [];
    beds = [];
    roomEls = [];
    veils = [];
    links = [];
    lines = [];
    bars = [];
    labels = [];
    names = [];
    twin = new Int16Array(p.S).fill(-1);
    for (const [x, y] of p.cuts) {
      twin[x] = y;
      twin[y] = x;
    }
    corner = mk("corner", dates);
    gutter = mk("gutter");
    grid = mk("grid");
    let dorm = 0,
      single = 0;
    for (const room of p.rooms)
      names.push(
        room.beds > 1
          ? "Dorm " + String.fromCharCode(65 + dorm++)
          : "Single " + ++single,
      );
    for (let c = 0; c <= p.D; c++) {
      const date = new Date(first + c * 864e5),
        wd = date.getUTCDay(),
        we = wd === 0 || wd === 6;
      if (we) cols.push({ el: mk("col we"), c });
      const d = mk("day" + (we ? " we" : ""), dates);
      d.innerHTML = `<span>${WD[wd]}</span><b>${date.getUTCDate()}</b>`;
      d.dataset.wd = WD[wd];
      days.push(d);
      if (!c || date.getUTCDate() === 1) {
        const m = mk("month label", dates);
        m.textContent = MONTHS[date.getUTCMonth()];
        months.push({ el: m, c });
      }
    }
    days[p.D].classList.add("end");
    months[months.length - 1].el.classList.add("end");
    cap = mk("cap", dates);
    p.rooms.forEach((room, i) => {
      const el = mk(room.beds > 1 ? "room" : "room flat", gutter);
      el.innerHTML = `<b>${names[i]}</b><span>${room.beds} beds</span><i></i>`;
      roomEls.push(el);
    });
    for (let r = 0; r < p.R; r++) {
      lines.push(mk("line"));
      const b = mk("bed", gutter);
      b.textContent = bedOf(r);
      beds.push(b);
    }
    p.rooms.forEach(() => lines.push(mk("line edge")));
    rail = mk("rail", gutter);
    band = mk("band");
    for (let s = 0; s < p.S; s++) {
      const b = mk("bar");
      b.dataset.seg = s;
      b.tabIndex = 0;
      b.setAttribute("role", "button");
      b.innerHTML =
        '<span class="body"><span class="shape"><span class="fill"></span></span><span class="name"></span></span>';
      b.style.setProperty("--s", p.segStart[s]);
      bars.push(b);
      labels.push(b.querySelector(".name"));
    }
    p.cuts.forEach(() => links.push(mk("link")));
    p.rooms.forEach(() => veils.push(mk("veil")));
    ghost = mk("ghost");
    tag = mk("tag");
    const booked = Math.round(
      (100 * E.occ(p, E.begin(p)).filter((x) => x >= 0).length) / (p.R * p.D),
    );
    $("level").textContent = p.level;
    $("prev").disabled = p.level <= 1;
    $("next").disabled = p.level >= MAX;
    $("whole").hidden = p.rooms.length >= E.LEVELS[MAX - 1].rooms.length;
    $("size").textContent =
      `${p.rooms.length} rooms · ${p.R} beds · ${booked}% booked`;
    $("par").textContent = p.par;
    $("parlabel").textContent = p.proven ? "Par" : "Par (best known)";
    $("advance").textContent = p.level >= MAX ? "Another hostel" : "Next level";
    modes.forEach((m) =>
      m.setAttribute("aria-pressed", String(+m.dataset.hard === state.hard)),
    );
  }

  function measure() {
    const p = state.p,
      n = p.D + 1;
    width = board.clientWidth;
    const slim = width < 640,
      bedW = slim ? 20 : 26,
      base = slim ? 68 : 92;
    const cw = Math.max(20, Math.floor((width - base - bedW) / n));
    const roomW = Math.max(base, width - bedW - n * cw),
      labelW = roomW + bedW,
      W = labelW + n * cw;
    const rh = coarse.matches ? 25 : 17,
      gap = rh >= 22 ? 2 : 1,
      fs = rh >= 22 ? 11.5 : 10,
      rowY = [];
    for (let r = 0; r < p.R; r++) rowY.push(2 + r * rh + p.rowRoom[r]);
    const tall = p.R * rh + p.rooms.length - 1;
    dates.classList.toggle("tight", cw < 30);
    chart.classList.toggle("slim", slim);
    sheet.style.width = W + "px";
    chart.style.height = tall + 4 + "px";
    grid.style.cssText = `left:${labelW}px;top:2px;width:${n * cw}px;height:${tall}px;background-size:${cw}px 100%;background-position:${cw >> 1}px 0`;
    chart.style.setProperty("--fs", fs + "px");
    const barH = rh - 1 - 2 * gap,
      tip = Math.min(Math.round(barH * 0.55), (cw - 3) >> 1),
      slope = Math.hypot(tip, barH / 2) / (barH / 2);
    const shape = {
      tip,
      "fill-shoulder": tip * (1 - 2 / barH) + slope - 1,
      "fill-point": slope - 1,
    };
    for (const [name, px] of Object.entries(shape))
      chart.style.setProperty("--" + name, px.toFixed(2) + "px");
    corner.style.width = gutter.style.width = labelW + "px";
    rail.style.left = labelW - 1 + "px";
    p.rooms.forEach((room, i) => {
      const top = rowY[room.start],
        high = room.beds * rh;
      roomEls[i].style.cssText =
        `top:${top + 1}px;height:${high - 1}px;width:${roomW}px`;
      veils[i].style.cssText = `top:${top + 1}px;height:${high - 1}px`;
      lines[p.R + i].style.top = top + high + "px";
    });
    for (const col of cols)
      col.el.style.cssText = `left:${labelW + col.c * cw}px;width:${cw}px;top:2px;height:${tall}px`;
    months.forEach((m, i) => {
      const next = i + 1 < months.length ? months[i + 1].c : n;
      m.el.style.cssText = `left:${labelW + m.c * cw}px;width:${(next - m.c) * cw}px`;
    });
    for (let c = 0; c < n; c++) {
      days[c].style.cssText = `left:${labelW + c * cw}px;width:${cw}px`;
      days[c].firstChild.textContent =
        cw < 34 ? days[c].dataset.wd.slice(0, 2) : days[c].dataset.wd;
    }
    for (let r = 0; r < p.R; r++) {
      lines[r].style.cssText = `top:${rowY[r]}px;left:${roomW}px`;
      lines[r].hidden = r === p.rooms[p.rowRoom[r]].start;
      beds[r].style.cssText =
        `left:${roomW}px;top:${rowY[r] + 1}px;width:${bedW}px;height:${rh - 1}px;line-height:${rh - 1}px`;
    }
    geo = {
      cw,
      rh,
      labelW,
      rowY,
      fs,
      gap,
      W,
      tip,
    };
  }

  const leftOf = (night) => geo.labelW + night * geo.cw + (geo.cw >> 1);
  function nameFor(g, fit) {
    if (g.name.length <= fit) return g.name;
    const short = `${g.first} ${g.last[0]}.`;
    if (short.length <= fit) return short;
    return g.first.length <= fit ? g.first : g.first.slice(0, Math.max(0, fit));
  }
  function paint(st = state.st, only = null) {
    const p = state.p,
      { cw, rh, rowY, tip, fs, gap } = geo;
    const info = E.status(p, st),
      list = only || p.order;
    for (const s of list) {
      const b = bars[s],
        g = p.groups[p.segGroup[s]],
        r = st.rows[s];
      const from = p.segStart[s] + st.off[s],
        len = p.segEnd[s] - p.segStart[s],
        ok = info.ok[g.id] === 1;
      b.classList.toggle("todo", !ok);
      b.classList.toggle(
        "away",
        st.off[s] !== 0 || p.rowType[r] !== p.segType[s],
      );
      if (drag && s === drag.seg) continue;
      const t = twin[s],
        joined = t >= 0 && st.rows[t] === r && !st.off[t] && !st.off[s];
      const w = len * cw + 1;
      const flatL = joined && t < s,
        flatR = joined && t > s;
      b.classList.toggle("flat-l", flatL);
      b.classList.toggle("flat-r", flatR);
      b.style.left = leftOf(from) + "px";
      b.style.top = rowY[r] + 1 + gap + "px";
      b.style.width = w + "px";
      b.style.height = rh - 1 - 2 * gap + "px";
      if (only) continue;
      const tLen = joined ? p.segEnd[t] - p.segStart[t] : 0;
      const quiet = joined && (tLen > len || (tLen === len && t < s));
      labels[s].textContent = quiet
        ? ""
        : nameFor(
            g,
            Math.floor((w - 4 - 0.6 * tip * (2 - flatL - flatR)) / (fs * 0.55)),
          );
      const who =
        g.size > 1
          ? `group of ${g.size}`
          : t >= 0
            ? "one part of a split stay"
            : "solo guest";
      const need = st.off[s]
        ? "parked off its dates"
        : p.rowType[r] !== p.segType[s]
          ? "parked in another size of room"
          : ok
            ? "sorted"
            : "needs sorting";
      b.setAttribute(
        "aria-label",
        `${g.name}, ${who}, booked ${withArticle(p.segType[s])}, ${dayLabel(p.segStart[s])} to ${dayLabel(p.segEnd[s])}, ${spotName(r)}, ${need}. Arrow keys move it.`,
      );
    }
    paintLinks(st);
    if (only) return;
    const left = new Array(p.rooms.length).fill(0);
    for (const g of p.groups) {
      if (!info.ok[g.id])
        for (const i of new Set(g.segs.map((s) => p.rowRoom[st.rows[s]])))
          left[i]++;
    }
    roomEls.forEach((el, i) => {
      el.lastChild.textContent = !left[i]
        ? ""
        : p.rooms[i].beds > 1
          ? `${left[i]} to sort`
          : left[i];
    });
    const found = info.solved ? null : routeNow();
    $("togo").textContent = info.solved
      ? 0
      : !found
        ? "?"
        : (found.proven ? "" : "≤") + found.path.length;
    $("moves").textContent = state.moves;
    for (const [id, n] of [
      ["apart", info.multi - info.together],
      ["changes", info.changes],
      ["parked", info.parked],
    ]) {
      $(id).textContent = n;
      $(id).closest(".key").classList.toggle("zero", !n);
    }
    $("undo").disabled = !state.history.length;
    $("restart").disabled = !state.history.length && !state.moves;
    $("hint").disabled = state.won;
    $("advance").hidden = !state.won;
  }
  function paintLinks(st) {
    const p = state.p,
      { rh, rowY } = geo;
    p.cuts.forEach(([x, y], i) => {
      const l = links[i];
      l.hidden = st.rows[x] === st.rows[y] && st.off[x] === st.off[y];
      if (l.hidden) return;
      const at = (s, night) => {
        const held = drag && drag.seg === s;
        return [
          leftOf(night + (held ? drag.toOff : st.off[s])) + 0.5,
          (held ? rowY[drag.row] + drag.dy : rowY[st.rows[s]]) + (rh + 1) / 2,
        ];
      };
      const [x1, y1] = at(x, p.segEnd[x]),
        [x2, y2] = at(y, p.segStart[y]);
      l.classList.toggle("live", !!drag && (drag.seg === x || drag.seg === y));
      l.style.left = x1 + "px";
      l.style.top = y1 + "px";
      l.style.width = Math.hypot(x2 - x1, y2 - y1) + "px";
      l.style.transform = `rotate(${Math.atan2(y2 - y1, x2 - x1)}rad) translateY(-1px)`;
    });
  }
  function routeNow() {
    const p = state.p,
      st = state.st;
    if (known && known.st === st) return known.found;
    let found = E.solve(p, st),
      cur = st;
    const back = [];
    for (let i = state.history.length - 1; i >= 0 && !found; i--) {
      const h = state.history[i],
        prev = E.place(p, cur, h.seg, h.row, h.off);
      if (!prev) break;
      back.push({ seg: h.seg, row: h.row, off: h.off });
      cur = prev;
      const rest =
        back.length <= 6
          ? E.solve(p, cur)
          : E.same(cur, E.begin(p))
            ? { path: p.proof }
            : null;
      if (rest) found = { path: back.concat(rest.path), proven: false };
    }
    known = { st, found };
    return found;
  }
  function showGhost(s, row, off) {
    const p = state.p;
    ghost.style.cssText = `left:${leftOf(p.segStart[s] + off)}px;width:${(p.segEnd[s] - p.segStart[s]) * geo.cw + 1}px;top:${geo.rowY[row] + 1 + geo.gap}px;height:${geo.rh - 1 - 2 * geo.gap}px`;
    ghost.classList.add("on");
  }
  function veil(seg) {
    const p = state.p;
    veils.forEach((v, i) =>
      v.classList.toggle(
        "on",
        seg !== null && p.rooms[i].beds !== p.segType[seg],
      ),
    );
  }

  function describe(s, off, row, held) {
    const p = state.p,
      g = p.groups[p.segGroup[s]],
      n = Math.abs(off),
      far = wrongAt(s, row);
    let text = `${dayLabel(p.segStart[s])} \u2192 ${dayLabel(p.segEnd[s])}`;
    if (!held)
      text = `${g.name}${g.size > 1 ? " \u00d7" + g.size : ""} \u00b7 ${text}`;
    if (off)
      text += ` \u00b7 ${n} ${n === 1 ? "day" : "days"} ${off > 0 ? "late" : "early"}`;
    if (far) text += ` \u00b7 booked ${withArticle(p.segType[s])}`;
    if (off || far) return text;
    if (g.size > 1) {
      const count = new Map();
      for (const m of g.segs)
        count.set(
          p.rowRoom[state.st.rows[m]],
          (count.get(p.rowRoom[state.st.rows[m]]) || 0) + 1,
        );
      if (count.size > 1)
        text +=
          " \u00b7 " +
          [...count]
            .sort((x, y) => y[1] - x[1])
            .map(([room, k]) => `${k} in ${names[room]}`)
            .join(", ");
    }
    return text;
  }
  function spot(s, marked = true) {
    clearTimeout(hoverTimer);
    spotted = s;
    const p = state.p,
      a = p.segStart[s],
      b = p.segEnd[s],
      held = drag && drag.seg === s;
    const off = held ? drag.toOff : state.st.off[s],
      row = held ? drag.toRow : state.st.rows[s];
    const y = held ? geo.rowY[drag.row] + drag.dy : geo.rowY[row];
    cap.style.left = band.style.left = leftOf(a) + "px";
    cap.style.width = band.style.width = (b - a) * geo.cw + 1 + "px";
    cap.classList.toggle("on", marked);
    band.classList.toggle("on", marked && (!!held || off !== 0));
    veil(marked && (held || wrongAt(s, row)) ? s : null);
    tag.textContent = describe(s, off, row, held);
    const half = tag.offsetWidth / 2 + 4,
      sx = board.scrollLeft,
      lo = sx + (width > 640 ? geo.labelW : 0) + half;
    tag.style.left =
      clamp(
        leftOf((a + b) / 2 + off),
        lo,
        Math.max(lo, Math.min(geo.W, sx + width) - half),
      ) + "px";
    tag.style.top = (y - 27 < board.scrollTop ? y + geo.rh + 3 : y - 27) + "px";
    tag.classList.add("on");
  }
  function unspot() {
    clearTimeout(hoverTimer);
    if (spotted === null) return;
    spotted = null;
    veil(null);
    cap.classList.remove("on");
    band.classList.remove("on");
    tag.classList.remove("on");
  }

  function say(text) {
    msg.textContent = text;
  }
  function tipFor(info) {
    const p = state.p;
    if (info.parked)
      return "Striped bookings are parked, off their dates or in a size of room they did not book. Click one to see where it belongs.";
    if (p.level === 1)
      return "Red bookings are groups split across rooms. Drag one to a free bed in the room where the rest of its group is.";
    if (p.level === 2)
      return "Stuck? Park a booking for a moment, on other dates or in another size of room, then bring it back. It only counts on its own dates in the size of room it booked.";
    if (p.cuts.length && p.level <= 4)
      return "A dotted line joins one guest who is booked into two beds. Put both parts in the same bed.";
    return "Red bookings still need sorting. Click one to see where the rest of its group is.";
  }
  function win(announce) {
    state.won = true;
    chart.classList.add("won");
    const m = state.moves,
      par = state.p.par,
      count = `${m} ${m === 1 ? "move" : "moves"}`;
    const verdict =
      m < par
        ? `${par - m} under par.`
        : m === par
          ? "Right on par."
          : `Par is ${par}.`;
    say(`Sorted in ${count}. ${verdict}`);
    paint();
    if (!announce) return;
    $("won-level").textContent =
      `Level ${state.p.level} \u00b7 ${modes.find((b) => +b.dataset.hard === state.hard).textContent}`;
    $("won-text").textContent = `${count}. ${verdict}`;
    $("won-next").textContent = $("advance").textContent;
    wonTimer = setTimeout(() => wonBox.showModal(), 700);
  }
  function closeWon() {
    clearTimeout(wonTimer);
    if (wonBox.open) wonBox.close();
  }

  function reveal(r1, r2, smooth, x) {
    const top = board.scrollTop + HEAD + 6,
      bottom = board.scrollTop + board.clientHeight - 8;
    let lo = HEAD + geo.rowY[r1],
      hi = lo + geo.rh,
      dx = 0;
    const lo2 = Math.min(lo, HEAD + geo.rowY[r2]),
      hi2 = Math.max(hi, HEAD + geo.rowY[r2] + geo.rh);
    if (hi2 - lo2 <= bottom - top) {
      lo = lo2;
      hi = hi2;
    }
    const dy = lo < top ? lo - top : hi > bottom ? hi - bottom : 0;
    if (
      x !== undefined &&
      (x < board.scrollLeft + geo.labelW + 20 ||
        x > board.scrollLeft + width - 40)
    )
      dx = x - width / 2 - board.scrollLeft;
    if (dy || dx)
      board.scrollBy({
        top: dy,
        left: dx,
        behavior: smooth ? "smooth" : "auto",
      });
  }
  function clearHint() {
    if (!hinted) return;
    bars[hinted.seg].classList.remove("hint");
    ghost.classList.remove("on");
    hinted = null;
  }
  function showHint() {
    if (state.won || drag) return;
    clearHint();
    const p = state.p,
      st = state.st,
      found = routeNow(),
      step = found && found.path[0];
    if (!step) {
      say(
        state.history.length
          ? "No clear way forward from here. Undo a few moves and try another route."
          : "No clear way forward from here. Restart the board.",
      );
      return;
    }
    const s = step.seg,
      name = p.groups[p.segGroup[s]].name,
      b = bars[s];
    hinted = step;
    b.classList.add("hint");
    b.style.setProperty("--ny", Math.sign(step.row - st.rows[s]));
    b.style.setProperty("--nx", Math.sign(step.off - st.off[s]));
    showGhost(s, step.row, step.off);
    reveal(st.rows[s], step.row, true, leftOf(p.segStart[s] + st.off[s]));
    if (step.off)
      say(
        `Park ${name} in ${spotName(step.row)} from ${dayLabel(p.segStart[s] + step.off)} for now.`,
      );
    else if (wrongAt(s, step.row))
      say(`Park ${name} in ${spotName(step.row)} for now.`);
    else if (st.off[s] || wrongAt(s, st.rows[s]))
      say(`Bring ${name} back to ${spotName(step.row)}.`);
    else say(`Move ${name} to ${spotName(step.row)}.`);
  }

  function commit(next, s) {
    const p = state.p,
      before = E.status(p, state.st).ok;
    clearHint();
    state.history.push({ seg: s, row: state.st.rows[s], off: state.st.off[s] });
    state.st = next;
    state.moves++;
    const info = E.status(p, next);
    if (info.solved) win(true);
    else {
      paint();
      say(tipFor(info));
    }
    for (const g of p.groups) {
      if (!info.ok[g.id] || before[g.id]) continue;
      for (const x of g.segs) {
        bars[x].classList.add("pop");
        bars[x].addEventListener(
          "animationend",
          () => bars[x].classList.remove("pop"),
          { once: true },
        );
      }
    }
    save();
  }
  function rewind(st, history, moves) {
    clearHint();
    closeWon();
    Object.assign(state, { st, history, moves, won: false });
    chart.classList.remove("won");
    paint();
    say(tipFor(E.status(state.p, st)));
    save();
  }
  function undo() {
    if (!state.history.length || drag) return;
    const history = state.history.slice(),
      last = history.pop(),
      st = E.place(state.p, state.st, last.seg, last.row, last.off);
    if (st) rewind(st, history, Math.max(0, state.moves - 1));
    else rewind(state.st, [], state.moves);
  }

  function rowAt(y) {
    let best = 0,
      dist = Infinity;
    geo.rowY.forEach((top, r) => {
      const d = Math.abs(top + geo.rh / 2 - y);
      if (d < dist) {
        dist = d;
        best = r;
      }
    });
    return best;
  }
  function grab(b, id, cx, cy) {
    const seg = +b.dataset.seg,
      row = state.st.rows[seg],
      off = state.st.off[seg],
      box = chart.getBoundingClientRect();
    clearHint();
    drag = {
      el: b,
      seg,
      id,
      cx,
      cy,
      px0: cx - box.left,
      py0: cy - box.top,
      row,
      off,
      toRow: row,
      toOff: off,
      next: null,
      dy: 0,
      armed: false,
      raf: 0,
    };
    try {
      b.setPointerCapture(id);
    } catch {}
    b.classList.add("dragging");
    spot(seg);
    drag.raf = requestAnimationFrame(creep);
  }
  function track() {
    const p = state.p,
      { cw, rh, rowY } = geo,
      s = drag.seg,
      box = chart.getBoundingClientRect();
    const mx = drag.cx - box.left - drag.px0,
      dead = Math.max(cw * 0.5, 12);
    const k = clamp(
      Math.abs(mx) < dead
        ? 0
        : Math.sign(mx) * (1 + Math.floor((Math.abs(mx) - dead) / cw)),
      -(p.segStart[s] + drag.off),
      p.D - p.segEnd[s] - drag.off,
    );
    drag.dy = clamp(
      drag.cy - box.top - drag.py0,
      rowY[0] - rowY[drag.row],
      rowY[rowY.length - 1] - rowY[drag.row],
    );
    drag.el.style.transform = `translate(${k * cw}px, ${drag.dy}px)`;
    const toRow = rowAt(rowY[drag.row] + drag.dy + rh / 2),
      toOff = drag.off + k;
    if (toRow !== drag.toRow || toOff !== drag.toOff) {
      const stay = toRow === drag.row && toOff === drag.off;
      drag.toRow = toRow;
      drag.toOff = toOff;
      drag.next = stay ? null : E.place(p, state.st, s, toRow, toOff);
      drag.el.classList.toggle("blocked", !stay && !drag.next);
      if (drag.next) showGhost(s, toRow, toOff);
      else ghost.classList.remove("on");
      paint(drag.next || state.st, p.groups[p.segGroup[s]].segs);
    } else paintLinks(drag.next || state.st);
    spot(s);
  }
  function creep() {
    if (!drag) return;
    const view = board.getBoundingClientRect(),
      edge = 40,
      top = view.top + HEAD,
      bottom = view.top + board.clientHeight;
    const left =
        view.left +
        (board.scrollWidth > board.clientWidth + 1 ? geo.labelW : 0),
      right = view.left + board.clientWidth;
    let v =
      drag.cy < top + edge
        ? (drag.cy - top - edge) / 3
        : drag.cy > bottom - edge
          ? (drag.cy - bottom + edge) / 3
          : 0;
    let vx =
      drag.cx < left + 30
        ? (drag.cx - left - 30) / 3
        : drag.cx > right - 30
          ? (drag.cx - right + 30) / 3
          : 0;
    v = clamp(v, -22, 22);
    vx = clamp(vx, -12, 12);
    if (drag.armed && (Math.abs(v) >= 1 || Math.abs(vx) >= 1)) {
      const y = board.scrollTop,
        x = board.scrollLeft;
      if (Math.abs(v) >= 1) board.scrollTop = y + v;
      if (Math.abs(vx) >= 1) board.scrollLeft = x + vx;
      if (board.scrollTop !== y || board.scrollLeft !== x) track();
    }
    drag.raf = requestAnimationFrame(creep);
  }
  function settle() {
    if (!pending) return;
    clearTimeout(pending.timer);
    pending = null;
  }

  chart.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".bar");
    if (
      !b ||
      drag ||
      pending ||
      state.won ||
      (e.pointerType === "mouse" && e.button !== 0)
    )
      return;
    if (e.pointerType !== "touch")
      return grab(b, e.pointerId, e.clientX, e.clientY);
    pending = { b, id: e.pointerId, x: e.clientX, y: e.clientY };
    pending.timer = setTimeout(() => {
      const q = pending;
      pending = null;
      grab(q.b, q.id, q.x, q.y);
    }, 180);
  });
  chart.addEventListener("pointermove", (e) => {
    if (
      pending &&
      e.pointerId === pending.id &&
      Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > 8
    )
      settle();
    if (!drag || e.pointerId !== drag.id) return;
    if (Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) > 0)
      drag.armed = true;
    drag.cx = e.clientX;
    drag.cy = e.clientY;
    track();
  });
  const drop = (e) => {
    const up = e.type === "pointerup";
    if (pending && e.pointerId === pending.id) {
      const b = pending.b;
      settle();
      if (up) spot(+b.dataset.seg);
      return;
    }
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag,
      tried = d.toRow !== d.row || d.toOff !== d.off;
    drag = null;
    cancelAnimationFrame(d.raf);
    d.el.classList.remove("dragging", "blocked");
    d.el.style.transform = "";
    ghost.classList.remove("on");
    unspot();
    if (up && d.next) commit(d.next, d.seg);
    else {
      paint();
      if (up && tried) say("Those nights are already taken in that bed.");
      else if (up) spot(d.seg);
    }
  };
  chart.addEventListener("pointerup", drop);
  chart.addEventListener("pointercancel", drop);
  chart.addEventListener(
    "touchmove",
    (e) => {
      if (drag) e.preventDefault();
    },
    { passive: false },
  );
  chart.addEventListener("contextmenu", (e) => {
    if (drag || pending) e.preventDefault();
  });
  board.addEventListener(
    "scroll",
    () => {
      if (drag) track();
    },
    { passive: true },
  );
  const barOf = (node) =>
    node instanceof Element ? node.closest(".bar") : null;
  chart.addEventListener("pointerover", (e) => {
    const b = barOf(e.target);
    if (!b || b === barOf(e.relatedTarget) || drag || e.pointerType !== "mouse")
      return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      if (b.isConnected && !drag) spot(+b.dataset.seg, false);
    }, HOVER_DELAY);
  });
  chart.addEventListener("pointerout", (e) => {
    const b = barOf(e.target);
    if (b && b !== barOf(e.relatedTarget) && !drag) unspot();
  });
  document.addEventListener("pointerdown", (e) => {
    if (!drag && !barOf(e.target)) unspot();
  });
  chart.addEventListener("focusin", (e) => {
    const b = e.target.closest(".bar");
    if (b && !drag && b.matches(":focus-visible")) spot(+b.dataset.seg);
  });
  chart.addEventListener("focusout", () => {
    if (!drag) unspot();
  });
  chart.addEventListener("keydown", (e) => {
    const b = e.target.closest(".bar"),
      p = state.p,
      st = state.st;
    const dr = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0,
      dc = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!b || (!dr && !dc) || state.won || drag) return;
    e.preventDefault();
    const s = +b.dataset.seg;
    let next = dc ? E.place(p, st, s, st.rows[s], st.off[s] + dc) : null;
    if (dr && e.shiftKey) {
      for (
        let i = p.rowRoom[st.rows[s]] + dr;
        !next && i >= 0 && i < p.rooms.length;
        i += dr
      ) {
        for (let k = 0; !next && k < p.rooms[i].beds; k++)
          next = E.place(p, st, s, p.rooms[i].start + k, st.off[s]);
      }
    } else
      for (let r = st.rows[s] + dr; dr && !next && r >= 0 && r < p.R; r += dr)
        next = E.place(p, st, s, r, st.off[s]);
    if (!next) return say("Nothing free in that direction.");
    commit(next, s);
    reveal(
      next.rows[s],
      next.rows[s],
      false,
      leftOf(p.segStart[s] + next.off[s]),
    );
    if (!state.won) spot(s);
  });
  document.addEventListener("keydown", (e) => {
    if (wonBox.open || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "z" || k === "u") undo();
    else if (k === "h") showHint();
  });

  $("undo").addEventListener("click", undo);
  $("restart").addEventListener("click", () => rewind(E.begin(state.p), [], 0));
  $("hint").addEventListener("click", showHint);
  $("fresh").addEventListener("click", () =>
    open(state.p.level, newSeed(), state.hard),
  );
  const advance = () =>
    open(Math.min(MAX, state.p.level + 1), newSeed(), state.hard);
  $("advance").addEventListener("click", advance);
  $("next").addEventListener("click", advance);
  $("won-next").addEventListener("click", advance);
  $("won-close").addEventListener("click", closeWon);
  $("prev").addEventListener("click", () =>
    open(Math.max(1, state.p.level - 1), newSeed(), state.hard),
  );
  $("whole").addEventListener("click", () => open(MAX, newSeed(), state.hard));
  modes.forEach((m) =>
    m.addEventListener("click", () => {
      if (+m.dataset.hard !== state.hard)
        open(state.p.level, newSeed(), +m.dataset.hard);
    }),
  );

  let queued = 0;
  const refit = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(() => {
      if (!state.p || drag) return;
      const was = geo;
      measure();
      if (was.cw === geo.cw && was.rh === geo.rh && was.labelW === geo.labelW)
        return;
      chart.classList.add("still");
      unspot();
      paint();
      if (hinted) showGhost(hinted.seg, hinted.row, hinted.off);
      requestAnimationFrame(() => chart.classList.remove("still"));
    });
  };
  new ResizeObserver(() => {
    if (board.clientWidth !== width) refit();
  }).observe(board);
  window.addEventListener("resize", refit);

  function start() {
    const saved = load(),
      hard = saved.hard === 0 || saved.hard === 2 ? saved.hard : 1;
    const keep = Number.isFinite(saved.seed);
    open(
      clamp(saved.level | 0, 1, MAX) || 1,
      keep ? saved.seed : newSeed(),
      hard,
      keep ? saved : null,
    );
  }
  start();
})();
