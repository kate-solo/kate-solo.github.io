// One machine per project. Each builder fills a group and returns update(seconds); nothing is random, so a frame can be repeated.
import { C, T, arc, ball, box, bubble, check, clamp, cross, cyl, group, lerp, on, mesh, page, plate, pop, put, range, s, size, slab, tube } from './kit.js';

const JADE = 0x12a57c;
const belt = (g, w, y = 0.62, d = 1.15) => {
  put(g, box(w, 0.26, d, C.ink, 0.13), 0, y, 0);
  const n = Math.max(3, Math.round(w / 3));
  range(n).forEach((i) => put(g, box(0.2, y, d * 0.7, C.white, 0.06), ((i + 0.5) / n - 0.5) * w * 0.94, y / 2 - 0.06, 0));
};
// repeatable scatter, so the mess is the same mess every time
const jumble = (i) => Math.sin(i * 12.9898) * 0.5 + Math.sin(i * 4.1414) * 0.5;
const peg = (color) => { const p = group(); put(p, cyl(0.24, 0.5, color, 0.13), 0, 0.25, 0); put(p, ball(0.19, color), 0, 0.64, 0); return p; };
const star = (r, color) => {
  const sh = new T.Shape();
  range(10).forEach((i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.52 : r; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); });
  const geo = new T.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 });
  geo.translate(0, 0, -0.08);
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.35 })); m.castShadow = m.receiveShadow = true;
  return m;
};

export const scenes = {
  // the first screen: jumbled tables go in, SQL tidies them and throws out the junk, Power BI turns them into reports
  hero: { still: 6.3, unit: 72, eye: [0, 4.6, 17.4], span: 15, pan: 7.4, yaw: 0, build(g) {
    belt(g, 32, 0.62, 1.5);
    const A = -3.7, B = 3.3, N = 14, L = 31;
    const machine = (x, color, label, w, fg) => {
      const m = put(g, group(), x, 0.75, 0);
      put(m, box(2.5, 2.1, 2.1, color, 0.32), 0, 1.05, 0);
      for (const k of [-1.24, 1.24]) put(m, box(0.12, 1.55, 1.5, C.ink, 0.05), k, 0.86, 0);
      put(m, plate(label, w, 0.66, C.white, { size: 0.42, d: 0.1, r: 0.16, fg }), 0, 1.12, 1.1);
      return m;
    };
    const sql = machine(A, C.cobalt, 'SQL', 1.35), bi = machine(B, C.butter, 'Power BI', 2.1);
    const hop = put(sql, group(), 0, 2.1, 0); put(hop, cyl(0.42, 0.42, C.coral, 0.7), 0, 0.2, 0); put(hop, cyl(0.58, 0.05, C.ink, 0.58), 0, 0.41, 0);
    const tops = range(4).map((i) => put(bi, box(0.36, 1, 0.5, [C.coral, C.white, C.cobalt, C.white][i], 0.08), -0.69 + i * 0.46, 0, 0));

    const tone = [C.coral, C.white, C.butter, C.cobalt, C.white, C.lilac, C.white, C.coral, C.sky];
    const items = range(N).map((n) => {
      const all = put(g, group());
      const raw = put(all, group()), cells = tone.map((_, i) => {
        const j = n * 9 + i, c = put(raw, box(0.46, 0.32, 0.16, tone[(i * 4 + n) % 9], 0.06), -0.52 + (i % 3) * 0.52 + 0.2 * jumble(j), 0.35 + Math.floor(i / 3) * 0.42 + 0.16 * jumble(j + 40), 0.34 * jumble(j + 80));
        c.rotation.set(0.4 * jumble(j + 11), 0.5 * jumble(j + 23), 0.9 * jumble(j + 37)); return c;
      });
      const tidy = put(all, group());
      range(12).forEach((i) => put(tidy, box(0.48, 0.3, 0.16, i > 8 ? C.ink : [C.white, C.sky, C.lilac][i % 3], 0.06), -0.52 + (i % 3) * 0.52, 0.24 + Math.floor(i / 3) * 0.34, 0));
      const rep = put(all, group()); put(rep, slab(1.8, 1.55, C.white, { d: 0.12, r: 0.14 }), 0, 0.85, 0);
      put(rep, box(0.8, 0.13, 0.05, C.ink, 0.02), -0.33, 1.4, 0.1);
      [0.34, 0.52, 0.46, 0.76].forEach((h, i) => put(rep, box(0.24, h, 0.16, i === 3 ? C.coral : C.cobalt, 0.05), -0.54 + i * 0.36, 0.26 + h / 2, 0.14));
      return { all, raw, cells, tidy, rep };
    });

    const bin = put(g, group(), A - 1.35, 0, 2.1); put(bin, box(1.7, 0.72, 0.9, C.coral, 0.12), 0, 0.36, 0); put(bin, box(1.46, 0.06, 0.66, C.ink, 0.02), 0, 0.71, 0);
    const junk = ['#N/A', 'NULL', '???'].map((w, i) => put(g, plate(w, 0.96, 0.46, [C.white, C.butter, C.white][i], { size: 0.29, d: 0.12, r: 0.12 })));
    // the storm: loose cells circle the portrait, then dive into the hopper
    const words = ['#N/A', '31.12', 'NULL', '12/31', '#REF!', 'n/a', '???'], M = 28;
    const storm = range(M).map((i) => {
      const w = i % 4 === 0 ? words[i / 4] : '', color = [C.white, C.coral, C.cobalt, C.butter, C.white, C.lilac][i % 6];
      return { m: put(g, w ? plate(w, 0.42 + w.length * 0.19, 0.56, i % 8 ? C.butter : C.white, { size: 0.34, d: 0.16, r: 0.14 }) : box(0.7, 0.46, 0.22, color, 0.08)), q: jumble(i + 3), spin: jumble(i + 60) };
    });
    // finished reports leave through the top and sail off to the right
    const sail = range(6).map((i) => {
      const c = put(g, group()); put(c, slab(1.7, 1.3, C.white, { d: 0.12, r: 0.14 })); put(c, box(0.7, 0.12, 0.05, C.ink, 0.02), -0.36, 0.42, 0.1);
      if (i % 3 === 0) [0.3, 0.5, 0.42, 0.68].forEach((h, k) => put(c, box(0.2, h, 0.14, k === 3 ? C.coral : C.cobalt, 0.04), -0.5 + k * 0.33, -0.5 + h / 2, 0.13));
      if (i % 3 === 1) put(c, tube([[-0.6, -0.38, 0.14], [-0.2, -0.1, 0.14], [0.14, -0.22, 0.14], [0.6, 0.24, 0.14]], 0.055, C.coral, 40));
      if (i % 3 === 2) [[0, 2.2, C.cobalt], [2.2, 2.6, C.butter], [4.8, 1.483, C.coral]].forEach(([from, len, color]) => { const w = put(c, mesh(new T.TorusGeometry(0.27, 0.1, 12, 30, len), color), 0.32, -0.12, 0.12); w.rotation.z = from; });
      return c;
    });
    return (t, aim) => {
      const [ax, ay, ar, lane] = aim ?? [-6.6, 6.6, 1.9];
      storm.forEach(({ m, q, spin }, i) => {
        const u = (i / M + t / 24) % 1, k = s(u, 0.62, 0.97) ** 1.6, a = i * 2.4 + t * 0.3 + 2.6 * u, R = ar + 0.36 + 0.28 * q;
        m.position.set(lerp(Math.min(ax + R * Math.cos(a), ax + ar + 0.5), A, k), lerp(ay + R * Math.sin(a), 3.35, k) + 1.1 * arc(k), lerp(-0.4 + 0.7 * q, 0, k));
        if (lane !== undefined) {
          // on a phone the words sit under the portrait, so the cells slip down the right edge instead
          const out = s(u, 0.52, 0.66), down = s(u, 0.62, 0.86), into = s(u, 0.86, 0.97), y = Math.max(ay + R * Math.sin(a), ay - ar * 0.5);
          m.position.set(lerp(lerp(ax + R * Math.cos(a), lane, out), A, into), lerp(lerp(y, ay, out), lerp(ay, 3.8, down), out) - 0.4 * into, 0);
        }
        m.rotation.set(0.5 * Math.sin(t * 0.6 + i), 0.6 * Math.sin(t * 0.5 + i * 1.9), 0.7 * spin + 2.4 * k * k * Math.sign(spin)); size(m, s(u, 0, 0.06) * (lane === undefined ? lerp(1.12, 0.5, k) : lerp(0.8, 0.38, s(u, 0.5, 0.64))) * (1 - s(u, 0.955, 0.985)));
      });
      sail.forEach((c, i) => {
        const u = (i / 6 + t / 30) % 1, k = u ** 0.9;
        c.position.set(lerp(B + 0.3, 14.5, k), 2.6 + 0.7 * s(u, 0, 0.16) + 4.5 * s(u, 0.42, 1) + 0.12 * Math.sin(t * 1.3 + i), lerp(-0.9, 1.6 * jumble(i + 5), k)); c.rotation.set(0.12 * Math.sin(t * 0.7 + i), -0.35 + 0.25 * Math.sin(t * 0.5 + i * 2), 0.16 * Math.sin(t * 0.6 + i * 1.6)); size(c, s(u, 0.01, 0.16) * (1 - s(u, 0.95, 1)));
      });
      items.forEach((it, i) => {
        const u = (i / N + t / 58) % 1, x = -L / 2 + L * u;
        it.all.position.set(x, 0.76, 0); size(it.all, s(u, 0, 0.03) * (1 - s(u, 0.97, 1)));
        it.raw.visible = x < A; it.tidy.visible = x >= A && x < B; it.rep.visible = x >= B;
        it.raw.rotation.z = 0.07 * Math.sin(t * 2.4 + i * 2); it.raw.position.y = 0.05 * Math.abs(Math.sin(t * 3 + i));
        it.rep.rotation.y = 0.16; it.tidy.rotation.y = 0.12;
      });
      const beat = (m, x) => { const near = Math.max(...items.map((it) => 1 - Math.min(1, Math.abs(it.all.position.x - x) / 0.9))); m.scale.set(1 + 0.035 * near, 1 - 0.03 * near + 0.012 * Math.sin(t * 16) * near, 1 + 0.035 * near); };
      beat(sql, A); beat(bi, B);
      tops.forEach((c, i) => { const h = 0.42 + 0.17 * i + 0.16 * Math.sin(t * 1.6 + i * 1.4); c.scale.y = h; c.position.y = 2.06 + h / 2; });
      junk.forEach((j, i) => {
        const u = (t / 5.4 + i / 3) % 1, k = clamp((u - 0.06) / 0.5);
        j.position.set(lerp(A, A - 1.35, k), lerp(3.1, 0.55, k * k) + 1.15 * arc(k) * (1 - k * 0.4), lerp(0, 2.1, k)); j.rotation.set(-0.5 * k, 0, 1.5 * k * (i % 2 ? -1 : 1) * (1 - 0.7 * k));
        size(j, s(u, 0.04, 0.12) * (1 - s(u, 0.52, 0.57)));
      });
      hop.rotation.z = 0.05 * Math.sin(t * 9);
    };
  } },

  // the finance years: the plan in one pan, what really happened in the other
  balance: { still: 8.2, fov: 26, look: [0, 1.98, 0], build(g) {
    put(g, cyl(1.15, 0.26, C.ink, 1), 0, 0.13, 0); put(g, cyl(0.15, 3.1, C.white, 0.11), 0, 1.7, 0); put(g, ball(0.24, C.coral), 0, 3.4, 0);
    const R = 2.05, beam = put(g, group(), 0, 3.22, 0); put(beam, box(R * 2 + 0.3, 0.2, 0.26, C.cobalt, 0.09));
    const pan = (label, color) => {
      const p = put(g, group());
      for (const [x, z] of [[-0.72, 0.3], [0.72, 0.3], [0, -0.72]]) put(p, tube([[0, 0, 0], [x / 2, -0.88, z / 2], [x, -1.76, z]], 0.025, C.ink, 8));
      put(p, cyl(0.72, 0.16, C.white, 0.98), 0, -1.82, 0);
      put(p, plate(label, 1.22, 0.4, color, { size: 0.26, d: 0.07, r: 0.12 }), 0, -2.12, 0.86);
      return p;
    };
    const plan = pan('Plan', C.sky), real = pan('Actual', C.coral);
    const spot = (i) => [[-0.34, -1.55, 0.12], [0.34, -1.55, 0.12], [0, -1.55, -0.42], [0, -1.12, 0]][i];
    range(4).forEach((i) => put(plan, box(0.56, 0.4, 0.5, C.sky, 0.1), ...spot(i)));
    const act = range(4).map((i) => put(real, box(0.56, 0.4, 0.5, C.coral, 0.1), ...spot(i)));
    const extra = put(real, box(0.56, 0.4, 0.5, C.butter, 0.1), 0.05, -0.69, 0), ok = put(g, check(0.34, JADE), 0, 4, 0);
    const D = 11, land = [0.05, 0.14, 0.23, 0.32, 0.42];
    return (t) => {
      const p = (t / D) % 1, end = s(p, 0.94, 1), off = s(p, 0.54, 0.64);
      const w = land.reduce((n, a, i) => n + s(p, a + 0.05, a + 0.1) * (i === 4 ? 1 - off : 1), 0) * (1 - end);
      const swing = land.reduce((n, a) => { const q = p - a - 0.06; return n + (q > 0 ? Math.sin(q * 90) * Math.exp(-q * 34) * 0.05 : 0); }, 0);
      const a = -0.085 * (w - 4) + swing; beam.rotation.z = a;
      plan.position.set(-R * Math.cos(a), 3.22 - R * Math.sin(a), 0); real.position.set(R * Math.cos(a), 3.22 + R * Math.sin(a), 0);
      plan.rotation.z = real.rotation.z = -swing * 0.8;
      act.forEach((b, i) => { const k = s(p, land[i], land[i] + 0.06); b.position.y = spot(i)[1] + 1.5 * (1 - k * k); size(b, s(p, land[i], land[i] + 0.02) * (1 - end)); });
      const k = s(p, land[4], land[4] + 0.06); extra.position.set(0.05 + 1.1 * off, -0.69 + 1.2 * (1 - k * k) + 1.5 * arc(off * 0.6), 0.5 * off); extra.rotation.z = -1.2 * off; size(extra, s(p, land[4], land[4] + 0.02) * (1 - s(p, 0.6, 0.65)));
      size(ok, pop(s(p, 0.68, 0.74)) * (1 - end));
    };
  } },

  // credit-card-fraud-detection: every card passes the scanner, one is caught and dropped in the tray
  fraud: { still: 1.05, yaw: -0.16, look: [0, 1.3, 0], build(g) {
    belt(g, 7.1);
    const gate = put(g, group(), 0, 0.72, 0);
    for (const z of [-0.86, 0.86]) put(gate, box(0.3, 2.1, 0.26, C.white, 0.1), 0, 0.85, z);
    put(gate, box(0.86, 0.5, 2.2, C.ink, 0.16), 0, 2.02, 0);
    const lamp = new T.MeshStandardMaterial({ roughness: 0.3 }); put(gate, ball(0.28, lamp), 0, 2.42, 0);
    const beam = put(gate, new T.Mesh(new T.BoxGeometry(0.05, 1.7, 1.4), new T.MeshBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false })), 0, 0.92, 0);
    const tray = put(g, group(), 1.85, 0, 1.9); put(tray, box(1.9, 0.5, 1.35, C.ink, 0.14), 0, 0.25, 0); put(tray, box(1.6, 0.05, 1.06, C.red, 0.02), 0, 0.5, 0);
    const cards = range(5).map((i) => {
      const color = [C.white, C.cobalt, C.butter, C.cobalt, C.lilac][i], skin = new T.MeshStandardMaterial({ color, roughness: 0.4 }), c = put(g, group());
      put(c, slab(1.24, 0.8, skin, { d: 0.07, r: 0.11 }));
      put(c, box(0.22, 0.17, 0.05, i === 2 ? C.white : C.butter, 0.04), -0.38, 0.06, 0.07);
      const dark = i === 1 || i === 3 ? C.white : C.ink;
      put(c, box(0.62, 0.07, 0.03, dark, 0.01), -0.17, -0.2, 0.07); put(c, ball(0.1, C.coral), 0.36, 0.2, 0.05); put(c, ball(0.1, C.sky), 0.47, 0.2, 0.05);
      const x = put(c, cross(0.5, C.white), 0, 0, 0.16); x.visible = false;
      return { c, skin, x, base: new T.Color(color) };
    });
    const BAD = 3, red = new T.Color(C.red), D = 9.6;
    return (t) => {
      let alarm = 0;
      cards.forEach(({ c, skin, x: mark, base }, i) => {
        const u = (i / 5 + t / D) % 1, x = -3.25 + 6.5 * u;
        c.position.set(x, 1.2, 0); c.rotation.set(0, 0.5, 0);
        if (i === BAD) {
          const seen = s(u, 0.49, 0.53), k = clamp((u - 0.57) / 0.11); alarm = on(u, 0.49, 0.8, 0.03);
          skin.color.lerpColors(base, red, seen); mark.visible = seen > 0.5;
          c.position.set(lerp(Math.min(x, 0.5), 1.85, k), lerp(1.2, 0.66, k) + 1.35 * arc(k), 1.9 * k); c.rotation.set(-1.42 * s(k, 0.2, 1), lerp(0.5, 0, k), 0.1 * Math.sin(k * 6));
        }
        size(c, s(u, 0, 0.05) * (1 - s(u, 0.95, 1)));
      });
      lamp.color.set(alarm > 0.5 ? C.red : C.mint); beam.material.color.set(alarm > 0.5 ? C.red : C.mint); beam.material.opacity = 0.3 + 0.18 * Math.sin(t * 5);
      gate.position.x = 0.03 * Math.sin(t * 40) * on(alarm, 0.05, 0.95, 0.05);
    };
  } },

  // employee attrition: nine people on each side; two walk out of the unhappy team, one out of the happy one (22.84% and 11.33%)
  attrition: { still: 4.3, fov: 25.5, yaw: -0.08, look: [0, 1.25, 0], build(g) {
    const side = (dir, color, happy, leavers) => {
      const X = dir * 1.85, m = put(g, group(), X, 0, 0);
      put(m, box(2.9, 0.34, 2.5, C.white, 0.14), 0, 0.17, 0);
      const face = put(m, group(), 0, 2.5, -1.05); put(m, cyl(0.07, 2.1, C.ink), 0, 1.2, -1.12);
      const head = put(face, cyl(0.68, 0.2, color)); head.rotation.x = Math.PI / 2;
      for (const x of [-0.24, 0.24]) put(face, ball(0.085, C.ink), x, 0.14, 0.11);
      const b = happy ? -1 : 1; put(face, tube([[-0.3, -0.2 - 0.05 * b, 0.12], [0, -0.2 + 0.11 * b, 0.12], [0.3, -0.2 - 0.05 * b, 0.12]], 0.045, C.ink, 20));
      const people = range(9).map((i) => { const gone = leavers.indexOf(i), p = put(m, peg(gone < 0 ? (i % 2 ? C.cobalt : C.butter) : C.coral)); p.userData = { x: -0.9 + (i % 3) * 0.9, z: -0.62 + Math.floor(i / 3) * 0.72, gone }; return p; });
      return { face, people, dir };
    };
    const teams = [side(-1, C.coral, false, [6, 3]), side(1, C.mint, true, [8])];
    return (t) => {
      const p = (t / 10) % 1;
      teams.forEach(({ face, people, dir }, k) => {
        face.rotation.z = 0.09 * Math.sin(t * 1.4 + k); face.position.y = 2.5 + 0.04 * Math.sin(t * 2 + k * 2);
        people.forEach((q, i) => {
          const { x, z, gone } = q.userData; q.position.set(x, 0.34 + 0.04 * Math.abs(Math.sin(t * 2.6 + i * 1.7 + k)), z); q.rotation.z = 0; let v = 1;
          if (gone >= 0) {
            const a = 0.12 + gone * 0.2, w = s(p, a, a + 0.22), back = s(p, 0.93, 0.99);
            const walk = 1.5 * w; q.position.x = x + dir * walk; q.position.z = z + 0.5 * w; q.position.y = 0.34 - 0.34 * s(walk, 0.45, 0.8) + 0.13 * Math.abs(Math.sin(w * 16)) * (w < 1 ? 1 : 0); q.rotation.z = 0.1 * Math.sin(w * 16);
            v = (1 - s(walk, 0.55, 0.95)) * (1 - s(p, 0.86, 0.91)) + back; if (p > 0.91) q.position.set(x, 0.34, z);
          }
          size(q, v);
        });
      });
    };
  } },

  // student habits: the more hours of study a day, the higher the pile and the score (45.6, 65.1, 81.3 and 97.4 points)
  study: { still: 8, yaw: -0.14, look: [0, 1.75, 0], eye: [0, 4.4, 12.6], build(g) {
    put(g, box(7.2, 0.28, 1.9, C.ink, 0.13), 0, 0.14, 0);
    const X = (i) => -2.55 + i * 1.7, N = [5, 7, 8, 10], cover = [C.cobalt, C.coral, C.butter, C.mint, C.lilac];
    const books = N.flatMap((n, i) => range(n).map((k) => {
      const m = put(g, group()), w = 1.26 - 0.1 * ((k * 3 + i) % 3);
      put(m, box(w, 0.19, 0.86, cover[(k * 2 + i) % 5], 0.05)); put(m, box(w - 0.1, 0.11, 0.05, C.white, 0.01), 0.02, 0, 0.42);
      m.rotation.y = 0.16 * Math.sin(k * 2.3 + i); return { m, i, y: 0.38 + k * 0.195, at: 0.05 + (k / 10) * 0.55 };
    }));
    const readers = N.map((n, i) => {
      const r = put(g, group()); put(r, peg([C.sky, C.lilac, C.butter, C.coral][i]));
      const cap = put(r, group(), 0, 0.98, 0); put(cap, box(0.62, 0.06, 0.62, C.ink, 0.02)); put(cap, cyl(0.2, 0.14, C.ink), 0, -0.08, 0); put(cap, box(0.05, 0.24, 0.05, C.butter, 0.02), 0.3, -0.12, 0.3);
      const score = put(r, plate(['45.6', '65.1', '81.3', '97.4'][i], 1.1, 0.5, C.white, { size: 0.34, d: 0.08, r: 0.14 }), 0, 1.5, 0);
      put(g, plate(['under 2 h', '2 to 4 h', '4 to 6 h', '6 h or more'][i], 1.52, 0.42, C.white, { size: 0.25, d: 0.07, r: 0.12 }), X(i), 0.22, 1.08); return { r, n, score };
    });
    return (t) => {
      const p = (t / 12) % 1, out = s(p, 0.92, 0.98), had = [0, 0, 0, 0], hop = [0, 0, 0, 0];
      books.forEach(({ m, i, y, at }) => { const k = clamp((p - at) / 0.05); m.position.set(X(i), lerp(y, 0.2, out), -1.3 * (1 - k) ** 2); size(m, s(k, 0, 0.3)); m.visible = k > 0 && out < 0.97; had[i] += s(k, 0.1, 0.5); hop[i] = Math.max(hop[i], arc(k)); });
      readers.forEach(({ r, n, score }, i) => { const h = lerp(had[i], 0, out); r.position.set(X(i), 0.29 + h * 0.195 + 0.24 * hop[i], 0); r.rotation.z = 0.04 * Math.sin(t * 1.6 + i); size(score, pop(s(p, 0.08 + n * 0.055, 0.14 + n * 0.055) * (1 - out))); });
    };
  } },

  // amazon sales: the price stacks end up far apart, the stars above them stay level (cables 4.15, irons 4.13, phones 4.1, TVs 4.21)
  prices: { still: 8.6, yaw: -0.14, look: [0, 1.85, 0], eye: [0, 4.5, 12.3], build(g) {
    const X = (i) => -2.55 + i * 1.7, N = [1, 1, 8, 13], rate = [4.15, 4.13, 4.1, 4.21]; put(g, box(7.1, 0.28, 1.7, C.ink, 0.13), 0, 0.14, 0);
    for (const x of [-3.36, 3.36]) put(g, cyl(0.08, 3.9, C.white), x, 2.1, -0.1); put(g, box(6.9, 0.14, 0.14, C.white, 0.05), 0, 3.98, -0.1);
    const coins = N.flatMap((n, i) => range(n).map((k) => ({ m: put(g, cyl(0.54, 0.15, k % 2 ? C.white : JADE), X(i), 0, 0), y: 0.36 + k * 0.155, at: 0.03 + (k / 13) * 0.5 + i * 0.012 })));
    const stars = N.map((_, i) => { put(g, plate(['Cables', 'Irons', 'Phones', 'TVs'][i], 1.24, 0.42, C.white, { size: 0.28, d: 0.07, r: 0.12 }), X(i), 0.22, 1); const st = put(g, group()); put(st, star(0.46, C.butter)); put(st, cyl(0.02, 0.62, C.ink), 0, 0.66, -0.05); return st; });
    return (t) => {
      const p = (t / 13) % 1, out = s(p, 0.93, 0.99);
      coins.forEach(({ m, y, at }) => { const k = clamp((p - at) / 0.06); m.position.y = lerp(lerp(y + 0.35, y, k * k), 0.2, out); size(m, s(k, 0, 0.4)); m.visible = k > 0 && out < 0.97; });
      stars.forEach((st, i) => { st.position.set(X(i), 3.05 + (rate[i] - 4.15), 0); st.rotation.y = 0.4 * Math.sin(t * 1.1 + i * 1.3); });
    };
  } },

  // used car prices: a car drives in with a question mark and comes out with a price tag
  cars: { still: 3.3, fov: 25, yaw: -0.22, look: [0, 1.35, 0], build(g) {
    put(g, box(7.3, 0.3, 1.9, C.ink, 0.14), 0, 0.15, 0); range(7).forEach((i) => put(g, box(0.5, 0.03, 0.1, C.white, 0.01), -3 + i, 0.31, 0.78));
    const gate = put(g, group(), 0, 0.3, 0);
    for (const z of [-1.05, 1.05]) for (const x of [-0.62, 0.62]) put(gate, box(0.24, 2.2, 0.24, C.white, 0.09), x, 1.1, z); put(gate, box(1.7, 0.66, 2.5, C.cobalt, 0.22), 0, 2.4, 0);
    const dial = put(gate, group(), 0, 2.42, 1.3); const f = put(dial, cyl(0.46, 0.12, C.white)); f.rotation.x = Math.PI / 2; const hand = put(dial, group(), 0, -0.1, 0.1); put(hand, box(0.07, 0.38, 0.05, C.coral, 0.02), 0, 0.17, 0); put(dial, ball(0.07, C.ink), 0, -0.1, 0.12);
    const cars = [[C.coral, 1, '€'], [C.lilac, 1.14, '€€€'], [C.sky, 0.92, '€€']].map(([color, k, tag]) => {
      const c = put(g, group()), w = 1.62 * k; put(c, box(w, 0.46, 0.96, color, 0.17), 0, 0.42, 0); put(c, box(w * 0.58, 0.44, 0.82, C.white, 0.16), -0.06 * w, 0.78, 0); put(c, box(w * 0.5, 0.26, 0.84, C.ink, 0.07), -0.06 * w, 0.78, 0); put(c, box(0.07, 0.3, 0.85, C.white, 0.02), -0.06 * w, 0.78, 0);
      for (const z of [-0.3, 0.3]) put(c, ball(0.085, C.butter), w / 2 - 0.02, 0.45, z);
      const wheels = [-1, 1].flatMap((x) => [-1, 1].map((z) => { const h = put(c, group(), x * w * 0.3, 0.22, z * 0.46), r = put(h, cyl(0.22, 0.16, C.ink)); r.rotation.x = Math.PI / 2; for (const a of [0, Math.PI / 2]) { const b = put(h, box(0.26, 0.06, 0.18, C.white, 0.02)); b.rotation.z = a; } return h; }));
      return { c, wheels, ask: put(g, bubble('?', 0.78, 0.66, C.white, { size: 0.44 })), tag: put(g, plate(tag, 0.5 + tag.length * 0.3, 0.6, C.butter, { size: 0.42, d: 0.12, r: 0.14 })), len: w };
    });
    return (t) => {
      let busy = 0;
      cars.forEach(({ c, wheels, ask, tag }, i) => {
        const u = (i / 3 + t / 11) % 1, x = -2.95 + 5.9 * u, z = s(u, 0, 0.06) * (1 - s(u, 0.94, 1)), hop = 0.02 * Math.sin(t * 14 + i);
        c.position.set(x, 0.3 + hop, 0); size(c, z); wheels.forEach((w) => (w.rotation.z = -x / 0.22));
        ask.position.set(x, 2.02 + 0.05 * Math.sin(t * 3 + i), 0); size(ask, z * (1 - s(x, -1.35, -0.95)));
        tag.position.set(x, 1.95 + 0.05 * Math.sin(t * 3 + i), 0); tag.rotation.z = 0.08 * Math.sin(t * 2.4 + i); size(tag, z * pop(s(x, 1.1, 1.75)));
        busy = Math.max(busy, 1 - Math.min(1, Math.abs(x) / 1.2));
      });
      hand.rotation.z = lerp(1.1, -1.1, busy) + 0.12 * Math.sin(t * 18) * busy; gate.scale.y = 1 + 0.015 * Math.sin(t * 20) * busy;
    };
  } },

  // video game sales: 41 discs dealt out as the regions really split (49, 27, 14 and 9 percent)
  games: { still: 7.2, yaw: -0.14, look: [0, 1.72, 0], eye: [0, 4.5, 12.3], build(g) {
    const X = (i) => -2.6 + i * 1.72, N = [20, 11, 6, 4], tone = [C.cobalt, C.butter, C.mint, C.lilac]; put(g, box(7.2, 0.28, 1.8, C.white, 0.13), 0, 0.14, 0);
    ['N. America', 'Europe', 'Japan', 'Other'].forEach((w, i) => put(g, plate(w, i ? 1.2 : 1.5, 0.42, C.white, { size: 0.26, d: 0.07, r: 0.12 }), X(i), 0.22, 1.04));
    const discs = N.flatMap((n, i) => range(n).map((k) => { const d = put(g, group()); put(d, cyl(0.62, 0.12, k % 5 === 4 ? C.white : tone[i])); return { d, x: X(i), y: 0.36 + k * 0.15, at: (k / 20) * 0.45 + i * 0.012 }; }));
    const caps = N.map((n, i) => { const c = put(g, cyl(0.2, 0.05, C.ink), X(i), 0.36 + n * 0.15 - 0.045, 0); return c; });
    const pad = put(g, group(), 1.75, 2.75, 1.05); put(pad, box(2.1, 0.86, 0.4, C.ink, 0.2)); for (const k of [-1, 1]) { const h = put(pad, box(0.62, 1.05, 0.42, C.ink, 0.2), k * 0.86, -0.24, 0); h.rotation.z = k * 0.3; }
    put(pad, box(0.44, 0.14, 0.1, C.white, 0.04), -0.62, 0.06, 0.22); put(pad, box(0.14, 0.44, 0.1, C.white, 0.04), -0.62, 0.06, 0.22);
    const keys = [[0, 0.17, C.coral], [0.17, 0, C.butter], [0, -0.17, C.mint], [-0.17, 0, C.sky]].map(([x, y, c]) => put(pad, ball(0.095, c), 0.62 + x, 0.06 + y, 0.22));
    const stick = put(pad, group(), 0, -0.18, 0.2); put(stick, ball(0.17, C.white));
    return (t) => {
      const p = (t / 11) % 1, out = s(p, 0.93, 0.99);
      discs.forEach(({ d, x, y, at }) => { const k = clamp((p - at - 0.02) / 0.09); d.position.set(x, lerp(lerp(4.1, y, k * k), 0.2, out), 0); d.visible = k > 0 && out < 0.97; });
      caps.forEach((c, i) => size(c, s(p, (N[i] / 20) * 0.45 + 0.12, (N[i] / 20) * 0.45 + 0.15) * (1 - s(p, 0.91, 0.935))));
      pad.rotation.set(0.1 * Math.sin(t * 1.3), 0.22 * Math.sin(t * 0.9), 0.12 * Math.sin(t * 1.7)); pad.position.y = 2.75 + 0.07 * Math.sin(t * 2);
      keys.forEach((b, i) => (b.position.z = 0.22 - 0.06 * on((t * 0.9 + i / 4) % 1, 0, 0.22, 0.05))); stick.position.x = 0.07 * Math.sin(t * 2.6); stick.position.y = -0.18 + 0.07 * Math.cos(t * 2.1);
    };
  } },

  // budget vs actual: three years, three darts, all of them off to the same side
  darts: { still: 7.6, yaw: -0.3, look: [0, 1.75, 0], build(g) {
    for (const x of [-1.1, 1.1]) { const leg = put(g, box(0.2, 3.3, 0.2, C.white, 0.07), x, 1.55, -0.5); leg.rotation.x = -0.12; }
    const face = put(g, group(), 0, 1.95, 0); [[1.62, C.ink], [1.46, C.white], [1.1, C.cobalt], [0.74, C.white], [0.38, C.coral]].forEach(([r, c], i) => { const d = put(face, cyl(r, 0.16, c), 0, 0, i * 0.035); d.rotation.x = Math.PI / 2; });
    const aim = [[0.98, 0.42], [1.16, 0.02], [0.92, -0.4]];
    const darts = aim.map((_, i) => {
      const d = put(g, group()), rod = put(d, cyl(0.045, 0.9, C.ink), 0, 0, 0.45); rod.rotation.x = Math.PI / 2;
      const grip = put(d, cyl(0.1, 0.42, C.butter), 0, 0, 0.5); grip.rotation.x = Math.PI / 2;
      put(d, plate(String(2023 + i), 0.86, 0.4, C.butter, { size: 0.27, d: 0.07, r: 0.1 }), 0, 0, 0.98); return d;
    });
    return (t) => {
      const p = (t / 9) % 1, end = s(p, 0.93, 0.98); let hit = 0;
      darts.forEach((d, i) => {
        const a = 0.08 + i * 0.2, k = clamp((p - a) / 0.07), q = p - a - 0.07, wob = q > 0 ? Math.sin(q * 160) * Math.exp(-q * 45) : 0; hit += wob;
        d.position.set(lerp(-1.9, aim[i][0], k), 1.95 + aim[i][1] + 0.7 * arc(k), lerp(3, 0.2, k)); d.rotation.set(0.12 * wob, lerp(-0.6, 0, k), 0); size(d, s(k, 0, 0.12) * (1 - end));
      });
      face.rotation.y = 0.05 * hit;
    };
  } },

  // loan vintages: the same clock runs for three lending years; written-off money piles up 4 : 2 : 10 (0.27, 0.13 and 0.68 percent)
  vintage: { still: 7.4, yaw: -0.16, look: [0, 1.6, 0], build(g) {
    put(g, box(6.6, 0.28, 1.8, C.ink, 0.13), 0, 0.14, 0);
    const X = [-2.1, 0, 2.1], N = [4, 2, 10];
    ['2011', '2020', '2023'].forEach((w, i) => put(g, plate(w, 1.2, 0.46, C.white, { size: 0.3, d: 0.07, r: 0.12 }), X[i], 0.24, 1.02));
    const coins = N.flatMap((n, i) => range(n).map((k) => ({ m: put(g, cyl(0.6, 0.17, k % 2 ? C.white : C.red), X[i], 0, 0), y: 0.37 + k * 0.178, at: 0.1 + ((k + 0.6) / n) * 0.52 })));
    const board = put(g, group(), -1.05, 3.05, -0.5); put(board, slab(2.9, 0.86, C.cobalt, { d: 0.2, r: 0.2 }));
    const months = [12, 24, 36].map((m) => put(board, plate(m + ' months', 2.5, 0.56, C.white, { size: 0.36, d: 0.06, r: 0.12 }), 0, 0, 0.14));
    for (const x of [-1, 1]) put(g, cyl(0.06, 2.6, C.white), -1.05 + x, 1.5, -0.6);
    return (t) => {
      const p = (t / 11) % 1, out = s(p, 0.93, 0.98);
      coins.forEach(({ m, y, at }) => { const k = clamp((p - at) / 0.05); m.position.y = lerp(y + 0.7 * (1 - k * k), 0.2, out); m.visible = k > 0 && out < 0.97; });
      months.forEach((m, i) => { m.visible = i === Math.min(2, Math.floor(clamp((p - 0.1) / 0.52) * 2.999)); }); board.rotation.z = 0.02 * Math.sin(t * 1.4);
    };
  } },

  // purchase to pay: order, goods and invoice have to fit together before the money goes out
  match: { still: 3.5, yaw: -0.18, look: [0, 1.5, 0], build(g) {
    put(g, box(6.8, 0.28, 2, C.white, 0.13), 0, 0.14, 0);
    const parts = [['Order', C.sky, -1.5], ['Goods', C.butter, 0], ['Invoice', C.coral, 1.5]].map(([w, color, x]) => {
      const b = put(g, group()); put(b, box(1.46, 1.3, 1, color, 0.14), 0, 0.65, 0); put(b, plate(w, 1.2, 0.46, C.white, { size: 0.29, d: 0.06, r: 0.1 }), 0, 0.68, 0.54);
      if (x < 1) put(b, ball(0.24, color), 0.72, 0.65, 0); return { b, x };
    });
    const lamp = new T.MeshStandardMaterial({ roughness: 0.3 }), post = put(g, group(), 2.75, 0.28, -0.6); put(post, cyl(0.07, 2.5, C.ink), 0, 1.25, 0); put(post, ball(0.3, lamp), 0, 2.6, 0);
    const ok = put(g, check(0.44, JADE), 0, 2.75, 0), no = put(g, cross(0.6, C.red), 0, 2.75, 0);
    return (t) => {
      const n = Math.floor(t / 5) % 3, p = (t / 5) % 1, bad = n === 2, end = s(p, 0.88, 0.97), done = s(p, 0.46, 0.53) * (1 - end);
      parts.forEach(({ b, x }, i) => { const k = s(p, 0.05 + i * 0.12, 0.2 + i * 0.12); b.position.set(x + (x + (i === 1 ? 0 : Math.sign(x))) * 0.5 * (1 - k), 0.28 + 1.5 * (1 - k), 0); b.rotation.z = bad && i === 1 ? 0 : 0.05 * Math.sin(t * 30) * on(p, 0.44, 0.5, 0.02); size(b, (bad && i === 1 ? 0 : 1) * s(p, 0.03 + i * 0.12, 0.1 + i * 0.12) * (1 - end)); });
      size(ok, bad ? 0 : pop(done)); size(no, bad ? pop(done) : 0); lamp.color.set(done > 0.5 ? (bad ? C.red : C.mint) : C.white);
    };
  } },

  // insurance churn: of thirteen people walking out, three cost more than they paid (23 percent)
  leavers: { still: 2.2, yaw: -0.2, look: [0, 1.4, 0], build(g) {
    put(g, box(7.2, 0.24, 1.7, C.white, 0.11), 0, 0.12, 0);
    const door = put(g, group(), -1.5, 0.24, 0); for (const z of [-0.74, 0.74]) put(door, box(0.34, 2.3, 0.26, C.cobalt, 0.1), 0, 1.15, z); put(door, box(0.42, 0.42, 1.9, C.cobalt, 0.14), 0, 2.42, 0);
    const leaf = put(door, group(), 0.1, 0, -0.62); put(leaf, box(0.1, 2, 1.16, C.butter, 0.05), 0, 1.05, 0.58); put(leaf, ball(0.09, C.ink), 0.1, 1, 1); leaf.rotation.y = 1.25;
    const people = range(13).map((i) => {
      const bad = i % 5 === 2, p = put(g, group()), who = put(p, peg(bad ? C.coral : [C.sky, C.lilac, C.mint][i % 3])); who.scale.setScalar(1.35);
      const coin = put(p, group(), 0, 1.72, 0), d = put(coin, cyl(0.34, 0.12, bad ? C.red : C.butter)); d.rotation.x = Math.PI / 2;
      put(coin, box(0.34, 0.09, 0.06, bad ? C.white : C.ink, 0.02), 0, 0, 0.08); if (!bad) put(coin, box(0.09, 0.34, 0.06, C.ink, 0.02), 0, 0, 0.08); return { p, coin };
    });
    return (t) => people.forEach(({ p, coin }, i) => {
      const u = (i / 13 + t / 34) % 1, x = -3.3 + 12.4 * u; p.position.set(x, 0.24 + 0.07 * Math.abs(Math.sin(t * 5 + i)), 0); p.rotation.z = 0.06 * Math.sin(t * 5 + i); p.rotation.y = 0.2;
      size(p, s(x, -3.3, -2.9) * (1 - s(x, 2.9, 3.4))); size(coin, pop(s(x, -1.2, -0.7)));
    });
  } },

  // A/B test audit: the fork should deal the visitors out evenly, and does not
  split: { still: 8.4, yaw: -0.1, look: [0, 1.75, 0], eye: [0, 4.3, 12.2], build(g) {
    const N = [7, 4], X = [-1.55, 1.55], order = [0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0];
    put(g, box(6, 0.26, 1.7, C.ink, 0.12), 0, 0.13, 0);
    X.forEach((x, i) => { put(g, mesh(new T.CylinderGeometry(0.62, 0.62, 2.5, 40, 1, true), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.26, roughness: 0.08, side: T.DoubleSide, depthWrite: false })), x, 1.5, 0).castShadow = false; put(g, plate(i ? 'B' : 'A', 0.7, 0.52, C.white, { size: 0.36, d: 0.07, r: 0.12 }), x, 0.3, 1); });
    put(g, cyl(0.24, 0.55, C.cobalt, 0.62), 0, 3.75, 0); const arm = put(g, group(), 0, 3.05, 0); put(arm, box(1.5, 0.14, 0.7, C.coral, 0.06)); put(g, ball(0.13, C.ink), 0, 3.05, 0.4);
    const seen = [0, 0], balls = order.map((side, i) => ({ m: put(g, ball(0.3, side ? C.butter : C.sky)), side, k: seen[side]++, at: 0.04 + i * 0.058 }));
    const no = put(g, cross(0.62, C.red), 2.75, 3.1, 0);
    return (t) => {
      const p = (t / 11) % 1, end = s(p, 0.93, 0.98); let lean = 0;
      balls.forEach(({ m, side, k, at }) => {
        const q = clamp((p - at) / 0.075), dir = side ? 1 : -1, a = clamp(q / 0.35), b = clamp((q - 0.35) / 0.25), c = clamp((q - 0.6) / 0.4);
        m.position.set(dir * (0.75 * b + 0.8 * s(c, 0, 0.35)) + dir * 0.14 * (k % 2 ? 1 : -1) * c, q < 0.35 ? lerp(4.2, 3.42, a * a) : q < 0.6 ? lerp(3.42, 3.1, b) : lerp(3.1, 0.56 + k * 0.36, c * c), 0);
        size(m, s(q, 0, 0.1) * (1 - end)); m.visible = q > 0 && end < 0.98; if (q > 0.05 && q < 0.75) lean = dir;
      });
      arm.rotation.z = -0.34 * lean; size(no, pop(s(p, 0.74, 0.8)) * (1 - end));
    };
  } },

  // AML alert tuning: ten alerts on the wall, the dial turns, six of them drop, the real one stays (59 percent fewer)
  alerts: { still: 6.4, yaw: -0.2, look: [0, 1.6, 0], build(g) {
    put(g, box(5, 2.5, 0.3, C.ink, 0.16), -0.7, 1.75, -0.4); for (const x of [-2.7, 1.3]) put(g, box(0.3, 0.6, 1, C.white, 0.08), x, 0.3, -0.4);
    const REAL = 6, KEEP = [1, 4, REAL, 8], lamps = range(10).map((i) => {
      const a = put(g, group()), real = i === REAL; put(a, slab(0.78, 0.86, real ? C.red : C.butter, { d: 0.16, r: 0.18 })); const fg = real ? C.white : C.ink;
      put(a, box(0.13, 0.36, 0.08, fg, 0.04), 0, 0.09, 0.12); put(a, ball(0.085, fg), 0, -0.24, 0.12); return { a, x: -2.55 + (i % 5) * 0.925, y: i < 5 ? 2.28 : 1.22, keep: KEEP.includes(i), real, n: i };
    });
    const dial = put(g, group(), 2.75, 1.5, 0.1); put(g, cyl(0.12, 1.5, C.white), 2.75, 0.7, -0.1); const f = put(dial, cyl(0.78, 0.26, C.cobalt)); f.rotation.x = Math.PI / 2; const hand = put(dial, group(), 0, 0, 0.18); put(hand, box(0.16, 0.62, 0.1, C.white, 0.05), 0, 0.26, 0); put(hand, ball(0.13, C.white));
    return (t) => {
      const p = (t / 10) % 1, back = s(p, 0.9, 0.98); hand.rotation.z = lerp(1.2, -1.2, s(p, 0.16, 0.5) * (1 - back)); let d = 0;
      lamps.forEach(({ a, x, y, keep, real, n }) => {
        const at = 0.2 + d * 0.05, k = keep ? 0 : clamp((p - at) / 0.12); if (!keep) d++;
        a.position.set(x + 0.3 * k * jumble(n), lerp(y, 0.12, k * k), 0.4 * s(k, 0, 0.3) + 1.1 * k); a.rotation.set(-1.45 * s(k, 0.3, 1), 0, 0.8 * k * jumble(n + 5));
        size(a, keep ? (real ? 1 + 0.1 * Math.sin(t * 5) * s(p, 0.5, 0.56) * (1 - back) : 1) : (1 - s(p, at + 0.2, at + 0.26)) + pop(back) * (p > 0.9 ? 1 : 0)); if (!keep && p > 0.9) { a.position.set(x, y, 0); a.rotation.set(0, 0, 0); }
      });
    };
  } },

  // loan process: the stamp takes a moment, the clock in between runs and runs
  waiting: { still: 2.6, yaw: -0.18, look: [0, 1.6, 0], build(g) {
    belt(g, 7); const clock = put(g, group(), -0.2, 2.75, -0.7); const rim = put(clock, cyl(1.02, 0.24, C.coral)); rim.rotation.x = Math.PI / 2; const dial = put(clock, cyl(0.86, 0.1, C.white), 0, 0, 0.1); dial.rotation.x = Math.PI / 2; put(g, cyl(0.09, 2, C.white), -0.2, 1, -0.75);
    range(12).forEach((i) => { const a = (i * Math.PI) / 6; put(clock, ball(i % 3 ? 0.035 : 0.06, C.ink), 0.7 * Math.sin(a), 0.7 * Math.cos(a), 0.17); });
    const hands = [[0.42, 0.1], [0.62, 0.06]].map(([l, w]) => { const h = put(clock, group(), 0, 0, 0.2); put(h, box(w, l, 0.05, C.ink, 0.02), 0, l / 2, 0); return h; }); put(clock, ball(0.08, C.ink), 0, 0, 0.22);
    const stamp = put(g, group(), 2.1, 0, 0); put(stamp, box(0.9, 0.24, 0.8, C.cobalt, 0.08), 0, 0.12, 0); put(stamp, cyl(0.13, 0.6, C.cobalt), 0, 0.5, 0); put(stamp, ball(0.25, C.butter), 0, 0.9, 0);
    const files = range(3).map((i) => { const f = put(g, group()); put(f, box(1.2, 0.16, 0.92, [C.butter, C.sky, C.lilac][i], 0.06)); const q = put(f, page(0.8, 1, { lines: 5 }), 0, 0.12, 0); q.rotation.set(-Math.PI / 2, 0, Math.PI / 2); const ok = put(f, check(0.24, JADE), 0, 0.24, 0); ok.rotation.x = -Math.PI / 3; return { f, ok }; });
    return (t) => {
      const D = 6, n = Math.floor(t / D), p = (t / D) % 1, go = s(p, 0.8, 0.97), hit = arc(clamp((p - 0.68) / 0.1)), spin = n * 14 + 14 * s(p, 0.02, 0.66);
      files.forEach(({ f, ok }, i) => { const slot = (((i - n) % 3) + 3) % 3, x = 2.1 - slot * 2.3 + 2.3 * go; f.position.set(x, 0.84, 0); size(f, slot === 0 ? 1 - s(go, 0.35, 0.62) : slot === 2 ? s(p, 0, 0.1) : 1); size(ok, slot === 0 ? pop(s(p, 0.73, 0.77)) : 0); });
      stamp.position.y = lerp(2.1, 0.96, hit); hands[1].rotation.z = -spin * 2; hands[0].rotation.z = -spin / 6; clock.rotation.z = 0.03 * Math.sin(t * 26) * on(p, 0.04, 0.64, 0.06);
    };
  } },

  // EU bank health: 49 combinations of country and loan type; three of them rise under the lens
  banks: { still: 6.2, yaw: -0.42, eye: [0, 7.4, 12.2], look: [0, 0.6, 0], build(g) {
    put(g, box(5, 0.3, 5, C.ink, 0.16), 0, 0.15, 0); const BAD = [16, 25, 38];
    const cols = range(49).map((i) => { const bad = BAD.indexOf(i), m = put(g, box(0.52, 1, 0.52, bad < 0 ? (i % 3 ? C.white : C.sky) : C.coral, 0.1), -1.98 + (i % 7) * 0.66, 0, -1.98 + Math.floor(i / 7) * 0.66); return { m, bad, h: 0.5 + 0.22 * jumble(i) }; });
    const lens = put(g, group()); const hoop = put(lens, mesh(new T.TorusGeometry(0.62, 0.1, 14, 48), C.butter)); hoop.rotation.x = Math.PI / 2; const grip = put(lens, cyl(0.1, 1.1, C.butter), 0.85, 0, 0.85); grip.rotation.set(Math.PI / 2, 0, -Math.PI / 4);
    return (t) => {
      const p = (t / 10) % 1, end = s(p, 0.9, 0.98), at = [0.14, 0.38, 0.62];
      cols.forEach(({ m, bad, h }, i) => { const k = bad < 0 ? 0 : pop(s(p, at[bad] + 0.06, at[bad] + 0.13)) * (1 - end), y = h - (bad < 0 ? 0.16 * s(p, 0.05, 0.6) * (1 - end) : 0) + 1.35 * k; m.scale.y = y; m.position.y = 0.3 + y / 2; m.visible = i >= 0; });
      const stops = [[-2.6, 2.6], ...BAD.map((i) => [-1.98 + (i % 7) * 0.66, -1.98 + Math.floor(i / 7) * 0.66]), [-2.6, 2.6]], ks = [s(p, 0.02, at[0]), s(p, 0.26, at[1]), s(p, 0.5, at[2]), s(p, 0.78, 0.92)];
      let [x, z] = stops[0]; ks.forEach((k, i) => { x = lerp(x, stops[i + 1][0], k); z = lerp(z, stops[i + 1][1], k); });
      lens.position.set(x, 2.45 + 0.06 * Math.sin(t * 2), z);
    };
  } },

  // wind and solar: the glass bar is the forecast, the solid one is what came; the miss is larger at noon but costs more in the evening
  wind: { still: 8.8, yaw: -0.14, look: [0, 1.75, 0], eye: [0, 4.4, 12.2], build(g) {
    put(g, box(7, 0.28, 2.6, JADE, 0.13), 0, 0.14, 0);
    const mills = [[-2.5, 2.8, -0.6, 1], [-0.95, 2.3, -0.8, 0.8]].map(([x, h, z, k]) => { put(g, cyl(0.13 * k, h, C.white, 0.07), x, 0.28 + h / 2, z); const r = put(g, group(), x, 0.28 + h, z + 0.2); put(r, ball(0.15 * k, C.coral)); range(3).forEach((i) => { const b = put(r, group()); put(b, box(0.17 * k, 1.15 * k, 0.06, C.white, 0.03), 0, 0.62 * k, 0); b.rotation.z = (i * 2 * Math.PI) / 3; }); return r; });
    const sun = put(g, ball(0.42, C.butter, { emissive: 0xffc21f, emissiveIntensity: 0.35 })), ghost = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, roughness: 0.08, depthWrite: false });
    const bars = [['Noon', 1.25, 1.75, 0.95], ['Evening', 2.75, 1.3, 0.55]].map(([w, x, plan, real]) => { put(g, plate(w, 1.24, 0.42, C.white, { size: 0.26, d: 0.07, r: 0.1 }), x, 0.32, 1.36); const f = put(g, box(0.96, plan, 0.8, ghost, 0.1), x, 0.28 + plan / 2, 0.35); f.castShadow = false; return { m: put(g, box(0.72, 1, 0.58, C.cobalt, 0.1), x, 0, 0.35), x, plan, real: plan - real * 0.62 }; });
    const coins = [2, 5].flatMap((n, i) => range(n).map((k) => ({ m: put(g, cyl(0.34, 0.12, k % 2 ? C.white : C.butter)), x: bars[i].x, y: 0.28 + bars[i].plan + 0.1 + k * 0.13, at: (i ? 0.6 : 0.3) + k * 0.03 })));
    return (t) => {
      const p = (t / 11) % 1, end = s(p, 0.92, 0.98), day = Math.PI * (0.04 + 1.0 * p); mills.forEach((m, i) => (m.rotation.z = -t * (1.5 + i * 0.5)));
      sun.position.set(-3 * Math.cos(day) * 1.05, 2.1 + 1.6 * Math.sin(day), -2); size(sun, s(Math.sin(day), 0.02, 0.25));
      bars.forEach(({ m, real }, i) => { const a = i ? 0.44 : 0.12, h = Math.max(0.02, real * s(p, a, a + 0.14) * (1 - end)); m.scale.y = h; m.position.y = 0.28 + h / 2; });
      coins.forEach(({ m, x, y, at }) => { const k = clamp((p - at) / 0.05); m.position.set(x, y + 0.8 * (1 - k * k), 0.35); size(m, s(k, 0, 0.3) * (1 - end)); });
    };
  } },

  // bank reconciliation: ten bank lines meet their ledger entries; nine pairs lock, the tenth is left for a person
  recon: { still: 7.6, yaw: -0.16, look: [0, 1.6, 0], build(g) {
    put(g, box(7, 0.26, 2.2, C.white, 0.12), 0, 0.13, 0);
    [['Bank', C.cobalt, -2.75], ['Ledger', C.coral, 2.75]].forEach(([w, color, x]) => { put(g, box(1.1, 2.3, 1.3, color, 0.18), x, 1.4, -0.1); put(g, plate(w, 1.06, 0.44, C.white, { size: w.length > 4 ? 0.26 : 0.3, d: 0.07, r: 0.1 }), x, 1.75, 0.62); });
    const tone = [C.butter, C.mint, C.lilac, C.sky], pairs = range(10).map((i) => {
      const a = put(g, box(0.62, 0.3, 0.7, tone[i % 4], 0.08)), b = put(g, box(0.62, 0.3, 0.7, i === 9 ? C.white : tone[i % 4], 0.08));
      const knob = put(a, cyl(0.1, 0.16, tone[i % 4]), 0.36, 0, 0); knob.rotation.z = Math.PI / 2; return { a, b, x: i === 9 ? 0 : -0.78 + (i % 2) * 1.56, y: 0.43 + Math.floor(i / 2) * 0.36, at: 0.05 + i * 0.055, odd: i === 9 };
    });
    const ask = put(g, bubble('?', 0.8, 0.68, C.butter, { size: 0.46 }), 0, 3.3, 0.2);
    return (t) => {
      const p = (t / 11) % 1, end = s(p, 0.92, 0.98);
      pairs.forEach(({ a, b, x, y, at, odd }) => {
        const k = s(p, at, at + 0.1), hop = 0.9 * arc(k), gap = odd ? 0.5 : 0.31;
        if (odd) { a.position.set(lerp(-2.3, x - gap, k), lerp(1.4, 2.42, k) + hop * 0.4, 0.15 + 0.4 * arc(k)); b.position.set(lerp(2.3, x + gap, k), lerp(1.4, 2.42, k) + hop * 0.4, 0.15 + 0.4 * arc(k)); a.rotation.z = 0.12 * k * Math.sin(t * 6); b.rotation.z = -a.rotation.z; } else { a.position.set(lerp(-2.3, x - gap, k), lerp(1.4, y, k) + hop, 0.15 + 0.5 * arc(k)); b.position.set(lerp(2.3, x + gap, k), lerp(1.4, y, k) + hop, 0.15 + 0.5 * arc(k)); }
        for (const m of [a, b]) size(m, s(k, 0, 0.12) * (1 - end));
      });
      size(ask, pop(s(p, 0.7, 0.76)) * (1 - end)); ask.rotation.z = 0.08 * Math.sin(t * 3);
    };
  } },

  // supplier payments: one payer in three reports, 49 days, then suddenly 29, then 50 again (one block is five days)
  payer: { still: 7.8, yaw: -0.16, look: [0, 1.7, 0], build(g) {
    put(g, box(6.6, 0.28, 1.8, C.ink, 0.13), 0, 0.14, 0); const X = [-2, 0, 2], N = [49, 29, 50];
    ['Before', 'Suddenly', 'Next'].forEach((w, i) => put(g, plate(w, i === 1 ? 1.5 : 1.24, 0.44, C.white, { size: 0.27, d: 0.07, r: 0.12 }), X[i], 0.24, 1.02));
    const days = N.flatMap((n, i) => range(Math.round(n / 5)).map((k) => ({ m: put(g, box(1.1, 0.22, 0.9, i === 1 ? (k % 2 ? C.white : C.mint) : k % 2 ? C.white : C.coral, 0.07), X[i], 0, 0), y: 0.4 + k * 0.235, at: 0.05 + i * 0.24 + k * 0.014 })));
    const flags = N.map((n, i) => put(g, plate(n + ' days', 1.3, 0.5, C.butter, { size: 0.3, d: 0.1, r: 0.14 }), X[i], 0.4 + Math.round(n / 5) * 0.235 + 0.3, 0));
    return (t) => {
      const p = (t / 11) % 1, end = s(p, 0.92, 0.98);
      days.forEach(({ m, y, at }) => { const k = clamp((p - at) / 0.05); m.position.y = lerp(y + 0.9 * (1 - k * k), 0.2, end); size(m, s(k, 0, 0.3)); m.visible = k > 0 && end < 0.97; });
      flags.forEach((f, i) => { size(f, pop(s(p, 0.2 + i * 0.24, 0.25 + i * 0.24)) * (1 - end)); f.rotation.z = 0.05 * Math.sin(t * 2.2 + i); });
    };
  } },

  // late loans: ten coins on each 30-day pile; seven payroll coins but only four car coins slide on to 60 days
  aging: { still: 8.4, yaw: -0.16, look: [0, 1.5, 0], build(g) {
    put(g, box(6.7, 0.28, 2.1, C.ink, 0.13), 0, 0.14, 0);
    const sides = [['Payroll loan', -1.75, 7, '72%'], ['Car loan', 1.75, 4, '42%']], calm = new T.Color(C.white), bad = new T.Color(C.red), good = new T.Color(C.mint);
    const rows = sides.map(([name, x, n, share], i) => {
      put(g, plate(name, i ? 1.5 : 2, 0.46, C.butter, { size: 0.29, d: 0.08, r: 0.12 }), x, 0.26, 1.62);
      [-0.72, 0.72].forEach((d, k) => put(g, plate(k ? '60 days' : '30 days', 1.16, 0.4, C.white, { size: 0.25, d: 0.06, r: 0.1 }), x + d, 0.52, 0.84));
      const coins = range(10).map((k) => { const m = put(g, cyl(0.54, 0.17, new T.MeshStandardMaterial({ roughness: 0.42 })), x - 0.72, 0, 0), go = 9 - k; return { m, home: 0.37 + k * 0.178, moves: go < n, to: 0.37 + go * 0.178, at: 0.16 + go * 0.055 }; });
      return { x, coins, flag: put(g, plate(share, 1.06, 0.56, C.white, { size: 0.36, d: 0.12, r: 0.16 }), x + 0.72, 0.37 + n * 0.178 + 0.36, 0) };
    });
    return (t) => {
      const p = (t / 11) % 1, start = s(p, 0.02, 0.1), end = s(p, 0.93, 0.98);
      rows.forEach(({ x, coins, flag }, i) => {
        coins.forEach(({ m, home, moves, to, at }) => {
          const k = moves ? s(p, at, at + 0.07) : 0;
          m.position.set(x - 0.72 + 1.44 * k, lerp(lerp(home, to, k) + 0.7 * arc(k), 0.2, end), 0); size(m, start * (1 - end));
          m.material.color.lerpColors(calm, moves ? bad : good, moves ? k : s(p, 0.58, 0.64));
        });
        size(flag, pop(s(p, 0.6 + i * 0.04, 0.66 + i * 0.04)) * (1 - end)); flag.rotation.z = 0.05 * Math.sin(t * 2.2 + i);
      });
    };
  } },

  // energy tenders: suppliers come and bid for electricity; the places in front of the gas flame stay empty
  bidders: { still: 7.4, yaw: -0.16, look: [0, 1.6, 0], build(g) {
    put(g, box(6.1, 0.28, 2.8, C.ink, 0.13), 0, 0.14, 0);
    const drop = (r, h, color) => { const m = mesh(new T.LatheGeometry(range(25).map((i) => { const k = i / 24; return new T.Vector2(r * Math.sin(Math.PI * Math.pow(k, 0.62)) * (1 - 0.35 * k), h * k); }), 36), color, { emissive: color, emissiveIntensity: 0.25 }); return m; };
    const [gas, power] = [['Gas', -1.55], ['Electricity', 1.45]].map(([w, x], i) => {
      put(g, plate(w, i ? 1.9 : 1.1, 0.44, C.white, { size: 0.28, d: 0.07, r: 0.12 }), x, 0.32, 1.52);
      put(g, box(1.5, 1.1, 1, i ? C.cobalt : C.coral, 0.16), x, 0.83, -0.7); put(g, box(1.7, 0.16, 1.2, C.white, 0.07), x, 1.44, -0.7);
      range(3).forEach((k) => put(g, cyl(0.33, 0.06, C.lilac), x + (k - 1) * 0.8, 0.3, 0.55));
      return put(g, group(), x, 1.52, -0.7);
    });
    const outer = put(gas, drop(0.52, 1.35, C.sky)), inner = put(gas, drop(0.27, 0.7, C.butter), 0, 0.02, 0.46);
    put(power, cyl(0.24, 0.34, C.grey), 0, 0.17, 0); put(power, ball(0.52, C.butter, { emissive: 0xffc21f, emissiveIntensity: 0.4 }), 0, 0.8, 0);
    const pegs = range(3).map((k) => { const m = put(g, group()); put(m, peg([C.butter, C.mint, C.sky][k])); const arm = put(m, group(), 0.2, 0.46, 0.05); put(arm, box(0.07, 0.5, 0.07, C.white, 0.03), 0, 0.25, 0); const disc = put(arm, cyl(0.17, 0.07, C.coral), 0, 0.56, 0); disc.rotation.x = Math.PI / 2; return { m, arm, x: 1.45 + (k - 1) * 0.8, at: 0.06 + k * 0.07, bid: 0.32 + k * 0.08 }; });
    const ask = put(g, bubble('?', 0.8, 0.68, C.white, { size: 0.46 }), -0.55, 2.75, -0.3);
    return (t) => {
      const p = (t / 11) % 1, end = s(p, 0.92, 0.98);
      pegs.forEach(({ m, arm, x, at, bid }) => { const k = s(p, at, at + 0.14), up = s(p, bid, bid + 0.04); m.position.set(lerp(2.9, x, k), 0.33 + 0.8 * arc(k) + 0.16 * arc(up), lerp(1.6, 0.55, k)); size(m, s(k, 0, 0.2) * (1 - end)); arm.rotation.z = -0.15 - 1.95 * (1 - up) + 0.06 * up * Math.sin(t * 3 + x); });
      outer.scale.set(1 + 0.05 * Math.sin(t * 7), 1 + 0.07 * Math.sin(t * 5), 1); inner.scale.y = 1 + 0.12 * Math.sin(t * 8 + 1); outer.rotation.y = t * 0.6;
      size(ask, pop(s(p, 0.56, 0.62)) * (1 - end)); ask.rotation.z = 0.08 * Math.sin(t * 3);
    };
  } },

  // the last screen: a letter lands in the box and the flag goes up
  post: { still: 4.6, yaw: -0.36, look: [0, 1.6, 0], build(g) {
    put(g, cyl(1.3, 0.2, C.white, 1.2), 0.7, 0.1, 0); put(g, box(0.3, 1.5, 0.3, C.white, 0.06), 0.7, 0.9, 0);
    const m = put(g, group(), 0.7, 1.62, 0), hood = mesh(new T.CylinderGeometry(0.66, 0.66, 2.1, 40, 1, false, 0, Math.PI), C.coral); hood.rotation.set(0, 0, Math.PI / 2); put(m, hood, 0, 0.62, 0); put(m, box(2.1, 0.72, 1.32, C.coral, 0.06), 0, 0.33, 0);
    put(m, box(0.06, 0.86, 1.02, C.ink, 0.02), -1.04, 0.56, 0);
    const door = put(m, group(), -1.08, 0.06, 0); put(door, box(0.09, 1.08, 1.2, C.butter, 0.04), 0, 0.54, 0);
    const flag = put(m, group(), 0.55, 0.5, 0.72); put(flag, box(0.09, 0.95, 0.07, C.white, 0.02), 0, 0.42, 0); put(flag, box(0.5, 0.34, 0.08, C.butter, 0.04), 0.2, 0.78, 0);
    const mail = range(3).map((i) => { const e = put(g, group()); put(e, slab(1.05, 0.7, [C.white, C.sky, C.white][i], { d: 0.06, r: 0.06 })); put(e, tube([[-0.48, 0.3, 0.07], [0, -0.04, 0.08], [0, -0.04, 0.08], [0.48, 0.3, 0.07]], 0.025, C.ink, 24)); put(e, ball(0.09, C.coral), 0, -0.05, 0.07); return e; });
    range(3).forEach((i) => { const q = put(g, page(0.95, 1.2, { lines: 6, mark: i === 2 ? 3 : -1 }), -2.35, 0.07 + i * 0.09, 0.9); q.rotation.set(-Math.PI / 2, 0, [0.2, -0.1, 0.05][i]); });
    return (t) => {
      let open = 0, got = 0;
      mail.forEach((e, i) => { const u = (t / 9 + i / 3) % 1, k = s(u, 0.06, 0.6); e.position.set(lerp(-2.7, 0.3, k), lerp(1.2, 2.02, k) + 1.15 * arc(k), lerp(0.9, 0, k)); e.rotation.set(0, lerp(0.4, 1.45, s(k, 0.55, 0.95)), 0.22 * Math.sin(k * 9) * (1 - k)); size(e, s(u, 0.03, 0.12) * (1 - s(k, 0.84, 0.95)) * lerp(1, 0.82, k)); open = Math.max(open, on(u, 0.3, 0.68, 0.08)); got = Math.max(got, on(u, 0.6, 0.9, 0.06)); });
      door.rotation.z = 1.75 * open; flag.rotation.z = -1.5 * (1 - got); m.rotation.z = 0.02 * Math.sin(t * 22) * on(got, 0.05, 0.95, 0.05);
    };
  } },
};
