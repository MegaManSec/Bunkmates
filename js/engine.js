const Engine = (() => {
  "use strict";

  const FIRST =
    "Finn George Alice Aidan Lena Marcel Nik Electra Henry Amy Blair Samuel Kate Ben Essi Millie Bridie Philip Emil Lin James Joshua Tereza Robert Harry Angus Jack Zac Luke Shaun Keiko Ted Mari Keir Isaac Jonah Lucas Adela Juan Bryony Ashley Abbey Mireia Adam Liam Bas Guil Otto Ines Noor Ravi Sana Yuki Tomas Freya Hugo Lotte Mila Nico Olga Pia Rosa Sven Tess Uma Vera Wes Xavi Yara Zoe Anouk Bodhi Cleo Dara Eli Fern Gus Hana Ivo Jude Kai Lior Maeve Nell Oskar Paz Quinn Remy Suki Taro Ada Agnes Akira Alba Aldo Alma Amara Amir Anders Anika Ansel Arlo Arun Asha Astrid Axel Aya Bea Bjorn Boris Bram Bruno Cai Callum Carmen Cato Celia Chen Chiara Ciro Clara Cora Cyrus Dag Dalia Dario Daphne Dev Diego Dina Dmitri Edda Edith Eero Elif Elio Elsa Emre Enzo Erik Esme Ezra Fabio Farah Faye Felix Fiona Flora Franz Gael Gemma Gia Gideon Greta Hamza Hazel Heidi Hilde Holly Idris Ilse Imani Ingrid Iris Isla Ivan Jago Jamal Jana Jasper Jens Jiro Joan Joel Jorge Josie Jun Kaia Karim Kasper Kenji Kiran Klara Kofi Kurt Lars Layla Leif Leo Levi Lidia Linus Livia Lola Lorna Luca Luz Mabel Magnus Maia Malik Marco Marta Matteo Maya Mei Milan Mina Miro Moses Nadia Naomi Nate Nia Nils Nina Noa Nora Odin Olive Omar Orla Oren Pablo Paola Pavel Pedro Penny Petra Priya Rafa Rania Reza Rhea Rio Rohan Roman Rory Ruth Saba Sacha Sami Sara Selma Seth Shira Silas Simone Sofia Soren Stella Tala Tarek Thea Theo Tilda Timo Tobias Tove Ugo Ulla Una Uri Vigo Viola Vito Wanda Wren Yann Yusuf Zara Zeno Zita Zora Abel Aiko Alina Amos Anton Ari Arne Ayla Basil Beau Bela Bella Bodie Britt Cal Caro Cass Cecil Chloe Cian Clem Cody Colm Cosmo Dana Dawn Deniz Dora Drew Dylan Eamon Eden Edna Eira Elena Elise Ellis Elma Emma Enid Eric Erin Etta Evan Ewan Fadi Fay Fergus Fleur Flynn Frida Gabe Gary Gina Glen Goran Grace Guy Hale Hanne Hans Hari Hedda Helga Hera Hiro Hope Ida Igor Ilya Ira Irma Isak Iva Jade Jai Jan Jarl Jean Jesse Jill Jody Jonas Josef Joy Juno Kara Karl Katja Kaya Kemal Kim Kit Lale Lana Lea Leon Lexi Lila Lino Lisa Liv Lou Luis Luna Lyra Mads Malin Manu Mara Marek Marit Mats Max Mehmet Meg Mika Milo Mirek Moira Mona Musa Naima Nala Nanna Nat Neil Nika Noel Noemi Nuno Oda Ola Oleg Olli Oona Otis Owen Paco Paul Pearl Per Perla Pim Pippa Rae Ralf Ramon Rana Raul Rex Rita Robin Rolf Romy Ron Rosie Rufus Runa Ryo Sadie Sage Sal Sanna Saul Sean Selin Siri Skye Sol Stan Stig Sunny Tamar Tania Tariq Tea Tim Tina Tom Toni Troy Ty Ugne Vada Val Vanya Vik Vince Wade Walt Will Wim Yael Yoko Yves Zane Zeb Zed Zia Zoya".split(
      " ",
    );
  const LAST =
    "Adler Ahmed Alvarez Andersson Arslan Bach Baker Banerjee Barros Bauer Becker Bell Berg Bianchi Blanc Boyle Brandt Brooks Bruno Byrne Campos Carter Castro Chan Chen Clarke Cohen Costa Cruz Dahl Davies Diaz Dubois Duran Egan Ekberg Evans Fabre Farah Ferrari Fischer Flores Fontaine Foster Franke Garcia Gill Gomez Grant Greco Gupta Haas Hahn Hansen Haddad Hart Hayes Herrera Hoang Holm Horvat Hughes Ibrahim Ivanov Jansen Jensen Jones Kaya Keller Khan Kim Klein Koch Kovac Kumar Lang Larsen Lee Lehmann Lewis Lima Lind Lopez Lund Maier Marin Marsh Martin Mason Meyer Mills Molina Moreau Mori Murphy Nagy Nakamura Navarro Nguyen Nielsen Novak Nowak Okafor Olsen Ortiz Park Patel Pereira Peters Petrov Popescu Price Ramos Reid Reyes Ricci Rivera Rossi Roy Russo Ryan Santos Sato Schmidt Schulz Shah Silva Singh Smith Sokolov Stone Suzuki Svensson Tanaka Taylor Thomas Torres Tran Turner Varga Vega Virtanen Vogel Wagner Walsh Wang Ward Weber White Wolf Wong Wood Wright Yamamoto Yilmaz Young Zhang Ziegler".split(
      " ",
    );

  const LEVELS = [
    { rooms: [8, 12, 8, 12], shuffle: 6, splits: 0, gentle: true },
    { rooms: [8, 1, 12, 8, 1, 12], shuffle: 7, splits: 1 },
    { rooms: [8, 6, 10, 8, 6, 10], shuffle: 10, splits: 1 },
    { rooms: [8, 1, 12, 8, 1, 12, 8], shuffle: 11, splits: 2 },
    { rooms: [14, 6, 10, 14, 6, 10], shuffle: 14, splits: 2 },
    { rooms: [14, 1, 6, 12, 14, 1, 6, 12], shuffle: 19, splits: 2 },
    { rooms: [14, 8, 6, 12, 14, 8, 6, 12], shuffle: 22, splits: 3 },
    { rooms: [14, 8, 10, 12, 14, 8, 10, 12], shuffle: 25, splits: 3 },
    { rooms: [14, 8, 14, 8, 6, 10, 14, 8, 6, 10], shuffle: 31, splits: 3 },
    { rooms: [14, 8, 14, 8, 10, 12, 14, 8, 10, 12], shuffle: 35, splits: 4 },
    {
      rooms: [14, 8, 14, 8, 1, 6, 10, 12, 14, 8, 1, 6, 10, 12],
      shuffle: 39,
      splits: 4,
    },
    {
      rooms: [14, 8, 14, 8, 1, 6, 10, 12, 14, 8, 1, 6, 10, 12],
      shuffle: 48,
      splits: 5,
    },
  ];
  const NIGHTS = 28;
  const DENSITY = [
    { base: 0.45, rise: 0.35 },
    { base: 0.2, rise: 0.4 },
    { base: 0.1, rise: 0.22 },
  ];
  const SIZE_W = [5, 4, 3, 2.5, 1.5, 1, 0.6, 0.4];
  const LEN_W = [2, 4, 4, 3, 2, 1];
  const FLOAT = 99;
  const NONE = [];
  const stash = new WeakMap();
  const BULK = [2, 0, 0, 0.3, 0.8, 1.2, 1.6, 2];

  function config(level, hard = 1) {
    const lv = LEVELS[Math.max(1, Math.min(level, LEVELS.length)) - 1],
      strays = lv.gentle
        ? 0
        : Math.max(1, Math.min(4, Math.round(lv.shuffle / 11)));
    return {
      ...lv,
      shuffle: lv.shuffle - 2 * strays,
      strays,
      arrivals: Math.max(1, Math.min(6, Math.round(lv.shuffle / 7))),
      depth: lv.shuffle < 8 ? 1 : 2,
      nights: NIGHTS,
      ...DENSITY[hard],
    };
  }

  function mulberry32(a) {
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mix(a, b, c) {
    let h = 0x9e3779b9 ^ Math.imul(a + 1, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) ^ Math.imul(b + 7, 0x27d4eb2f);
    h = Math.imul(h ^ (h >>> 16), 0x165667b1) ^ Math.imul(c + 13, 0x9e3779b1);
    return (h ^ (h >>> 15)) >>> 0;
  }
  function pick(rand, weights) {
    let total = 0;
    for (const w of weights) total += w;
    let x = rand() * total;
    for (let i = 0; i < weights.length; i++) {
      x -= weights[i];
      if (x < 0) return i;
    }
    return weights.length - 1;
  }
  function shuffled(list, rand) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function layout(cfg, rand) {
    const D = cfg.nights,
      rooms = [];
    let R = 0;
    for (const beds of cfg.rooms) {
      rooms.push({ start: R, beds });
      R += beds;
    }
    const free = new Array(R).fill(0),
      bookings = [];
    for (let t = 0; t < D; t++) {
      const quiet = cfg.base + cfg.rise * Math.pow(t / (D - 1), 1.7);
      for (const room of rooms) {
        const end = room.start + room.beds;
        let b = room.start;
        while (b < end) {
          if (free[b] > t) {
            b++;
            continue;
          }
          let e = b;
          while (e < end && free[e] <= t) e++;
          while (b < e) {
            if (rand() < quiet) {
              free[b++] = t + 1;
              continue;
            }
            const size = 1 + pick(rand, SIZE_W.slice(0, e - b));
            const len = 1 + pick(rand, LEN_W.slice(0, D - t));
            bookings.push({ top: b, size, start: t, end: t + len });
            for (let i = 0; i < size; i++) free[b + i] = t + len;
            b += size;
          }
        }
      }
    }
    return { R, D, rooms, bookings };
  }

  function assemble(level, seed, cfg, lay, rand) {
    const { R, D, rooms, bookings } = lay;
    const firsts = shuffled(FIRST, rand),
      taken = new Set(),
      cutAt = new Map();
    const solos = shuffled(
      bookings.filter((b) => b.size === 1 && b.end - b.start >= 2),
      rand,
    );
    for (const b of solos.slice(0, cfg.splits))
      cutAt.set(b, b.start + 1 + Math.floor(rand() * (b.end - b.start - 1)));

    const segGroup = [],
      segStart = [],
      segEnd = [],
      solution = [],
      groups = [],
      cuts = [];
    bookings.forEach((b, gi) => {
      const first = firsts[gi % firsts.length];
      let last;
      do last = LAST[Math.floor(rand() * LAST.length)];
      while (taken.has(first + " " + last));
      taken.add(first + " " + last);
      const g = {
        id: gi,
        name: first + " " + last,
        first,
        last,
        size: b.size,
        segs: [],
      };
      const marks = cutAt.has(b)
        ? [b.start, cutAt.get(b), b.end]
        : [b.start, b.end];
      for (let i = 0; i < b.size; i++) {
        for (let j = 0; j + 1 < marks.length; j++) {
          g.segs.push(segGroup.length);
          segGroup.push(gi);
          segStart.push(marks[j]);
          segEnd.push(marks[j + 1]);
          solution.push(b.top + i);
        }
      }
      if (marks.length > 2) cuts.push(g.segs.slice());
      groups.push(g);
    });
    const rowRoom = new Int8Array(R),
      rowType = new Int8Array(R);
    rooms.forEach((room, i) => {
      rowRoom.fill(i, room.start, room.start + room.beds);
      rowType.fill(room.beds, room.start, room.start + room.beds);
    });
    const S = segGroup.length,
      kind = new Int32Array(S),
      segType = Int8Array.from(solution, (r) => rowType[r]);
    for (let s = 0; s < S; s++)
      kind[s] =
        groups[segGroup[s]].segs.length > groups[segGroup[s]].size
          ? groups.length + s
          : segGroup[s];
    const order = Array.from({ length: S }, (_, i) => i).sort(
      (x, y) => segStart[x] - segStart[y] || x - y,
    );
    const types = [...new Set(rooms.map((room) => room.beds))];
    const rowsOf = new Map(),
      roomsOf = new Map(),
      segsOf = new Map(),
      groupsOf = new Map();
    for (const t of types) {
      rowsOf.set(
        t,
        Array.from({ length: R }, (_, r) => r).filter((r) => rowType[r] === t),
      );
      roomsOf.set(
        t,
        rooms.map((room, i) => i).filter((i) => rooms[i].beds === t),
      );
      segsOf.set(
        t,
        order.filter((s) => segType[s] === t),
      );
      groupsOf.set(
        t,
        groups.filter((g) => segType[g.segs[0]] === t),
      );
    }
    return {
      level,
      seed,
      R,
      D,
      S,
      rooms,
      rowRoom,
      rowType,
      groups,
      cuts,
      order,
      kind,
      types,
      rowsOf,
      roomsOf,
      segsOf,
      groupsOf,
      segType,
      segGroup: Int16Array.from(segGroup),
      segStart: Int8Array.from(segStart),
      segEnd: Int8Array.from(segEnd),
      solution: Int16Array.from(solution),
      initial: null,
      strays: [],
      proof: null,
      par: 0,
      proven: false,
      memo: new Map(),
    };
  }

  const begin = (p) => ({
    rows: p.initial.slice(),
    off: p.initialOff ? p.initialOff.slice() : new Int8Array(p.S),
  });
  const copy = (st) => ({ rows: st.rows.slice(), off: st.off.slice() });
  function same(a, b) {
    for (let i = 0; i < a.rows.length; i++)
      if (a.rows[i] !== b.rows[i] || a.off[i] !== b.off[i]) return false;
    return true;
  }
  function occ(p, st) {
    const o = new Int16Array(p.R * p.D).fill(-1);
    for (let s = 0; s < p.S; s++) {
      const base = st.rows[s] * p.D + st.off[s];
      for (let t = p.segStart[s]; t < p.segEnd[s]; t++) o[base + t] = s;
    }
    return o;
  }
  function valid(p, st) {
    if (!st || st.rows.length !== p.S || st.off.length !== p.S) return false;
    const seen = new Uint8Array(p.R * p.D);
    for (let s = 0; s < p.S; s++) {
      if (
        st.rows[s] < 0 ||
        st.rows[s] >= p.R ||
        p.segStart[s] + st.off[s] < 0 ||
        p.segEnd[s] + st.off[s] > p.D
      )
        return false;
      for (
        let t = p.segStart[s] + st.off[s];
        t < p.segEnd[s] + st.off[s];
        t++
      ) {
        const i = st.rows[s] * p.D + t;
        if (seen[i]) return false;
        seen[i] = 1;
      }
    }
    return true;
  }
  const span = (p, s, o) =>
    ((1 << (p.segEnd[s] - p.segStart[s])) - 1) << (p.segStart[s] + o);
  function fits(p, o, s, row, from) {
    const len = p.segEnd[s] - p.segStart[s];
    if (row < 0 || row >= p.R || from < 0 || from + len > p.D) return false;
    for (let t = from; t < from + len; t++) {
      const x = o[row * p.D + t];
      if (x >= 0 && x !== s) return false;
    }
    return true;
  }
  function shift(p, st, o, s, row, off) {
    let base = st.rows[s] * p.D + st.off[s];
    for (let t = p.segStart[s]; t < p.segEnd[s]; t++) o[base + t] = -1;
    st.rows[s] = row;
    st.off[s] = off;
    base = row * p.D + off;
    for (let t = p.segStart[s]; t < p.segEnd[s]; t++) o[base + t] = s;
  }
  function place(p, st, s, row, off) {
    if (row === st.rows[s] && off === st.off[s]) return null;
    if (!fits(p, occ(p, st), s, row, p.segStart[s] + off)) return null;
    const next = copy(st);
    next.rows[s] = row;
    next.off[s] = off;
    return next;
  }
  function replay(p, st0, path) {
    const st = copy(st0),
      o = occ(p, st);
    for (const m of path) {
      if (
        (m.row === st.rows[m.seg] && m.off === st.off[m.seg]) ||
        !fits(p, o, m.seg, m.row, p.segStart[m.seg] + m.off)
      )
        return null;
      shift(p, st, o, m.seg, m.row, m.off);
    }
    return st;
  }

  function status(p, st) {
    const ok = new Uint8Array(p.groups.length);
    let multi = 0,
      together = 0,
      changes = 0,
      away = 0,
      astray = 0,
      parked = 0;
    for (let s = 0; s < p.S; s++) {
      const far = p.rowType[st.rows[s]] !== p.segType[s];
      if (st.off[s]) away++;
      if (far) astray++;
      if (far || st.off[s]) parked++;
    }
    for (const g of p.groups) {
      const home = g.segs.every(
        (s) => !st.off[s] && p.rowType[st.rows[s]] === p.segType[s],
      );
      if (g.size > 1) {
        multi++;
        const room = p.rowRoom[st.rows[g.segs[0]]];
        if (home && g.segs.every((s) => p.rowRoom[st.rows[s]] === room)) {
          ok[g.id] = 1;
          together++;
        }
      } else {
        let apart = 0;
        for (let i = 1; i < g.segs.length; i++)
          if (st.rows[g.segs[i]] !== st.rows[g.segs[i - 1]]) apart++;
        changes += apart;
        if (home && !apart) ok[g.id] = 1;
      }
    }
    return {
      ok,
      multi,
      together,
      changes,
      away,
      astray,
      parked,
      solved: !away && !astray && together === multi && !changes,
    };
  }
  function defects(p, st) {
    const rows = st.rows,
      off = st.off;
    let n = 0;
    for (let s = 0; s < p.S; s++) {
      if (off[s]) n++;
      if (p.rowType[rows[s]] !== p.segType[s]) n++;
    }
    for (const g of p.groups) {
      const segs = g.segs;
      if (g.size > 1) {
        const room = p.rowRoom[rows[segs[0]]];
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i];
          if (
            off[s] ||
            p.rowType[rows[s]] !== p.segType[s] ||
            p.rowRoom[rows[s]] !== room
          ) {
            n++;
            break;
          }
        }
      } else
        for (let i = 1; i < segs.length; i++)
          if (rows[segs[i]] !== rows[segs[i - 1]]) n++;
    }
    return n;
  }
  function needOf(p, g, rows, off, cnt) {
    const segs = g.segs,
      type = p.segType[segs[0]],
      kinds = p.rowType;
    if (g.size > 1) {
      let best = 0;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (off[s] || kinds[rows[s]] !== type) continue;
        const c = ++cnt[p.rowRoom[rows[s]]];
        if (c > best) best = c;
      }
      for (let i = 0; i < segs.length; i++) cnt[p.rowRoom[rows[segs[i]]]] = 0;
      return g.size - best;
    }
    const a = off[segs[0]] || kinds[rows[segs[0]]] !== type ? 1 : 0;
    if (segs.length === 1) return a;
    return (
      a + (off[segs[1]] || kinds[rows[segs[1]]] !== type ? 1 : 0) ||
      (rows[segs[0]] !== rows[segs[1]] ? 1 : 0)
    );
  }
  const parks = (p, path) =>
    path.some((m) => m.off || p.rowType[m.row] !== p.segType[m.seg]);
  function lower(p, st, type) {
    const cnt = new Int8Array(p.rooms.length);
    let n = 0;
    for (const g of p.groupsOf.get(type))
      n += needOf(p, g, st.rows, st.off, cnt);
    return n;
  }

  function closure(p, o, a, b, lo, hi) {
    const D = p.D;
    let grew = true;
    while (grew) {
      grew = false;
      for (let k = 0; k < 2; k++) {
        const base = (k ? b : a) * D;
        while (
          lo > 0 &&
          o[base + lo - 1] >= 0 &&
          o[base + lo - 1] === o[base + lo]
        ) {
          lo--;
          grew = true;
        }
        while (
          hi < D &&
          o[base + hi - 1] >= 0 &&
          o[base + hi - 1] === o[base + hi]
        ) {
          hi++;
          grew = true;
        }
      }
    }
    return (lo << 5) | hi;
  }

  function targets(p, st) {
    const goal = new Int16Array(p.S);
    for (const g of p.groups) {
      if (g.size === 1) {
        for (const s of g.segs) goal[s] = p.solution[s];
        continue;
      }
      const want = new Set(g.segs.map((s) => p.solution[s])),
        rest = [];
      for (const s of g.segs) {
        if (!st.off[s] && want.has(st.rows[s])) {
          goal[s] = st.rows[s];
          want.delete(st.rows[s]);
        } else rest.push(s);
      }
      const left = [...want].sort((x, y) => x - y);
      rest
        .sort((x, y) => st.rows[x] - st.rows[y])
        .forEach((s, i) => {
          goal[s] = left[i];
        });
    }
    return goal;
  }
  function aim(p, st, type) {
    const { R, D } = p,
      info = status(p, st),
      o = occ(p, st);
    const goal = new Int16Array(p.S).fill(-1),
      used = new Uint8Array(R * D),
      rest = [];
    const open = (s, r) => {
      for (let t = p.segStart[s]; t < p.segEnd[s]; t++)
        if (used[r * D + t]) return false;
      return true;
    };
    const empty = (s, r) => {
      for (let t = p.segStart[s]; t < p.segEnd[s]; t++) {
        const x = o[r * D + t];
        if (x >= 0 && x !== s) return false;
      }
      return true;
    };
    const claim = (s, r) => {
      goal[s] = r;
      for (let t = p.segStart[s]; t < p.segEnd[s]; t++) used[r * D + t] = 1;
    };
    for (const g of p.groups) {
      if (type && p.segType[g.segs[0]] !== type) continue;
      if (info.ok[g.id]) for (const s of g.segs) claim(s, st.rows[s]);
      else rest.push(g);
    }
    rest.sort((x, y) => y.size - x.size);
    for (const g of rest) {
      const kind = p.segType[g.segs[0]];
      if (g.size > 1) {
        const s0 = g.segs[0];
        let best = null;
        for (const i of p.roomsOf.get(kind)) {
          const room = p.rooms[i],
            rows = [];
          for (let r = room.start; r < room.start + room.beds; r++)
            if (open(s0, r)) rows.push(r);
          if (rows.length < g.size) continue;
          const stay = g.segs.filter(
            (s) =>
              !st.off[s] &&
              p.rowRoom[st.rows[s]] === i &&
              rows.includes(st.rows[s]),
          );
          const kept = new Set(stay.map((s) => st.rows[s]));
          const spare = rows
            .filter((r) => !kept.has(r))
            .map((r) => ({ r, busy: empty(s0, r) ? 0 : 1 }))
            .sort((x, y) => x.busy - y.busy)
            .slice(0, g.size - stay.length);
          const cost = spare.length + 2 * spare.filter((x) => x.busy).length;
          if (!best || cost < best.cost) best = { cost, stay, spare };
        }
        if (!best) return null;
        for (const s of best.stay) claim(s, st.rows[s]);
        g.segs
          .filter((s) => !best.stay.includes(s))
          .forEach((s, i) => claim(s, best.spare[i].r));
      } else {
        let best = -1,
          cost = Infinity;
        for (const r of p.rowsOf.get(kind)) {
          if (!g.segs.every((s) => open(s, r))) continue;
          let c = 0;
          for (const s of g.segs)
            c +=
              (st.rows[s] === r && !st.off[s] ? 0 : 1) + (empty(s, r) ? 0 : 2);
          if (c < cost) {
            cost = c;
            best = r;
          }
        }
        if (best < 0) return null;
        for (const s of g.segs) claim(s, best);
      }
    }
    return goal;
  }
  function parking(p, st, o, busy, need, s) {
    const D = p.D,
      len = p.segEnd[s] - p.segStart[s],
      home = p.segStart[s],
      type = p.segType[s],
      row = st.rows[s];
    let best = null,
      cost = Infinity,
      own = 0;
    for (let t = home + st.off[s]; t < p.segEnd[s] + st.off[s]; t++)
      if (o[row * D + t] === s) own |= 1 << t;
    for (let r = 0; r < p.R; r++) {
      const far = p.rowType[r] !== type ? 1.5 : 0;
      let x =
        ~((r === row ? busy[r] & ~own : busy[r]) | need[r]) & (-1 >>> (32 - D));
      for (let i = 1; i < len; i++) x &= x >>> 1;
      while (x) {
        const low = x & -x,
          from = 31 - Math.clz32(low),
          c =
            Math.abs(from - home) * 3 +
            (from === home ? 0 : 2) +
            far +
            Math.abs(r - row) * 0.001;
        x ^= low;
        if (c < cost) {
          cost = c;
          best = { row: r, off: from - home, cost: c };
        }
      }
    }
    return best;
  }
  function route(p, st, o, goal, limit, type) {
    const D = p.D,
      path = [],
      list = type ? p.segsOf.get(type) : p.order,
      busy = new Int32Array(p.R),
      need = new Int32Array(p.R);
    for (let s = 0; s < p.S; s++) busy[st.rows[s]] |= span(p, s, st.off[s]);
    const done = (s) => !st.off[s] && st.rows[s] === goal[s];
    const go = (s, row, off) => {
      busy[st.rows[s]] &= ~span(p, s, st.off[s]);
      busy[row] |= span(p, s, off);
      shift(p, st, o, s, row, off);
      path.push({ seg: s, row, off });
    };
    while (path.length <= limit) {
      let left = 0,
        moved = false;
      for (const s of list) {
        if (done(s)) continue;
        if (fits(p, o, s, goal[s], p.segStart[s])) {
          go(s, goal[s], 0);
          moved = true;
        } else left++;
      }
      if (!left) return path;
      if (moved) continue;
      const blocks = new Map();
      need.fill(0);
      for (const s of list) {
        if (done(s)) continue;
        need[goal[s]] |= span(p, s, 0);
        for (let t = p.segStart[s]; t < p.segEnd[s]; t++) {
          const x = o[goal[s] * D + t];
          if (x >= 0 && x !== s) blocks.set(x, (blocks.get(x) || 0) + 1);
        }
      }
      let best = null;
      for (const [x, n] of blocks) {
        const slot = parking(p, st, o, busy, need, x);
        if (slot && (!best || n * 100 - slot.cost > best.score))
          best = { x, slot, score: n * 100 - slot.cost };
      }
      if (!best) return null;
      go(best.x, best.slot.row, best.slot.off);
    }
    return null;
  }
  function plan(p, st0, goal, limit, type) {
    const st = copy(st0);
    return route(p, st, occ(p, st), goal, limit, type);
  }
  function clusters(p, st, type) {
    const cnt = new Int8Array(p.rooms.length),
      spans = [],
      wins = [],
      out = [];
    for (const g of p.groupsOf.get(type)) {
      const last = g.segs[g.segs.length - 1];
      spans.push({
        g,
        lo: p.segStart[g.segs[0]],
        hi: p.segEnd[last],
        need: needOf(p, g, st.rows, st.off, cnt),
      });
    }
    for (const a of spans) {
      if (!a.need) continue;
      let lo = a.lo,
        hi = a.hi;
      for (const b of spans) {
        if (b.lo < a.hi && b.hi > a.lo) {
          lo = Math.min(lo, b.lo);
          hi = Math.max(hi, b.hi);
        }
      }
      wins.push({ lo, hi });
    }
    wins.sort((x, y) => x.lo - y.lo);
    for (const w of wins) {
      const last = out[out.length - 1];
      if (last && w.lo < last.hi) last.hi = Math.max(last.hi, w.hi);
      else
        out.push({
          lo: w.lo,
          hi: w.hi,
          groups: [],
          segs: [],
          need: 0,
          count: 0,
        });
    }
    for (const a of spans) {
      let best = null,
        most = 0;
      for (const c of out) {
        const n = Math.min(a.hi, c.hi) - Math.max(a.lo, c.lo);
        if (n > most) {
          most = n;
          best = c;
        }
      }
      if (!best) continue;
      best.groups.push(a.g);
      best.segs.push(...a.g.segs);
      best.need += a.need;
      if (a.need) best.count++;
    }
    return out;
  }

  function hunt(p, st0, type, c, from, limit, budget, walls) {
    const R = p.R,
      segs = c.segs,
      groups = c.groups,
      rowsT = p.rowsOf.get(type),
      roomsT = p.roomsOf.get(type),
      N = segs.length,
      W = (rowsT.length + 31) >> 5;
    const rows = st0.rows.slice(),
      off = st0.off.slice(),
      mask = new Int32Array(R),
      cols = new Int32Array(p.D * W),
      at = new Int16Array(R),
      live = new Int32Array(W),
      cnt = new Int8Array(p.rooms.length),
      need = new Int8Array(p.groups.length),
      home = new Int32Array(N),
      z1 = new Int32Array(N),
      z2 = new Int32Array(N),
      stop = new Int16Array(N),
      ps = new Int16Array(limit + 1),
      pr = new Int16Array(limit + 1),
      tt = new Map(),
      own = [];
    const bits = (s, o) =>
      ((1 << (p.segEnd[s] - p.segStart[s])) - 1) << (p.segStart[s] + o);
    const zob = (s, r, o, salt) => {
      let x =
        Math.imul(p.kind[s] + salt, 0x9e3779b1) ^
        Math.imul(
          o === FLOAT ? 7 : r * 32 + p.segStart[s] + o + 40,
          0x85ebca6b,
        );
      x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
      x = Math.imul(x ^ (x >>> 12), 0x297a2d39);
      return x ^ (x >>> 15);
    };
    const fill = (s, r, o) => {
      const bit = 1 << (at[r] & 31);
      mask[r] |= bits(s, o);
      for (
        let i = (p.segStart[s] + o) * W + (at[r] >> 5),
          e = (p.segEnd[s] + o) * W;
        i < e;
        i += W
      )
        cols[i] |= bit;
    };
    const wipe = (s, r, o) => {
      const bit = ~(1 << (at[r] & 31));
      mask[r] &= ~bits(s, o);
      for (
        let i = (p.segStart[s] + o) * W + (at[r] >> 5),
          e = (p.segEnd[s] + o) * W;
        i < e;
        i += W
      )
        cols[i] &= bit;
    };
    let h = 0,
      k1 = 0,
      k2 = 0,
      nodes = 0,
      won = 0,
      cut = false;
    for (let j = 0; j < rowsT.length; j++) {
      at[rowsT[j]] = j;
      live[j >> 5] |= 1 << (j & 31);
    }
    if (walls) {
      const mine = new Uint8Array(p.S);
      for (const s of segs) mine[s] = 1;
      for (let s = 0; s < p.S; s++)
        if (!mine[s] && p.rowType[rows[s]] === type) fill(s, rows[s], off[s]);
    }
    for (let q = N - 1; q >= 0; q--) {
      const s = segs[q];
      if (p.rowType[rows[s]] !== type) {
        rows[s] = rowsT[0];
        off[s] = FLOAT;
      } else fill(s, rows[s], off[s]);
      k1 ^= z1[q] = zob(s, rows[s], off[s], 1);
      k2 ^= z2[q] = zob(s, rows[s], off[s], 77777);
      home[q] = bits(s, 0);
      stop[q] =
        q + 1 < N && p.segGroup[segs[q + 1]] === p.segGroup[s]
          ? stop[q + 1]
          : q + 1;
    }
    for (const g of groups) h += need[g.id] = needOf(p, g, rows, off, cnt);
    const rectsOf = (g, skip, out) => {
      const list = g.segs;
      if (g.size > 1) {
        let best = 0;
        for (const s of list) {
          if (off[s]) continue;
          const n = ++cnt[p.rowRoom[rows[s]]];
          if (n > best) best = n;
        }
        const span = bits(list[0], 0);
        for (const i of roomsT) {
          if (cnt[i] !== best) continue;
          let mover = false;
          for (const s of list)
            if (s !== skip && (off[s] || p.rowRoom[rows[s]] !== i)) {
              mover = true;
              break;
            }
          if (mover)
            out.push(
              p.rooms[i].start,
              p.rooms[i].start + p.rooms[i].beds - 1,
              span,
              g.id,
            );
        }
        for (const s of list) cnt[p.rowRoom[rows[s]]] = 0;
      } else if (list.length === 1) {
        if (list[0] !== skip) out.push(0, R, bits(list[0], 0), g.id);
      } else {
        const a = list[0],
          b = list[1];
        if (off[a] && off[b]) {
          if (a !== skip) out.push(0, R, bits(a, 0), g.id);
          if (b !== skip) out.push(0, R, bits(b, 0), g.id);
        } else if (off[a]) {
          if (a !== skip) out.push(rows[b], rows[b], bits(a, 0), g.id);
        } else if (off[b]) {
          if (b !== skip) out.push(rows[a], rows[a], bits(b, 0), g.id);
        } else {
          if (a !== skip) out.push(rows[b], rows[b], bits(a, 0), g.id);
          if (b !== skip) out.push(rows[a], rows[a], bits(b, 0), g.id);
        }
      }
    };
    const hits = (list, r, v, skip) => {
      for (let i = 0; i < list.length; i += 4)
        if (
          list[i + 3] !== skip &&
          r >= list[i] &&
          r <= list[i + 1] &&
          v & list[i + 2]
        )
          return true;
      return false;
    };
    const dfs = (left) => {
      if (!h) {
        won = left;
        return true;
      }
      if (h > left) return false;
      if (++nodes > budget) {
        cut = true;
        return false;
      }
      const key = (k1 >>> 0) * 2097152 + (k2 >>> 11);
      if (tt.get(key) >= left) return false;
      tt.set(key, left);
      const slack = left - h,
        h0 = h,
        c1 = k1,
        c2 = k2,
        others = slack ? [] : NONE;
      if (slack) for (const g of groups) if (need[g.id]) rectsOf(g, -1, others);
      for (let q = 0; q < N; q++) {
        const s = segs[q],
          gi = p.segGroup[s],
          n0 = need[gi];
        if (!n0 && !slack) {
          q = stop[q] - 1;
          continue;
        }
        const g = p.groups[gi],
          r0 = rows[s],
          o0 = off[s],
          afloat = o0 === FLOAT,
          b0 = afloat ? 0 : bits(s, o0),
          solo = g.segs.length === 1,
          multi = g.size > 1,
          y1 = z1[q],
          y2 = z2[q];
        let rel = -1;
        if (!n0 && slack === 1) {
          if (!solo && !multi) continue;
          rel = hits(others, r0, b0, gi) ? 1 : 0;
          if (!rel) continue;
        }
        let zone = -1,
          ok = false,
          n = 0;
        for (let w = 0; w < W; w++) {
          let x = 0;
          for (
            let i = p.segStart[s] * W + w, e = p.segEnd[s] * W;
            i < e;
            i += W
          )
            x |= cols[i];
          x = ~x & live[w];
          if (!afloat && at[r0] >> 5 === w) {
            const bit = 1 << (at[r0] & 31);
            x = o0 && !(mask[r0] & ~b0 & home[q]) ? x | bit : x & ~bit;
          }
          while (x) {
            const low = x & -x,
              r = rowsT[(w << 5) + 31 - Math.clz32(low)],
              room = p.rowRoom[r],
              z = multi ? room : solo ? 0 : r;
            x ^= low;
            if (z !== zone) {
              zone = z;
              ok = n0 || slack !== 1 || !multi || room === p.rowRoom[r0];
              if (ok) {
                rows[s] = r;
                off[s] = 0;
                n = needOf(p, g, rows, off, cnt);
                const to = h0 + n - n0;
                ok = to <= left - 1;
                if (
                  ok &&
                  to >= h0 &&
                  to === left - 1 &&
                  !o0 &&
                  (solo || (multi && room === p.rowRoom[r0]))
                ) {
                  if (rel < 0) rel = hits(others, r0, b0, gi) ? 1 : 0;
                  ok = rel === 1;
                  if (!ok && multi && n) {
                    own.length = 0;
                    rectsOf(g, s, own);
                    ok = hits(own, r0, b0, -1);
                  }
                }
                rows[s] = r0;
                off[s] = o0;
              }
            }
            if (!ok) continue;
            if (!afloat) wipe(s, r0, o0);
            fill(s, r, 0);
            rows[s] = r;
            off[s] = 0;
            k1 = c1 ^ y1 ^ (z1[q] = zob(s, r, 0, 1));
            k2 = c2 ^ y2 ^ (z2[q] = zob(s, r, 0, 77777));
            need[gi] = n;
            h = h0 + n - n0;
            ps[left] = s;
            pr[left] = r;
            if (dfs(left - 1)) return true;
            wipe(s, r, 0);
            if (!afloat) fill(s, r0, o0);
            rows[s] = r0;
            off[s] = o0;
            k1 = c1;
            k2 = c2;
            z1[q] = y1;
            z2[q] = y2;
            need[gi] = n0;
            h = h0;
            if (cut) return false;
          }
        }
        if (afloat) continue;
        let d = 0;
        if (!o0) {
          off[s] = FLOAT;
          d = needOf(p, g, rows, off, cnt) - n0;
          off[s] = 0;
        }
        const after = slack - 1 - d;
        if (after < 0) continue;
        if (!after) {
          if (rel < 0) rel = hits(others, r0, b0, gi) ? 1 : 0;
          let fine = rel === 1;
          if (!fine && !solo) {
            off[s] = FLOAT;
            own.length = 0;
            rectsOf(g, s, own);
            off[s] = o0;
            fine = hits(own, r0, b0, -1);
          }
          if (!fine) continue;
        }
        wipe(s, r0, o0);
        off[s] = FLOAT;
        k1 = c1 ^ y1 ^ (z1[q] = zob(s, r0, FLOAT, 1));
        k2 = c2 ^ y2 ^ (z2[q] = zob(s, r0, FLOAT, 77777));
        need[gi] = n0 + d;
        h = h0 + d;
        ps[left] = s;
        pr[left] = -1;
        if (dfs(left - 1)) return true;
        fill(s, r0, o0);
        off[s] = o0;
        k1 = c1;
        k2 = c2;
        z1[q] = y1;
        z2[q] = y2;
        need[gi] = n0;
        h = h0;
        if (cut) return false;
      }
      return false;
    };
    for (let bound = Math.max(from, h); bound <= limit; bound++) {
      if (dfs(bound)) {
        const path = [];
        for (let i = bound; i > won; i--)
          path.push(
            pr[i] < 0
              ? { seg: ps[i], float: true }
              : { seg: ps[i], row: pr[i], off: 0 },
          );
        return { path, nodes, cut };
      }
      if (cut) break;
    }
    return { path: null, nodes, cut };
  }
  function recall(p, st, type, c, budget) {
    let memo = stash.get(p);
    if (!memo) stash.set(p, (memo = new Map()));
    const key =
      type +
      "/" +
      c.need +
      "/" +
      c.groups.map((g) => g.id).join() +
      "/" +
      c.segs.join() +
      "/" +
      c.segs
        .map((s) =>
          p.rowType[st.rows[s]] !== type
            ? -1
            : st.rows[s] * 64 + st.off[s] + 32,
        )
        .join();
    let e = memo.get(key);
    if (!e || (e.cut && !(e.nodes > budget))) {
      e = hunt(p, st, type, c, c.need, c.need + 4, budget, false);
      memo.set(key, e);
    }
    return e.nodes > budget ? null : e.path;
  }
  function ground(p, st0, moves) {
    const st = copy(st0),
      o = occ(p, st),
      D = p.D,
      out = [];
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i],
        s = m.seg;
      if (!m.float) {
        if (!fits(p, o, s, m.row, p.segStart[s])) return null;
        shift(p, st, o, s, m.row, 0);
        out.push({ seg: s, row: m.row, off: 0 });
        continue;
      }
      const busy = new Uint8Array(p.R * D),
        len = p.segEnd[s] - p.segStart[s],
        type = p.segType[s];
      for (let j = i + 1; j < moves.length && moves[j].seg !== s; j++) {
        const x = moves[j];
        if (!x.float)
          for (let t = p.segStart[x.seg]; t < p.segEnd[x.seg]; t++)
            busy[x.row * D + t] = 1;
      }
      let best = null,
        cost = Infinity;
      for (let r = 0; r < p.R; r++) {
        const far = p.rowType[r] !== type;
        for (let at = 0; at + len <= D; at++) {
          const d = at - p.segStart[s];
          if (
            (!d && !far) ||
            (r === st.rows[s] && d === st.off[s]) ||
            !fits(p, o, s, r, at)
          )
            continue;
          let clear = true;
          for (let t = at; clear && t < at + len; t++)
            if (busy[r * D + t]) clear = false;
          const c =
            Math.abs(d) * 2 +
            (far ? 1.5 : r === st.rows[s] ? 0 : 1) +
            Math.abs(r - st.rows[s]) * 0.001;
          if (clear && c < cost) {
            cost = c;
            best = { seg: s, row: r, off: d };
          }
        }
      }
      if (!best) return null;
      shift(p, st, o, s, best.row, best.off);
      out.push(best);
    }
    return out;
  }
  function crack(p, st, type, budget) {
    const cur = copy(st),
      o = occ(p, cur),
      out = [];
    let proven = true,
      floor = 0;
    for (const c of clusters(p, st, type)) {
      const open = recall(p, cur, type, c, budget);
      let real = null;
      floor += open ? open.length : c.need;
      if (open) {
        real = ground(p, cur, open);
        if (!real) {
          const shut = hunt(
            p,
            cur,
            type,
            c,
            open.length,
            open.length,
            budget,
            true,
          );
          if (shut.path) real = ground(p, cur, shut.path);
        }
      }
      if (!real) {
        proven = false;
        continue;
      }
      for (const m of real) shift(p, cur, o, m.seg, m.row, m.off);
      out.push(...real);
    }
    if (proven && !lower(p, cur, type))
      return { path: out, proven: true, floor };
    const near = aim(p, st, type);
    return {
      path:
        (near && plan(p, st, near, 400, type)) ||
        plan(p, st, targets(p, st), 400, type),
      proven: false,
      floor,
    };
  }
  const stamp = (p, st, type) =>
    p.segsOf
      .get(type)
      .map((s) => st.rows[s] * 64 + st.off[s] + 32)
      .join();
  const whole = (st) => st.rows.join() + "/" + st.off.join();
  function solve(p, st, budget = 12000) {
    const path = [],
      todo = p.types.filter((t) => lower(p, st, t)),
      abroad = new Map();
    for (const t of todo)
      abroad.set(
        t,
        p.segsOf.get(t).filter((s) => p.rowType[st.rows[s]] !== t).length,
      );
    todo.sort((x, y) => abroad.get(y) - abroad.get(x));
    let cur = st,
      proven = true,
      floor = 0,
      waits = 0;
    while (todo.length) {
      const type = todo.shift(),
        key = stamp(p, cur, type),
        memo = p.memo.get(type);
      let part = null,
        end = null;
      if (
        memo &&
        memo.key === key &&
        (memo.part.proven || (memo.budget >= budget && memo.all === whole(cur)))
      ) {
        part = memo.part;
        end = part.path && replay(p, cur, part.path);
        if (part.proven && (!end || lower(p, end, type))) part = null;
      }
      if (!part) {
        part = crack(p, cur, type, budget);
        end = part.path && replay(p, cur, part.path);
        p.memo.set(type, {
          key,
          part,
          budget,
          all: part.proven ? "" : whole(cur),
        });
      }
      if (!part.proven && waits < todo.length) {
        todo.push(type);
        waits++;
        continue;
      }
      if (!end) {
        const near = aim(p, cur),
          rest =
            (near && plan(p, cur, near, 600)) ||
            plan(p, cur, targets(p, cur), 600);
        if (!rest) return null;
        for (const t of todo) floor += lower(p, cur, t);
        return {
          path: path.concat(rest),
          proven: false,
          floor: floor + part.floor,
        };
      }
      waits = 0;
      path.push(...part.path);
      proven = proven && part.proven;
      floor += part.floor;
      cur = end;
    }
    return { path, proven, floor };
  }
  function scramble(p, cfg, rand) {
    let st = { rows: p.solution.slice(), off: new Int8Array(p.S) };
    const back = [],
      D = p.D,
      used = new Map(),
      quota = new Map(),
      pools = new Map();
    let dorm = 0;
    for (const t of p.types)
      if (t > 1 && p.roomsOf.get(t).length > 1) dorm += p.rowsOf.get(t).length;
    for (const t of p.types) {
      const live = t > 1 && p.roomsOf.get(t).length > 1;
      used.set(t, 0);
      quota.set(
        t,
        live
          ? Math.max(
              2,
              Math.round((cfg.shuffle * p.rowsOf.get(t).length) / dorm),
            )
          : 0,
      );
      pools.set(
        t,
        live
          ? p.groupsOf
              .get(t)
              .filter((g) => g.size > 1)
              .flatMap((g) => g.segs)
          : [],
      );
    }
    const mess = (pool, anyRoom, accept) => {
      const o = occ(p, st),
        d0 = defects(p, st),
        list = [],
        weights = [];
      for (let i = 0; i < 40; i++) {
        const s = pool[Math.floor(rand() * pool.length)],
          a = st.rows[s],
          type = p.segType[s],
          rowsT = p.rowsOf.get(type);
        const b = rowsT[Math.floor(rand() * rowsT.length)];
        if (b === a || (!anyRoom && p.rowRoom[b] === p.rowRoom[a])) continue;
        const c = closure(p, o, a, b, p.segStart[s], p.segEnd[s]),
          goal = st.rows.slice();
        let n = 0;
        for (let t = c >> 5; t < (c & 31); t++) {
          const x = o[a * D + t],
            y = o[b * D + t];
          if (x >= 0 && goal[x] === a) {
            goal[x] = b;
            n++;
          }
          if (y >= 0 && goal[y] === b) {
            goal[y] = a;
            n++;
          }
        }
        if (
          n > 5 ||
          (accept && !accept(goal)) ||
          defects(p, { rows: goal, off: st.off }) <= d0
        )
          continue;
        const next = copy(st),
          steps = route(p, next, o.slice(), goal, 5, type);
        if (
          !steps ||
          used.get(type) + steps.length > Math.max(quota.get(type), 1) + 2
        )
          continue;
        if (!clusters(p, next, type).every((k) => k.need <= 2 && k.count <= 2))
          continue;
        const room = p.rooms[p.rowRoom[a]];
        let shut = true;
        for (let r = room.start; shut && r < room.start + room.beds; r++) {
          let free = true;
          for (let t = p.segStart[s]; free && t < p.segEnd[s]; t++)
            if (o[(r === a ? b : r === b ? a : r) * D + t] >= 0) free = false;
          if (free) shut = false;
        }
        list.push({ steps, next, type });
        weights.push(
          cfg.gentle
            ? steps.length === 1
              ? 3
              : 0.3
            : (shut ? 4 : 1) * (steps.length >= 3 ? 2 : 1),
        );
      }
      for (let tries = 0; tries < 4 && list.length; tries++) {
        const at = pick(rand, weights),
          chosen = list[at],
          part = crack(p, chosen.next, chosen.type, 4000);
        list.splice(at, 1);
        weights.splice(at, 1);
        if (!part.proven || (cfg.gentle && parks(p, part.path))) continue;
        for (const m of chosen.steps) {
          back.push({ seg: m.seg, row: st.rows[m.seg], off: st.off[m.seg] });
          st = place(p, st, m.seg, m.row, m.off);
        }
        used.set(chosen.type, used.get(chosen.type) + chosen.steps.length);
        p.memo.set(chosen.type, {
          key: stamp(p, st, chosen.type),
          part,
          budget: 4000,
          all: "",
        });
        return true;
      }
      return false;
    };
    for (const pair of shuffled(p.cuts, rand)) {
      for (
        let tries = 0;
        tries < 4 &&
        !mess(pair, true, (goal) => goal[pair[0]] !== goal[pair[1]]);
        tries++
      );
    }
    for (const t of p.types) {
      const pool = pools.get(t);
      if (!pool.length) continue;
      for (let misses = 0; used.get(t) < quota.get(t) && misses < 3;)
        if (!mess(pool, false)) misses++;
    }
    p.initial = st.rows;
    return back.reverse();
  }
  function stray(p, cfg, rand) {
    const st = { rows: p.initial.slice(), off: new Int8Array(p.S) },
      o = occ(p, st),
      back = [];
    const home = (s) => p.rowType[st.rows[s]] === p.segType[s];
    const free = (s, rows) =>
      rows.filter((r) => fits(p, o, s, r, p.segStart[s]));
    const gaps = (s) => free(s, p.rowsOf.get(p.segType[s]));
    const solos = p.groups
      .filter((g) => g.size === 1 && g.segs.length === 1)
      .map((g) => g.segs[0]);
    const all = Array.from({ length: p.R }, (_, r) => r);
    const tries = 10 * cfg.strays;
    for (let k = 0; k < tries && p.strays.length < cfg.strays; k++) {
      const pool = solos.filter(home);
      if (!pool.length) break;
      const s =
          pool[
            pick(
              rand,
              pool.map((x) => p.segEnd[x] - p.segStart[x]),
            )
          ],
        type = p.segType[s],
        away = free(s, all).filter((r) => p.rowType[r] !== type);
      if (!away.length) continue;
      const moves = [],
        lost = [p.segGroup[s]];
      const go = (x, row) => {
        moves.push({ seg: x, row: st.rows[x], off: 0 });
        shift(p, st, o, x, row, 0);
      };
      go(s, away[Math.floor(rand() * away.length)]);
      let left = gaps(s);
      const fill = (x, far, list, weights) => {
        const g = p.groups[p.segGroup[x]],
          a = st.rows[x];
        if (
          x === s ||
          !home(x) ||
          g.segs.length !== g.size ||
          p.segStart[x] >= p.segEnd[s] ||
          p.segEnd[x] <= p.segStart[s]
        )
          return;
        for (const r of left) {
          if (
            (g.size > 1 && p.rowRoom[r] !== p.rowRoom[a]) ||
            !fits(p, o, x, r, p.segStart[x])
          )
            continue;
          shift(p, st, o, x, r, 0);
          const n = left.length - gaps(s).length;
          shift(p, st, o, x, a, 0);
          if (n > 0) {
            list.push({ x, r, far });
            weights.push(far ? n / 4 : n);
          }
        }
      };
      for (let step = 0; left.length && step < 4; step++) {
        const list = [],
          weights = [];
        for (const x of p.segsOf.get(type)) fill(x, false, list, weights);
        if (p.strays.length + lost.length < cfg.strays)
          for (const x of solos)
            if (p.segType[x] !== type) fill(x, true, list, weights);
        if (!list.length) break;
        const m = list[pick(rand, weights)];
        if (m.far) lost.push(p.segGroup[m.x]);
        go(m.x, m.r);
        left = gaps(s);
      }
      const found = left.length && k < tries * 0.7 ? null : solve(p, st, 4000);
      if (found && found.proven) {
        p.strays.push(...lost);
        back.push(...moves);
      } else for (const m of moves.reverse()) shift(p, st, o, m.seg, m.row, 0);
    }
    p.initial = st.rows;
    return back.reverse();
  }
  function arrive(p, cfg, rand) {
    const D = p.D,
      st = { rows: (p.initial || p.solution).slice(), off: new Int8Array(p.S) },
      o = occ(p, st),
      info = status(p, st),
      held = new Uint8Array(p.R * D),
      guest = new Uint8Array(p.groups.length),
      walk = [],
      guests = [];
    const typeOf = (g) => p.segType[g.segs[0]],
      lo = (g) => p.segStart[g.segs[0]],
      hi = (g) => p.segEnd[g.segs[0]];
    const clear = (r, from, to) => {
      for (let t = from; t < to; t++)
        if (o[r * D + t] >= 0 || held[r * D + t]) return false;
      return true;
    };
    const depth = (g) => Math.min(cfg.depth || 1, g.size);
    const spare = (g, deep = depth(g)) => {
      let n = 0;
      for (const i of p.roomsOf.get(typeOf(g))) {
        const room = p.rooms[i];
        let free = 0;
        for (let r = room.start; r < room.start + room.beds; r++)
          if (clear(r, lo(g), hi(g))) free++;
        n += Math.max(0, free - g.size + deep);
      }
      return n;
    };
    const lift = (g, on) => {
      for (const s of g.segs)
        for (let t = p.segStart[s]; t < p.segEnd[s]; t++)
          o[st.rows[s] * D + t] = on ? s : -1;
    };
    const pool = [];
    for (const g of p.groups) {
      if (
        g.segs.length !== g.size ||
        p.rowsOf.get(typeOf(g)).length < 2 ||
        g.segs.some((s) => st.rows[s] !== p.solution[s])
      )
        continue;
      lift(g, false);
      pool.push({
        g,
        score: spare(g, 1) + BULK[g.size - 1] + rand() * 2.5,
      });
      lift(g, true);
    }
    pool.sort((x, y) => x.score - y.score);
    const mark = (g, on) => {
      for (const s of g.segs)
        for (let t = p.segStart[s]; t < p.segEnd[s]; t++)
          held[p.solution[s] * D + t] = on;
    };
    const park = (g) => {
      const len = hi(g) - lo(g),
        type = typeOf(g),
        spots = [];
      let best = null,
        cost = Infinity;
      for (const room of p.rooms) {
        if (room.beds < g.size) continue;
        const same = room.beds === type;
        for (let from = 0; from + len <= D; from++) {
          const d = from - lo(g);
          if (same && !d) continue;
          const c = (d ? 2 + 3 * Math.abs(d) : 0) + (same ? 1 : 0) + rand() / 2;
          if (c >= cost) continue;
          let run = 0;
          for (let r = room.start; r < room.start + room.beds; r++) {
            run = clear(r, from, from + len) ? run + 1 : 0;
            if (run === g.size) {
              best = { top: r - run + 1, off: d };
              cost = c;
              break;
            }
          }
        }
      }
      for (let i = 0; i < g.segs.length; i++) {
        const s = g.segs[i];
        let spot = best && { row: best.top + i, off: best.off };
        if (!spot) {
          let least = Infinity;
          for (let r = 0; r < p.R; r++) {
            const same = p.rowType[r] === type;
            for (let from = 0; from + len <= D; from++) {
              const d = from - lo(g);
              if ((same && !d) || !clear(r, from, from + len)) continue;
              const c = (d ? 2 + 3 * Math.abs(d) : 0) + (same ? 1 : 0);
              if (c < least) {
                least = c;
                spot = { row: r, off: d };
              }
            }
          }
        }
        if (!spot) {
          for (const q of spots)
            for (let t = p.segStart[q.s]; t < p.segEnd[q.s]; t++)
              o[q.row * D + q.off + t] = -1;
          return null;
        }
        spots.push({ s, row: spot.row, off: spot.off });
        for (let t = p.segStart[s]; t < p.segEnd[s]; t++)
          o[spot.row * D + spot.off + t] = s;
      }
      return spots;
    };
    const near = (g, x) =>
      typeOf(x) === typeOf(g) && lo(g) < hi(x) + 6 && lo(x) < hi(g) + 6;
    const loose = p.groups.filter((g) => !info.ok[g.id]);
    for (const strict of [true, false])
      for (const { g } of pool) {
        if (guests.length >= cfg.arrivals) break;
        if (
          guest[g.id] ||
          guests.some((x) => near(g, x)) ||
          (strict && loose.some((x) => near(g, x)))
        )
          continue;
        lift(g, false);
        mark(g, 1);
        const spots = park(g);
        if (!spots) {
          mark(g, 0);
          lift(g, true);
          continue;
        }
        for (const q of spots) {
          st.rows[q.s] = q.row;
          st.off[q.s] = q.off;
        }
        guests.push(g);
        guest[g.id] = 1;
      }
    if (!guests.length) return null;
    for (const g of guests) mark(g, 0);
    const total = (type) => {
      let n = 0;
      for (const g of guests) if (typeOf(g) === type) n += spare(g);
      return n;
    };
    for (const type of new Set(guests.map(typeOf))) {
      const mine = guests.filter((g) => typeOf(g) === type);
      let left = total(type);
      for (let step = 0; left > 0 && step < 10 * mine.length; step++) {
        const list = [],
          weights = [];
        for (const s of p.segsOf.get(type)) {
          const u = p.groups[p.segGroup[s]],
            a = st.rows[s];
          if (guest[u.id] || u.segs.length !== u.size || p.rowType[a] !== type)
            continue;
          if (!mine.some((g) => p.segStart[s] < hi(g) && p.segEnd[s] > lo(g)))
            continue;
          for (const r of p.rowsOf.get(type)) {
            if (
              r === a ||
              (u.size > 1 && p.rowRoom[r] !== p.rowRoom[a]) ||
              !fits(p, o, s, r, p.segStart[s]) ||
              !mine.some((g) => clear(r, lo(g), hi(g)))
            )
              continue;
            shift(p, st, o, s, r, 0);
            const next = total(type);
            shift(p, st, o, s, a, 0);
            if (next < left) {
              list.push({ s, r, next });
              weights.push(left - next);
            }
          }
        }
        if (!list.length) break;
        const m = list[pick(rand, weights)];
        walk.push({ seg: m.s, row: st.rows[m.s], off: 0 });
        shift(p, st, o, m.s, m.r, 0);
        left = m.next;
      }
    }
    p.initial = st.rows;
    p.initialOff = st.off;
    p.arrivals = guests.map((g) => g.id);
    p.want = guests.reduce((n, g) => n + g.size + 1, 0);
    const path = walk.reverse();
    for (const g of guests)
      for (const s of g.segs) path.push({ seg: s, row: p.solution[s], off: 0 });
    return path;
  }
  function shorten(p, path) {
    const st = begin(p);
    let cur = path,
      improved = true;
    while (improved && cur.length > 1) {
      improved = false;
      for (let i = 0; i < cur.length; i++) {
        const cand = cur.slice(0, i).concat(cur.slice(i + 1));
        const end = replay(p, st, cand);
        if (end && status(p, end).solved) {
          cur = cand;
          improved = true;
          break;
        }
      }
    }
    return cur;
  }

  function build(cfg, level, seed, attempt, salt) {
    const rand = mulberry32(
      mix(level * 4 + salt + (cfg.arrive || 0) * 64, seed, attempt),
    );
    const lay = layout(cfg, rand);
    const need = lay.R >= 30 ? 6 : lay.R >= 14 ? 4 : 2;
    if (lay.bookings.filter((b) => b.size > 1).length < need) return null;
    const p = assemble(level, seed, cfg, lay, rand);
    const mess = cfg.arrive === 1 ? [] : scramble(p, cfg, rand);
    if (cfg.strays && cfg.arrive !== 1) mess.unshift(...stray(p, cfg, rand));
    const back = cfg.arrive ? arrive(p, cfg, rand) : mess;
    if (!back) return null;
    back.push(...(cfg.arrive ? mess : []));
    const st = begin(p);
    if (
      status(p, st).solved ||
      (cfg.arrive !== 1 &&
        p.cuts.some(([x, y]) => p.initial[x] === p.initial[y]))
    )
      return null;

    const found = solve(p, st, 12000),
      works = (path) => {
        const end = path && replay(p, st, path);
        return !!end && status(p, end).solved;
      };
    let proof = found && works(found.path) ? found.path : null;
    p.proven = !!proof && found.proven;
    if (!p.proven) {
      const spare = shorten(p, back);
      if (!proof || spare.length < proof.length) proof = spare;
    }
    if (!works(proof) || (cfg.gentle && parks(p, proof))) return null;
    p.proof = proof;
    p.par = proof.length;
    if (cfg.arrive === 1)
      p.extra = p.par - p.arrivals.reduce((n, i) => n + p.groups[i].size, 0);
    else p.want = (p.want || 0) + Math.max(2, Math.ceil(cfg.shuffle * 0.5));
    p.hard = salt;

    return p;
  }
  function forge(cfg, seed, tries = 12) {
    let best = null,
      top = -1;
    for (let attempt = 0; attempt < tries; attempt++) {
      const p = build(cfg, cfg.level || 0, seed, attempt, cfg.salt || 0);
      if (!p) continue;
      const short =
        cfg.arrive === 1 ? 0 : Math.max(0, (cfg.strays || 0) - p.strays.length);
      const rank =
        (p.proven ? 1000 : 0) + 30 * (p.extra || 0) + p.par - 100 * short;
      if (rank > top) {
        top = rank;
        best = p;
      }
      if (p.proven && p.par >= p.want && !short) break;
    }
    return best;
  }
  function generate(level, seed, hard = 1, arrive = 0) {
    const cfg = { ...config(level, hard), level, salt: hard };
    if (arrive === 2) {
      cfg.shuffle = Math.ceil(cfg.shuffle * 0.6);
      cfg.arrivals = Math.ceil(cfg.arrivals / 2);
      cfg.strays = Math.ceil(cfg.strays / 2);
    }
    if (arrive) {
      const deep = forge({ ...cfg, arrive }, seed, arrive === 2 ? 12 : 5);
      if (deep && deep.proven) return deep;
      const flat = forge(
        { ...cfg, arrive, depth: 1, strays: Math.min(1, cfg.strays) },
        seed,
        arrive === 2 ? 8 : 5,
      );
      if (flat && (flat.proven || !deep)) return flat;
      if (deep) return deep;
    }
    return forge({ ...config(level, hard), level, salt: hard }, seed, 40);
  }

  return {
    LEVELS,
    config,
    generate,
    forge,
    begin,
    place,
    replay,
    status,
    occ,
    valid,
    same,
    solve,
  };
})();
if (typeof module !== "undefined") module.exports = Engine;
