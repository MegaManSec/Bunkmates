(() => {
  "use strict";
  const E = Engine;
  const $ = (id) => document.getElementById(id);
  const chart = $("chart"),
    board = $("board"),
    sheet = $("sheet"),
    dates = $("dates"),
    msg = $("msg"),
    wonBox = $("won"),
    intro = $("intro");
  const modes = [...document.querySelectorAll(".mode")],
    kinds = [...document.querySelectorAll(".kind")];
  const coarse = matchMedia("(pointer: coarse)");
  const STORAGE_KEY = "bunkmates";
  const INTRO_KEY = "bunkmates-intro";
  const VERSION = 23;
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
  const HEAD = 48;
  const HOVER_DELAY = 700;
  const ZOOMS = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
  const PLAIN = ZOOMS.indexOf(0.7);
  const ROW = 33;

  const state = {
    p: null,
    st: null,
    history: [],
    moves: 0,
    won: false,
    lost: false,
    hard: 1,
    kind: 2,
    strict: false,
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
    lines = [],
    posts = [],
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
    spotted = null,
    recent = null,
    lane = null;
  let width = 0,
    zoom = PLAIN,
    known = null,
    wonTimer = 0,
    hoverTimer = 0;

  const ruler = document.createElement("canvas").getContext("2d"),
    ems = new Map();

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
      kind: state.kind,
      strict: state.strict,
      zoom: ZOOMS[zoom],
      at: pack(state.st),
      history: state.history.slice(-400),
      moves: state.moves,
    };
  }

  function open(level, seed, hard, restore) {
    const p = E.generate(level, seed, hard, state.kind);
    Object.assign(state, {
      p,
      st: E.begin(p),
      history: [],
      moves: 0,
      won: false,
      lost: false,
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
    drag = pending = hinted = spotted = known = recent = lane = null;
    chart.classList.add("still");
    chart.classList.remove("won", "lost");
    buildChart();
    measure();
    paint();
    board.scrollTop = board.scrollLeft = 0;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => chart.classList.remove("still")),
    );
    if (E.status(p, state.st).solved) win(false);
    else if (missed()) lose(false);
    else say("");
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
    lines = [];
    posts = [];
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
      if (we) cols.push({ el: mk(wd ? "col sat" : "col sun"), c });
      posts.push(mk("post"));
      const d = mk(wd ? "day" : "day sun", dates);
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
      const el = mk("room", gutter);
      el.innerHTML = `<b>${names[i]}</b>`;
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
    const type = getComputedStyle(labels[0]);
    ruler.font = `${type.fontWeight} 100px ${type.fontFamily}`;
    ems.clear();
    p.rooms.forEach(() => veils.push(mk("veil")));
    ghost = mk("ghost");
    tag = mk("tag");
    const booked = Math.round(
      (100 * E.occ(p, E.begin(p)).filter((x) => x >= 0).length) / (p.R * p.D),
    );
    $("level").textContent = p.level;
    $("prev").disabled = p.level <= 1;
    $("next").disabled = p.level >= MAX;
    $("whole").disabled = p.rooms.length >= E.LEVELS[MAX - 1].rooms.length;
    $("size").textContent =
      `${p.rooms.length} rooms · ${p.R} beds · ${booked}% booked`;
    $("par").textContent = (p.proven ? "" : "≤") + p.par;
    $("advance").textContent = p.level >= MAX ? "Another hostel" : "Next level";
    modes.forEach((m) =>
      m.setAttribute("aria-pressed", String(+m.dataset.hard === state.hard)),
    );
    kinds.forEach((k) =>
      k.setAttribute("aria-pressed", String(+k.dataset.kind === state.kind)),
    );
  }

  function measure() {
    const p = state.p,
      n = p.D + 1,
      z = ZOOMS[zoom],
      dpr = window.devicePixelRatio || 1;
    const snap = (x) => Math.round(x * dpr) / dpr,
      under = (x) => Math.floor(x * dpr + 0.001) / dpr,
      nudge = (x) => (Math.round(x * dpr) - x * dpr) / dpr,
      u = Math.max(1, Math.round(dpr)) / dpr,
      rule = 2 * u;
    board.style.margin = "0";
    const at = board.getBoundingClientRect(),
      dx = nudge(at.left + window.scrollX);
    board.style.margin = `${nudge(at.top + window.scrollY)}px ${-dx}px 0 ${dx}px`;
    width = board.clientWidth;
    const slim = width < 640,
      bedW = snap(slim ? 20 : 26),
      base = snap(slim ? 68 : 92);
    const fit = Math.max(snap(20), under((width - base - bedW) / n)),
      row = clamp(fit * 0.8, coarse.matches ? 25 : 17, ROW),
      cw = snap(fit * Math.max(1, z)),
      half = under(cw / 2);
    const slack = width - bedW - base - n * cw,
      roomW = base + (slack > u && slack < cw ? under(slack) - u : 0),
      labelW = roomW + bedW,
      W = labelW + n * cw,
      pad = Math.max(0, under((width - W) / 2));
    const rh = snap(row * z),
      gap = Math.max(u, snap(rh * 0.06)),
      barH = rh - u - 2 * gap,
      fs = Math.min((40 / 3) * Math.max(1, z), barH * 0.78),
      rowY = [];
    for (let r = 0; r < p.R; r++) rowY.push(rule + r * rh + p.rowRoom[r] * u);
    const tall = p.R * rh + (p.rooms.length - 1) * u;
    dates.classList.toggle("tight", cw < 30);
    chart.classList.toggle("slim", slim);
    sheet.style.width = W + "px";
    sheet.style.marginLeft = pad + "px";
    sheet.style.setProperty("--u", u + "px");
    dates.style.height = snap(HEAD) + "px";
    chart.style.height = tall + 2 * rule + "px";
    grid.style.cssText = `left:${labelW}px;top:${rule}px;width:${n * cw}px;height:${tall}px`;
    chart.style.setProperty("--fs", fs + "px");
    chart.style.setProperty(
      "--side",
      z > 1 ? Math.min(z, 1.5) : clamp(rh / 20, 0.6, 1),
    );
    const tip = Math.min(snap(barH * 0.43), under((cw - 3) / 2)),
      slope = Math.hypot(tip, barH / 2) / (barH / 2);
    const shape = {
      tip,
      "fill-shoulder": tip * (1 - (2 * u) / barH) + (slope - 1) * u,
      "fill-point": (slope - 1) * u,
    };
    for (const [name, px] of Object.entries(shape))
      chart.style.setProperty("--" + name, px.toFixed(3) + "px");
    corner.style.width = gutter.style.width = labelW + "px";
    rail.style.cssText = `left:${labelW - u}px;top:${rule}px;bottom:${u}px`;
    p.rooms.forEach((room, i) => {
      const top = rowY[room.start],
        high = room.beds * rh;
      roomEls[i].style.cssText =
        `top:${top + u}px;height:${high - u}px;width:${roomW}px`;
      veils[i].style.cssText = `top:${top + u}px;height:${high - u}px`;
      lines[p.R + i].style.top = top + high + "px";
    });
    for (const col of cols)
      col.el.style.cssText = `left:${labelW + col.c * cw}px;width:${cw}px;top:${rule}px;height:${tall}px`;
    months.forEach((m, i) => {
      const next = i + 1 < months.length ? months[i + 1].c : n;
      m.el.style.cssText = `left:${labelW + m.c * cw}px;width:${(next - m.c) * cw}px`;
    });
    for (let c = 0; c < n; c++) {
      days[c].style.cssText = `left:${labelW + c * cw}px;width:${cw}px`;
      days[c].firstChild.textContent =
        cw < 34 ? days[c].dataset.wd.slice(0, 2) : days[c].dataset.wd;
      posts[c].style.cssText =
        `left:${labelW + c * cw + half}px;top:${rule}px;height:${tall}px`;
    }
    for (let r = 0; r < p.R; r++) {
      lines[r].style.cssText = `top:${rowY[r]}px;left:${roomW}px`;
      lines[r].hidden = r === p.rooms[p.rowRoom[r]].start;
      beds[r].style.cssText =
        `left:${roomW}px;top:${rowY[r] + u}px;width:${bedW}px;height:${rh - u}px;line-height:${rh - u}px`;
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
      u,
      half,
    };
    $("zoom-no").textContent = Math.round(z * 100) + "%";
    $("zoom-out").disabled = zoom <= 0;
    $("zoom-in").disabled = zoom >= ZOOMS.length - 1;
  }

  const leftOf = (night) => geo.labelW + night * geo.cw + geo.half;
  const wide = (text) => {
    let em = ems.get(text);
    if (em === undefined)
      ems.set(text, (em = ruler.measureText(text).width / 100));
    return em;
  };
  function nameFor(g, room) {
    for (const text of [g.name, `${g.first} ${g.last[0]}.`, g.first])
      if (wide(text) <= room) return text;
    let cut = g.first;
    while (cut && wide(cut) > room) cut = cut.slice(0, -1);
    return cut;
  }
  function paint(st = state.st, only = null) {
    const p = state.p,
      { cw, rh, rowY, tip, fs, gap, u } = geo;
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
      const w = len * cw + u;
      const flatL = joined && t < s,
        flatR = joined && t > s;
      b.classList.toggle("flat-l", flatL);
      b.classList.toggle("flat-r", flatR);
      b.style.left = leftOf(from) + "px";
      b.style.top = rowY[r] + u + gap + "px";
      b.style.width = w + "px";
      b.style.height = rh - u - 2 * gap + "px";
      if (only) continue;
      const tLen = joined ? p.segEnd[t] - p.segStart[t] : 0;
      const quiet = joined && (tLen > len || (tLen === len && t < s));
      labels[s].textContent = quiet
        ? ""
        : nameFor(g, (w - 4 - 0.6 * tip * (2 - flatL - flatR)) / fs);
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
    if (only) return;
    const found = info.solved || state.strict ? null : routeNow();
    $("togolabel").textContent = state.strict ? "Left" : "To go";
    $("togobox").title = state.strict
      ? "Moves you have left to make par"
      : "Fewest moves left (≤ means maybe fewer)";
    $("togo").textContent = state.strict
      ? Math.max(0, p.par - state.moves)
      : info.solved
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
    $("undo").disabled = (state.strict && !state.lost) || !state.history.length;
    $("restart").disabled = !state.history.length && !state.moves;
    $("hint").disabled = state.won || state.lost || state.strict;
    $("strict").setAttribute("aria-pressed", String(state.strict));
    $("advance").hidden = !state.won;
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
  function showGhost(s, row, off, tip = false) {
    const p = state.p;
    ghost.style.cssText = `left:${leftOf(p.segStart[s] + off)}px;width:${(p.segEnd[s] - p.segStart[s]) * geo.cw + geo.u}px;top:${geo.rowY[row] + geo.u + geo.gap}px;height:${geo.rh - geo.u - 2 * geo.gap}px`;
    ghost.classList.add("on");
    ghost.classList.toggle("tip", tip);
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
    cap.style.width = band.style.width = (b - a) * geo.cw + geo.u + "px";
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
  const plural = (n) => `${n} ${n === 1 ? "move" : "moves"}`;
  function announce(title, text, action) {
    $("won-level").textContent =
      `Level ${state.p.level} \u00b7 ${modes.find((b) => +b.dataset.hard === state.hard).textContent}`;
    $("won-title").textContent = title;
    $("won-text").textContent = text;
    $("won-next").textContent = action;
    $("won-undo").hidden = !state.lost;
    wonTimer = setTimeout(() => wonBox.showModal(), 700);
  }
  function win(show) {
    state.won = true;
    chart.classList.add("won");
    const m = state.moves,
      par = state.p.par,
      count = plural(m);
    const verdict =
      m < par
        ? `${par - m} under par.`
        : m === par
          ? "Right on par."
          : `Par is ${par}.`;
    say(`Sorted in ${count}. ${verdict}`);
    paint();
    if (show)
      announce("All sorted", `${count}. ${verdict}`, $("advance").textContent);
  }
  function need() {
    const found = routeNow();
    return Math.max(1, (found && found.floor) || 0);
  }
  function missed() {
    return state.strict && state.moves + need() > state.p.par;
  }
  function lose(show) {
    state.lost = true;
    chart.classList.add("lost");
    const m = state.moves,
      par = state.p.par;
    const text =
      m >= par
        ? `All ${plural(par)} used.`
        : `Par is ${par}. After ${plural(m)} the board needs at least ${need()} more.`;
    say(`Par missed. ${text}`);
    paint();
    if (show) announce("Par missed", text, "Try again");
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
    if (state.won || state.lost || state.strict || drag) return;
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
      b = bars[s];
    hinted = step;
    void b.offsetWidth;
    b.classList.add("hint");
    showGhost(s, step.row, step.off, true);
    reveal(st.rows[s], step.row, true, leftOf(p.segStart[s] + st.off[s]));
    say("");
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
    else if (missed()) lose(true);
    else {
      paint();
      say("");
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
    Object.assign(state, { st, history, moves, won: false, lost: false });
    chart.classList.remove("won", "lost");
    paint();
    say("");
    save();
  }
  function undo() {
    if ((state.strict && !state.lost) || !state.history.length || drag) return;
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
  function grab(b, id = null, cx = 0, cy = 0) {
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
    b.classList.add("dragging");
    spot(seg);
    if (id === null) return;
    try {
      b.setPointerCapture(id);
    } catch {}
    drag.raf = requestAnimationFrame(creep);
  }
  function steer(toRow, toOff) {
    const p = state.p,
      s = drag.seg;
    if (toRow !== drag.toRow || toOff !== drag.toOff) {
      const stay = toRow === drag.row && toOff === drag.off;
      drag.toRow = toRow;
      drag.toOff = toOff;
      drag.next = stay ? null : E.place(p, state.st, s, toRow, toOff);
      drag.el.classList.toggle("blocked", !stay && !drag.next);
      if (drag.next) showGhost(s, toRow, toOff);
      else ghost.classList.remove("on");
      paint(drag.next || state.st, p.groups[p.segGroup[s]].segs);
    }
    spot(s);
  }
  function carry(dr, dc, jump) {
    const p = state.p,
      s = drag.seg,
      off = clamp(drag.toOff + dc, -p.segStart[s], p.D - p.segEnd[s]);
    let row = clamp(drag.toRow + dr, 0, p.R - 1);
    if (dr && jump) {
      const next = p.rowRoom[drag.toRow] + dr;
      let found = false;
      row =
        next >= 0 && next < p.rooms.length ? p.rooms[next].start : drag.toRow;
      for (let i = next; !found && i >= 0 && i < p.rooms.length; i += dr)
        for (let k = 0; !found && k < p.rooms[i].beds; k++)
          if (E.place(p, state.st, s, p.rooms[i].start + k, off)) {
            row = p.rooms[i].start + k;
            found = true;
          }
    }
    drag.dy = geo.rowY[row] - geo.rowY[drag.row];
    drag.el.style.transform = `translate(${(off - drag.off) * geo.cw}px, ${drag.dy}px)`;
    steer(row, off);
    reveal(row, row, false, leftOf(p.segStart[s] + off));
  }
  function beside(s, dr, dc) {
    const p = state.p,
      st = state.st,
      from = (x) => p.segStart[x] + st.off[x],
      till = (x) => p.segEnd[x] + st.off[x];
    let best = null;
    if (dc) {
      for (let x = 0; x < p.S; x++)
        if (
          st.rows[x] === st.rows[s] &&
          (from(x) - from(s)) * dc > 0 &&
          (best === null || (from(x) - from(best)) * dc < 0)
        )
          best = x;
      return best;
    }
    const at = lane && lane.seg === s ? lane.at : (from(s) + till(s)) / 2;
    let far = Infinity,
      gap = Infinity;
    for (let x = 0; x < p.S; x++) {
      const rows = (st.rows[x] - st.rows[s]) * dr,
        d = Math.max(from(x) - at, at - till(x), 0);
      if (rows > 0 && (rows < far || (rows === far && d < gap))) {
        far = rows;
        gap = d;
        best = x;
      }
    }
    if (best !== null) lane = { seg: best, at };
    return best;
  }
  function topLeft() {
    const p = state.p,
      st = state.st,
      at = (x) => st.rows[x] * p.D + p.segStart[x] + st.off[x];
    let best = 0;
    for (let x = 1; x < p.S; x++) if (at(x) < at(best)) best = x;
    return best;
  }
  function choose(s) {
    const p = state.p;
    bars[s].focus({ preventScroll: true });
    reveal(
      state.st.rows[s],
      state.st.rows[s],
      false,
      leftOf(p.segStart[s] + state.st.off[s]),
    );
  }
  function letGo() {
    if (!drag) return;
    const { el, id, seg } = drag;
    drop({ type: "pointercancel", pointerId: id });
    if (id === null) {
      if (document.activeElement === el) spot(seg);
      return;
    }
    try {
      el.releasePointerCapture(id);
    } catch {}
  }
  function setDown() {
    const { seg, next, toRow, toOff, row, off } = drag;
    if (toRow === row && toOff === off) return letGo();
    if (!next) return;
    drop({ type: "pointerup", pointerId: null });
    if (!state.won && !state.lost) spot(seg);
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
    steer(rowAt(rowY[drag.row] + drag.dy + rh / 2), drag.off + k);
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
      state.lost ||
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
      if (up && !tried) spot(d.seg);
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
      if (drag && drag.id !== null) track();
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
    if (b) recent = +b.dataset.seg;
    if (b && !drag && b.matches(":focus-visible")) spot(+b.dataset.seg);
  });
  chart.addEventListener("focusout", () => {
    if (drag && drag.id === null) letGo();
    if (!drag) unspot();
  });
  chart.addEventListener("keydown", (e) => {
    const b = e.target.closest(".bar");
    const dr = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0,
      dc = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0,
      act = e.key === "Enter" || e.key === " ";
    if (!b || (!dr && !dc && !act) || e.metaKey || e.ctrlKey || e.altKey)
      return;
    e.preventDefault();
    if (drag) {
      if (drag.id !== null || drag.el !== b) return;
      if (act) setDown();
      else carry(dr, dc, e.shiftKey);
    } else if (act) {
      if (!state.won && !state.lost && !pending) grab(b);
    } else {
      if (dc) lane = null;
      const to = beside(+b.dataset.seg, dr, dc);
      if (to !== null) choose(to);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (wonBox.open || intro.open || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "escape" && drag) {
      e.preventDefault();
      letGo();
    } else if (
      k.startsWith("arrow") &&
      document.activeElement === document.body
    ) {
      if (drag || !bars.length) return;
      e.preventDefault();
      choose(recent !== null && recent < bars.length ? recent : topLeft());
    } else if (k === "z" || k === "u") undo();
    else if (k === "h") showHint();
    else if (k === "+" || k === "=") setZoom(zoom + 1);
    else if (k === "-") setZoom(zoom - 1);
    else if (k === "0") setZoom(PLAIN);
  });

  $("undo").addEventListener("click", undo);
  const restart = () => rewind(E.begin(state.p), [], 0);
  $("restart").addEventListener("click", restart);
  $("strict").addEventListener("click", () => {
    if (drag) return;
    state.strict = !state.strict;
    if (state.won) {
      paint();
      save();
    } else if (state.strict) restart();
    else rewind(state.st, state.history, state.moves);
  });
  $("hint").addEventListener("click", showHint);
  $("fresh").addEventListener("click", () =>
    open(state.p.level, newSeed(), state.hard),
  );
  const advance = () =>
    open(Math.min(MAX, state.p.level + 1), newSeed(), state.hard);
  $("advance").addEventListener("click", advance);
  $("next").addEventListener("click", advance);
  $("won-next").addEventListener("click", () =>
    state.lost ? restart() : advance(),
  );
  $("won-undo").addEventListener("click", undo);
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
  kinds.forEach((k) =>
    k.addEventListener("click", () => {
      if (+k.dataset.kind === state.kind) return;
      state.kind = +k.dataset.kind;
      open(state.p.level, newSeed(), state.hard);
    }),
  );

  function redraw() {
    const was = geo;
    measure();
    if (
      was.cw === geo.cw &&
      was.rh === geo.rh &&
      was.labelW === geo.labelW &&
      was.u === geo.u
    )
      return;
    chart.classList.add("still");
    unspot();
    paint();
    if (hinted) showGhost(hinted.seg, hinted.row, hinted.off, true);
    requestAnimationFrame(() => chart.classList.remove("still"));
  }
  let queued = 0;
  const refit = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(() => {
      if (state.p && !drag) redraw();
    });
  };
  new ResizeObserver(refit).observe(board);
  window.addEventListener("resize", refit);
  document.fonts.ready.then(refit);
  const density = () =>
    matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener(
      "change",
      () => {
        density();
        refit();
      },
      { once: true },
    );
  density();

  function setZoom(to) {
    to = clamp(to, 0, ZOOMS.length - 1);
    if (to === zoom || drag) return;
    const days = board.scrollLeft / geo.cw,
      rows = board.scrollTop / geo.rh;
    zoom = to;
    redraw();
    board.scrollLeft = days * geo.cw;
    board.scrollTop = rows * geo.rh;
    save();
  }
  $("zoom-out").addEventListener("click", () => setZoom(zoom - 1));
  $("zoom-in").addEventListener("click", () => setZoom(zoom + 1));
  $("zoom-no").addEventListener("click", () => setZoom(PLAIN));

  function start() {
    const saved = load(),
      hard = saved.hard === 0 || saved.hard === 2 ? saved.hard : 1;
    const keep = Number.isFinite(saved.seed);
    if (ZOOMS.includes(saved.zoom)) zoom = ZOOMS.indexOf(saved.zoom);
    state.strict = saved.strict === true;
    if ([0, 1, 2].includes(saved.kind)) state.kind = saved.kind;
    open(
      clamp(saved.level | 0, 1, MAX) || 1,
      keep ? saved.seed : newSeed(),
      hard,
      keep ? saved : null,
    );
  }
  function welcome() {
    try {
      if (localStorage.getItem(INTRO_KEY)) return;
    } catch {}
    intro.showModal();
  }
  intro.addEventListener("close", () => {
    try {
      localStorage.setItem(INTRO_KEY, "1");
    } catch {}
  });
  intro.addEventListener("click", (e) => {
    const b = intro.getBoundingClientRect();
    if (
      e.target === intro &&
      (e.clientX < b.left ||
        e.clientX > b.right ||
        e.clientY < b.top ||
        e.clientY > b.bottom)
    )
      intro.close();
  });
  $("intro-play").addEventListener("click", () => intro.close());
  $("intro-help").addEventListener("click", () => {
    intro.close();
    $("help").showPopover();
  });
  start();
  welcome();
})();
