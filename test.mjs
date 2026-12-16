import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("./js/engine.js");

const BOARDS = Number(process.argv[2] || 20);
const fails = [];
const check = (ok, what) => {
  if (!ok) fails.push(what);
};
let rngState = 12345;
const rnd = () =>
  (rngState = (Math.imul(rngState, 1664525) + 1013904223) >>> 0) / 4294967296;
const typed = (p, st) => {
  for (let s = 0; s < p.S; s++)
    if (p.rowType[st.rows[s]] !== p.segType[s]) return false;
  return true;
};

function sorted(p, st) {
  for (let s = 0; s < p.S; s++) if (st.off[s]) return false;
  for (const g of p.groups) {
    if (
      g.size > 1 &&
      new Set(g.segs.map((s) => p.rowRoom[st.rows[s]])).size !== 1
    )
      return false;
    if (g.size === 1 && new Set(g.segs.map((s) => st.rows[s])).size !== 1)
      return false;
  }
  return typed(p, st);
}
function strayed(p, st, want, tag) {
  const out = new Set(p.strays),
    waiting = new Set(p.arrivals || []);
  check(
    out.size === p.strays.length && out.size <= want,
    `${tag}: wrong number of misplaced guests`,
  );
  check(
    p.strays.every((g) => {
      const { size, segs } = p.groups[g];
      return (
        size === 1 &&
        segs.length === 1 &&
        !waiting.has(g) &&
        !st.off[segs[0]] &&
        p.rowType[st.rows[segs[0]]] !== p.segType[segs[0]]
      );
    }),
    `${tag}: a misplaced guest is not one person in the wrong size of room`,
  );
  for (let s = 0; s < p.S; s++) {
    const g = p.segGroup[s];
    if (out.has(g) || waiting.has(g)) continue;
    if (st.off[s] || p.rowType[st.rows[s]] !== p.segType[s]) {
      check(false, `${tag}: someone else is off their dates or room size`);
      break;
    }
  }
  return out;
}
function bruteForce(p, start, budget, maxLen) {
  const { R, D, S } = p,
    buf = new Uint16Array(R * D);
  const keyOf = (o) => {
    for (let i = 0; i < o.length; i++) buf[i] = o[i] < 0 ? 1 : p.kind[o[i]] + 2;
    return String.fromCharCode.apply(null, buf);
  };
  if (E.status(p, start).solved) return [];
  const seen = new Set([keyOf(E.occ(p, start))]);
  let frontier = [{ st: start, parent: null, step: null }],
    spent = 0;
  for (let depth = 1; depth <= maxLen && frontier.length; depth++) {
    const next = [];
    for (const node of frontier) {
      const o = E.occ(p, node.st);
      for (let s = 0; s < S; s++) {
        const len = p.segEnd[s] - p.segStart[s],
          at = p.segStart[s] + node.st.off[s];
        for (let r = 0; r < R; r++) {
          for (let from = 0; from + len <= D; from++) {
            if (r === node.st.rows[s] && from === at) continue;
            let free = true;
            for (let t = from; t < from + len && free; t++)
              free = o[r * D + t] < 0 || o[r * D + t] === s;
            if (!free) continue;
            const st = { rows: node.st.rows.slice(), off: node.st.off.slice() };
            st.rows[s] = r;
            st.off[s] = from - p.segStart[s];
            const key = keyOf(E.occ(p, st));
            if (seen.has(key)) continue;
            seen.add(key);
            const child = {
              st,
              parent: node,
              step: { seg: s, row: r, off: st.off[s] },
            };
            if (E.status(p, st).solved) {
              const path = [];
              for (let n = child; n.parent; n = n.parent) path.push(n.step);
              return path.reverse();
            }
            next.push(child);
            if (++spent >= budget) return null;
          }
        }
      }
    }
    frontier = next;
  }
  return null;
}
function randomWalk(p, st, steps, tag, farShare = 0.35) {
  for (let k = 0, made = 0; k < steps * 60 && made < steps; k++) {
    const s = Math.floor(rnd() * p.S),
      len = p.segEnd[s] - p.segStart[s];
    const row = Math.floor(rnd() * p.R),
      off = Math.floor(rnd() * (p.D - len + 1)) - p.segStart[s];
    if (
      (p.rowType[row] !== p.segType[s]) !== rnd() < farShare &&
      p.types.length > 1
    )
      continue;
    const next = E.place(p, st, s, row, rnd() < 0.5 ? st.off[s] : off);
    if (!next) continue;
    made++;
    check(E.valid(p, next), `${tag}: a move broke the chart`);
    const info = E.status(p, next);
    check(
      info.solved === sorted(p, next) &&
        info.astray ===
          [...next.rows].filter((r, i) => p.rowType[r] !== p.segType[i]).length,
      `${tag}: status disagrees with the rules`,
    );
    const back = E.place(p, next, s, st.rows[s], st.off[s]);
    check(!!back && E.same(back, st), `${tag}: a move could not be taken back`);
    st = next;
  }
  return st;
}

const WHOLE = [14, 8, 14, 8, 1, 6, 10, 12, 14, 8, 1, 6, 10, 12];
check(
  E.config(E.LEVELS.length).rooms.join() === WHOLE.join(),
  "the last level is not the whole hostel",
);
E.LEVELS.forEach((lv, i) => {
  const count = {};
  for (const b of lv.rooms) count[b] = (count[b] || 0) + 1;
  check(
    Object.values(count).every((n) => n > 1),
    `level ${i + 1} has a room size with nowhere else to go`,
  );
  check(
    Object.entries(count).every(
      ([b, n]) => n <= WHOLE.filter((x) => x === +b).length,
    ),
    `level ${i + 1} uses rooms the hostel does not have`,
  );
});

console.log(
  "mode level rooms beds bookings pieces apart strays maxsize booked%  par(avg/min/max) proven parked%  live-proven%  gen ms(avg/max) live ms(avg/max)",
);
for (const hard of [0, 1, 2])
  for (let level = 1; level <= E.LEVELS.length; level++) {
    const cfg = E.config(level, hard);
    let parSum = 0,
      parMin = 999,
      parMax = 0,
      ms = 0,
      msMax = 0,
      books = 0,
      pieces = 0,
      booked = 0,
      parked = 0,
      proven = 0,
      apart = 0,
      strays = 0,
      big = 0,
      live = 0,
      liveMax = 0,
      liveOk = 0,
      liveN = 0;
    for (let i = 0; i < BOARDS; i++) {
      const seed = level * 100003 + i * 7919 + hard,
        tag = `${["easy", "medium", "hard"][hard]} L${level} seed ${seed}`;
      const t0 = performance.now();
      const p = E.generate(level, seed, hard);
      const dt = performance.now() - t0;
      ms += dt;
      msMax = Math.max(msMax, dt);
      check(!!p, `${tag}: no board`);
      if (!p) continue;
      const st = E.begin(p),
        plan = { rows: p.solution, off: st.off };
      check(p.D === 28, `${tag}: not four weeks`);
      check(
        E.valid(p, plan) && E.status(p, plan).solved,
        `${tag}: the finished plan is not finished`,
      );
      check(E.valid(p, st), `${tag}: start breaks the chart`);
      const lost = strayed(p, st, cfg.strays, tag);
      check(lost.size === cfg.strays, `${tag}: too few misplaced guests`);
      strays += lost.size;
      check(!E.status(p, st).solved, `${tag}: starts already sorted`);
      const end = E.replay(p, st, p.proof);
      check(
        !!end && E.status(p, end).solved && sorted(p, end) && !sorted(p, st),
        `${tag}: stored solution does not solve it`,
      );
      check(
        p.proof.length === p.par && p.par >= 1,
        `${tag}: par does not match the stored solution`,
      );
      check(p.proven, `${tag}: par is not proven`);
      const first = E.solve(p, st);
      check(
        !!first && first.path.length === p.par && first.floor === p.par,
        `${tag}: solving from the start disagrees with par`,
      );
      check(
        E.generate(level, seed, hard).initial.join() === p.initial.join(),
        `${tag}: same seed gave a different board`,
      );
      check(
        p.groups.every(
          (g) => g.size >= 1 && g.size <= 8 && g.size <= p.segType[g.segs[0]],
        ),
        `${tag}: a group is too big for its room`,
      );
      check(
        new Set(p.groups.map((g) => g.name)).size === p.groups.length &&
          p.groups.every((g) => /^\S+ \S+$/.test(g.name)),
        `${tag}: names are not unique first and last names`,
      );
      if (p.types.length > 1) {
        let parked = null;
        for (let s = 0; s < p.S && !parked; s++)
          for (let r = 0; r < p.R && !parked && !lost.has(p.segGroup[s]); r++)
            if (p.rowType[r] !== p.segType[s]) parked = E.place(p, st, s, r, 0);
        if (parked)
          check(
            E.valid(p, parked) &&
              E.status(p, parked).astray === lost.size + 1 &&
              !E.status(p, parked).solved,
            `${tag}: parking in another size of room is not counted`,
          );
      }
      let cur = st;
      for (let k = 0; k < 4; k++) {
        cur = randomWalk(p, cur, 3, tag);
        const a = performance.now(),
          found = E.solve(p, cur),
          b = performance.now() - a;
        live += b;
        liveMax = Math.max(liveMax, b);
        liveN++;
        const done = found && E.replay(p, cur, found.path);
        check(
          !!done && E.status(p, done).solved,
          `${tag}: no route after random moves`,
        );
        if (found)
          check(
            found.floor <= found.path.length &&
              (!found.proven || found.floor === found.path.length),
            `${tag}: lower bound above the route found`,
          );
        if (found && found.proven) liveOk++;
      }
      const info = E.status(p, st);
      apart += info.multi - info.together + info.changes;
      big = Math.max(big, ...p.groups.map((g) => g.size));
      if (p.proven) proven++;
      if (p.proof.some((m) => m.off !== 0)) parked++;
      booked += E.occ(p, st).filter((x) => x >= 0).length / (p.R * p.D);
      parSum += p.par;
      parMin = Math.min(parMin, p.par);
      parMax = Math.max(parMax, p.par);
      books += p.groups.length;
      pieces += p.S;
    }
    console.log(
      ["easy", "med ", "hard"][hard],
      String(level).padStart(5),
      String(cfg.rooms.length).padStart(5),
      String(cfg.rooms.reduce((x, y) => x + y, 0)).padStart(4),
      (books / BOARDS).toFixed(0).padStart(8),
      (pieces / BOARDS).toFixed(0).padStart(6),
      (apart / BOARDS).toFixed(1).padStart(5),
      (strays / BOARDS).toFixed(1).padStart(6),
      String(big).padStart(7),
      ((100 * booked) / BOARDS).toFixed(0).padStart(7),
      `${(parSum / BOARDS).toFixed(1)} / ${parMin} / ${parMax}`.padStart(17),
      `${proven}/${BOARDS}`.padStart(6),
      ((100 * parked) / BOARDS).toFixed(0).padStart(7),
      ((100 * liveOk) / liveN).toFixed(0).padStart(13),
      `${(ms / BOARDS).toFixed(0)} / ${msMax.toFixed(0)}`.padStart(16),
      `${(live / liveN).toFixed(1)} / ${liveMax.toFixed(0)}`.padStart(16),
    );
  }

console.log(
  "\nkind     mode level arrivals pieces  par(avg/min/max) proven  gen ms(avg/max)",
);
for (const kind of [1, 2])
  for (const hard of [0, 1, 2])
    for (let level = 1; level <= E.LEVELS.length; level++) {
      let n = 0,
        guests = 0,
        pieces = 0,
        parSum = 0,
        parMin = 999,
        parMax = 0,
        proven = 0,
        ms = 0,
        msMax = 0;
      for (let i = 0; i < BOARDS; i++) {
        const seed = level * 100003 + i * 7919 + hard,
          tag = `${["", "arrivals", "mixed"][kind]} ${["easy", "medium", "hard"][hard]} L${level} seed ${seed}`;
        const t0 = performance.now();
        const p = E.generate(level, seed, hard, kind);
        const dt = performance.now() - t0;
        ms += dt;
        msMax = Math.max(msMax, dt);
        check(!!p && !!p.arrivals, `${tag}: no board`);
        if (!p || !p.arrivals) continue;
        const st = E.begin(p),
          info = E.status(p, st),
          waiting = new Set(p.arrivals),
          lost = strayed(
            p,
            st,
            kind === 1 ? 0 : Math.ceil(E.config(level, hard).strays / 2),
            tag,
          ),
          count = p.arrivals.reduce((x, g) => x + p.groups[g].size, 0);
        check(E.valid(p, st), `${tag}: start breaks the chart`);
        check(!info.solved, `${tag}: starts already sorted`);
        check(
          info.parked === count + lost.size &&
            p.arrivals.every((g) =>
              p.groups[g].segs.every(
                (x) => st.off[x] || p.rowType[st.rows[x]] !== p.segType[x],
              ),
            ),
          `${tag}: an arrival is not waiting off the chart`,
        );
        const split = p.groups.filter(
          (g) => !waiting.has(g.id) && !lost.has(g.id) && !info.ok[g.id],
        ).length;
        check(
          kind === 1 ? !split : split > 0,
          `${tag}: wrong kind of start for the rest of the chart`,
        );
        const end = E.replay(p, st, p.proof);
        check(
          !!end && E.status(p, end).solved && sorted(p, end),
          `${tag}: stored solution does not solve it`,
        );
        check(
          p.proof.length === p.par && p.par > count,
          `${tag}: the arrivals fit without moving anyone`,
        );
        const first = E.solve(p, st);
        check(
          !!first &&
            first.floor <= p.par &&
            (!p.proven ||
              (first.path.length === p.par && first.floor === p.par)),
          `${tag}: solving from the start disagrees with par`,
        );
        const again = E.generate(level, seed, hard, kind);
        check(
          again.initial.join() === p.initial.join() &&
            again.initialOff.join() === p.initialOff.join(),
          `${tag}: same seed gave a different board`,
        );
        let cur = st;
        for (let k = 0; k < 2; k++) {
          cur = randomWalk(p, cur, 3, tag);
          const found = E.solve(p, cur),
            done = found && E.replay(p, cur, found.path);
          check(
            !!done && E.status(p, done).solved,
            `${tag}: no route after random moves`,
          );
          if (found)
            check(
              found.floor <= found.path.length &&
                (!found.proven || found.floor === found.path.length),
              `${tag}: lower bound above the route found`,
            );
        }
        n++;
        guests += p.arrivals.length;
        pieces += count;
        if (p.proven) proven++;
        parSum += p.par;
        parMin = Math.min(parMin, p.par);
        parMax = Math.max(parMax, p.par);
      }
      console.log(
        ["", "arrivals", "mixed   "][kind],
        ["easy", "med ", "hard"][hard],
        String(level).padStart(5),
        (guests / n).toFixed(1).padStart(8),
        (pieces / n).toFixed(1).padStart(6),
        `${(parSum / n).toFixed(1)} / ${parMin} / ${parMax}`.padStart(17),
        `${proven}/${n}`.padStart(6),
        `${(ms / BOARDS).toFixed(0)} / ${msMax.toFixed(0)}`.padStart(16),
      );
    }

const TINY = Number(process.argv[3] || 90);
const shapes = [
  { rooms: [3, 3, 2, 2], nights: 6 },
  { rooms: [3, 3, 1, 1], nights: 7 },
  { rooms: [4, 4, 2, 2], nights: 5 },
  { rooms: [4, 3, 3], nights: 6 },
  { rooms: [3, 3], nights: 7 },
  { rooms: [5, 5, 1, 1], nights: 5 },
];
let tiny = 0,
  tinyProven = 0,
  deep = 0;
for (let i = 0; i < TINY * 2; i++) {
  const p = E.forge(
    {
      ...shapes[i % shapes.length],
      shuffle: 3 + (i % 5),
      splits: i % 3,
      base: [0.1, 0.2, 0.3][i % 3],
      rise: 0.2,
      salt: i % 3,
      arrive: i < TINY ? 0 : 1 + (i % 2),
      arrivals: 1,
      strays: (i >> 1) % 3,
      depth: 1 + (i % 2),
    },
    1000 + i,
    4,
  );
  if (!p) continue;
  let cur = E.begin(p);
  for (let k = 0; k < 3; k++) {
    const brute = bruteForce(p, cur, 200000, 7),
      found = E.solve(p, cur, 30000);
    if (brute && found) {
      tiny++;
      if (brute.length >= 5) deep++;
      check(
        found.floor <= brute.length,
        `tiny #${i}: lower bound ${found.floor} above the true minimum ${brute.length}`,
      );
      check(
        found.path.length >= brute.length,
        `tiny #${i}: route shorter than brute force`,
      );
      if (found.proven) {
        tinyProven++;
        check(
          found.path.length === brute.length,
          `tiny #${i}: proven par ${found.path.length} is not the true minimum ${brute.length}`,
        );
      }
    }
    cur = randomWalk(p, cur, 1 + (i % 2), `tiny #${i}`, 0.6);
  }
}
console.log(
  `\nbrute force: ${tiny} tiny positions checked, ${tinyProven} with a proven minimum, ${deep} needing 5+ moves; every proven minimum matched: ${!fails.some((f) => f.startsWith("tiny"))}`,
);
const kinds = {};
for (const f of fails)
  kinds[f.split(": ")[1]] = (kinds[f.split(": ")[1]] || 0) + 1;
console.log(
  fails.length
    ? `\n${fails.length} FAILURES\n` +
        JSON.stringify(kinds, null, 1) +
        "\n" +
        fails.slice(0, 8).join("\n")
    : "\nall checks passed",
);
process.exit(fails.length ? 1 : 0);
