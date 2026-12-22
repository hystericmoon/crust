/*
 * Tavi Marsh's made-up projects (Portfolio template): packaging drawn for
 * Crust, original work, no real brand. Label artwork is drawn on canvases,
 * then lit and photographed by studio.js.
 */
/* global window */
(() => {
  const { tex, box, cyl, lathe, rnd } = window.studio;
  const serif = "'Cormorant Garamond'", fr = "'Fraunces'", gro = "'Bricolage Grotesque'", jost = "'Jost'", dms = "'DM Serif Display'";

  function text(x, s, cx, y, size, family, color, o = {}) {
    x.save();
    x.font = `${o.italic ? "italic " : ""}${o.weight || 400} ${size}px ${family}`;
    x.fillStyle = color;
    x.textAlign = o.align || "center";
    x.letterSpacing = `${(o.track || 0) * size}px`;
    x.fillText(s, cx + (o.align ? 0 : ((o.track || 0) * size) / 2), y);
    x.restore();
  }
  const fill = (x, c, a = 0, b = 0, w = x.canvas.width, h = x.canvas.height) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const line = (x, c, w, pts) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); };
  const disc = (x, c, cx, cy, r) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
  const ring = (x, c, w, cx, cy, r, a = 0, b = Math.PI * 2) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, a, b); x.stroke(); };

  // ---- Celadon Pottery: thrown rings, glaze green, quiet serif ---------------
  const CEL = { glaze: "#8fae9b", deep: "#40604f", cream: "#efeadd", ink: "#22342b" };
  /** The mark: a pot seen from above, rings slightly off centre, as thrown. */
  function rings(x, cx, cy, r, color, w) {
    [1, 0.74, 0.5, 0.27].forEach((k, i) => ring(x, color, w, cx + i * r * 0.025, cy - i * r * 0.02, r * k));
    disc(x, color, cx + r * 0.1, cy - r * 0.08, r * 0.08);
  }
  const celFront = (w, h) => tex(w, h, (x) => {
    fill(x, CEL.cream);
    rings(x, w / 2, h * 0.25, h * 0.14, CEL.deep, h * 0.008);
    text(x, "CELADON", w / 2, h * 0.63, h * 0.17, serif, CEL.ink, { track: 0.2, weight: 500 });
    text(x, "P O T T E R Y", w / 2, h * 0.73, h * 0.055, jost, CEL.ink, { track: 0.1 });
    line(x, CEL.deep, 2, [[w * 0.36, h * 0.795], [w * 0.64, h * 0.795]]);
    text(x, "two bowls, thrown and glazed by hand", w / 2, h * 0.89, h * 0.064, serif, CEL.deep, { italic: true });
  });
  /** The box's printed sides: wide throwing rings running off the edges. */
  const celPattern = (w, h, ox = 0.82, oy = 1.05) => tex(w, h, (x) => {
    fill(x, CEL.glaze);
    for (let r = 26, i = 0; r < w * 1.4; r += 34, i++) ring(x, "#dde8dc", i % 3 ? 3 : 7, w * ox + Math.sin(i) * 5, h * oy + Math.cos(i) * 5, r);
  });
  const celSide = (w, h) => tex(w, h, (x) => {
    fill(x, CEL.glaze);
    text(x, "CELADON", w / 2, h * 0.53, h * 0.12, serif, CEL.cream, { track: 0.24, weight: 500 });
    text(x, "stoneware  ·  made in pairs", w / 2, h * 0.66, h * 0.065, serif, CEL.cream, { italic: true });
  });
  const celTag = (w = 520, h = 860) => tex(w, h, (x) => {
    fill(x, "#f4f0e4");
    ring(x, CEL.ink, 4, w / 2, h * 0.09, 22);
    rings(x, w / 2, h * 0.27, w * 0.15, CEL.deep, 4);
    text(x, "CELADON", w / 2, h * 0.47, w * 0.13, serif, CEL.ink, { track: 0.2, weight: 500 });
    line(x, CEL.deep, 2, [[w * 0.2, h * 0.53], [w * 0.8, h * 0.53]]);
    [["Glaze", "pale celadon"], ["Clay", "speckled stoneware"], ["Firing", "no. 14, March"], ["Care", "dishwasher safe"]].forEach(([k, v], i) => {
      text(x, k.toUpperCase(), w * 0.13, h * (0.6 + i * 0.085), w * 0.04, jost, CEL.deep, { align: "left", track: 0.12 });
      text(x, v, w * 0.87, h * (0.6 + i * 0.085), w * 0.068, serif, CEL.ink, { align: "right", italic: true });
    });
    text(x, "Made in pairs, sold in pairs.", w / 2, h * 0.95, w * 0.06, serif, CEL.deep, { italic: true });
  });
  /** A stoneware bowl, glazed inside and out, with a bare clay foot. */
  function bowl(at, s = 1, yaw = 0) {
    const profile = [[0, 0], [2.3, 0], [2.45, 0.45], [3.4, 0.9], [4.25, 1.6], [4.85, 2.4], [5.25, 3.3], [5.45, 4.3], [5.15, 4.38], [4.95, 3.4], [4.55, 2.55], [3.95, 1.9], [3.1, 1.35], [1.8, 0.95], [0, 0.85]].map(([r, y]) => [r * s, y * s - 2.2 * s]);
    const glaze = window.studioHex("#a9c4ad"), pool = window.studioHex("#6f9880"), clay = window.studioHex("#a98766"), rim = window.studioHex("#8a6a45");
    return lathe({
      at: [at[0], 2.2 * s + 0.05, at[1]], yaw, profile, color: "#a9c4ad", round: 0.09 * s, spec: 0.55, shine: 90, env: 0.45,
      tint: (p) => {
        const y = p[1] / s + 2.2, r = Math.hypot(p[0], p[2]) / s;
        if (y < 0.42) return clay;
        if (y > 4.22) return rim;
        if (r < 4.9 && y < 1.7) return mix(pool, glaze, Math.max(0, (y - 0.9) / 0.8));
        const h = Math.sin(Math.floor(p[0] * 9) * 12.9898 + Math.floor(p[1] * 9) * 78.233 + Math.floor(p[2] * 9) * 37.719) * 43758.5453;
        return h - Math.floor(h) > 0.975 ? mix(glaze, clay, 0.5) : glaze;
      },
    });
  }
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  function celadonBox(at, yaw, [w, h, d] = [15, 9.5, 12]) {
    const [x, z] = at, lid = 2.2;
    return [
      box({ at: [x, (h - lid) / 2, z], yaw, size: [w, h - lid, d], round: 0.1, color: CEL.cream, faces: { front: celFront(1200, ((h - lid) / w) * 1200), right: celSide((d / w) * 1200, ((h - lid) / w) * 1200), left: celSide((d / w) * 1200, ((h - lid) / w) * 1200) } }),
      box({ at: [x, h - lid / 2 + 0.03, z], yaw, size: [w + 0.35, lid, d + 0.35], round: 0.14, color: CEL.glaze, faces: { top: celPattern(1200, (d / w) * 1200), front: celPattern(1200, (lid / w) * 1200, 0.82, 3.2), right: celPattern(1000, (lid / d) * 1000, 0.2, 3), left: celPattern(1000, (lid / d) * 1000, 0.8, 3) } }),
    ];
  }

  // ---- Dark Hours Tea: night navy, moon phases, three blends ------------------
  const NIGHT = { navy: "#1c2340", cream: "#eee4cc", gold: "#cfa85a" };
  const BLENDS = [
    { no: "1", name: "Midnight", kind: "Assam & cacao", band: "#b4542f", phase: 1 },
    { no: "2", name: "Lantern", kind: "Earl Grey", band: "#cf9a3a", phase: 0.55 },
    { no: "3", name: "Slow", kind: "chamomile & sage", band: "#6f8a6a", phase: 0.22 },
  ];
  function moon(x, cx, cy, r, phase, lit, dark) {
    disc(x, lit, cx, cy, r);
    if (phase < 1) { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); disc(x, dark, cx + r * 2 * phase, cy - r * 0.08, r * 1.02); x.restore(); }
  }
  function stars(x, w, h, n, color) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * w, b = rnd() * h, r = 1.2 + rnd() * 2.6;
      if (rnd() > 0.85) { line(x, color, 2, [[a - r * 3, b], [a + r * 3, b]]); line(x, color, 2, [[a, b - r * 3], [a, b + r * 3]]); }
      else disc(x, color, a, b, r);
    }
  }
  /** The paper label that goes round a tin: one third of the way round is what you see. */
  function teaWrap(b, r, hLabel, total) {
    const W = 2400, pxcm = W / (2 * Math.PI * r), H = total * pxcm, lh = hLabel * pxcm, top = (H - lh) / 2 + 0.2 * pxcm;
    return tex(W, H, (x) => {
      x.clearRect(0, 0, W, H);
      x.translate(0, top);
      fill(x, NIGHT.navy, 0, 0, W, lh);
      x.save(); x.beginPath(); x.rect(0, 0, W, lh); x.clip(); stars(x, W, lh, 150, NIGHT.gold); x.restore();
      const cx = W / 2, pw = W * 0.25;
      // The front panel: an arched window of cream.
      x.fillStyle = NIGHT.cream;
      x.beginPath(); x.moveTo(cx - pw / 2, lh * 0.95); x.lineTo(cx - pw / 2, lh * 0.05 + pw / 2); x.arc(cx, lh * 0.05 + pw / 2, pw / 2, Math.PI, 0); x.lineTo(cx + pw / 2, lh * 0.95); x.fill();
      moon(x, cx, lh * 0.05 + pw * 0.32, pw * 0.14, b.phase, b.band, NIGHT.cream);
      text(x, "DARK HOURS", cx, lh * 0.46, pw * 0.092, jost, NIGHT.navy, { track: 0.18, weight: 500 });
      text(x, b.name, cx, lh * 0.63, pw * 0.25, fr, NIGHT.navy, { weight: 400 });
      text(x, b.kind, cx, lh * 0.725, pw * 0.1, fr, NIGHT.navy, { italic: true, weight: 300 });
      fill(x, b.band, cx - pw / 2, lh * 0.78, pw, lh * 0.17);
      text(x, `No. ${b.no}  ·  loose leaf  ·  80 g`, cx, lh * 0.885, pw * 0.062, jost, NIGHT.cream, { track: 0.06 });
      // Round the sides: how to brew, and the maker's line.
      text(x, "BREW", cx - W * 0.25, lh * 0.34, 46, jost, NIGHT.gold, { track: 0.2 });
      ["one spoon a cup", "water just off the boil", "four quiet minutes"].forEach((s, i) => text(x, s, cx - W * 0.25, lh * (0.46 + i * 0.1), 44, fr, NIGHT.cream, { italic: true, weight: 300 }));
      text(x, "Blended in small lots", cx + W * 0.25, lh * 0.46, 44, fr, NIGHT.cream, { italic: true, weight: 300 });
      text(x, "and sent by post.", cx + W * 0.25, lh * 0.56, 44, fr, NIGHT.cream, { italic: true, weight: 300 });
      line(x, NIGHT.gold, 4, [[0, 14], [W, 14]]); line(x, NIGHT.gold, 4, [[0, lh - 14], [W, lh - 14]]);
    }, 6);
  }
  const lidArt = (b) => tex(800, 800, (x) => {
    x.clearRect(0, 0, 800, 800);
    ring(x, NIGHT.navy, 5, 400, 400, 335); ring(x, NIGHT.navy, 2, 400, 400, 312);
    moon(x, 400, 320, 95, b.phase, NIGHT.navy, "#d3b578");
    text(x, "DARK HOURS", 400, 520, 62, jost, NIGHT.navy, { track: 0.16, weight: 500 });
    text(x, `No. ${b.no}`, 400, 610, 70, fr, NIGHT.navy, { italic: true });
  }, 0);
  /** A slip tin with a brass-coloured lid. */
  function tin(i, at, yaw = 0, { r = 4.2, h = 11.5 } = {}) {
    const b = BLENDS[i], [x, z] = at;
    return [
      cyl({ at: [x, h / 2, z], yaw, r, h, round: 0.22, color: "#2a2f45", metal: true, spec: 0.5, shine: 60, side: teaWrap(b, r, h * 0.78, h) }),
      cyl({ at: [x, h + 0.85, z], yaw, r: r + 0.16, h: 1.8, round: 0.3, color: "#cbb27c", metal: true, spec: 0.8, shine: 80, top: lidArt(b) }),
    ];
  }
  const tastingCard = () => tex(1000, 1400, (x, w, h) => {
    fill(x, NIGHT.cream);
    fill(x, NIGHT.navy, 0, 0, w, h * 0.27);
    x.save(); x.beginPath(); x.rect(0, 0, w, h * 0.27); x.clip(); stars(x, w, h * 0.27, 60, NIGHT.gold); x.restore();
    text(x, "DARK HOURS", w / 2, h * 0.12, 74, jost, NIGHT.cream, { track: 0.2, weight: 500 });
    text(x, "a tasting card", w / 2, h * 0.19, 66, fr, NIGHT.gold, { italic: true, weight: 300 });
    BLENDS.forEach((b, i) => {
      const y = h * (0.37 + i * 0.19);
      moon(x, 130, y + 10, 46, b.phase, b.band, NIGHT.cream);
      text(x, `No. ${b.no}  ${b.name}`, 220, y, 62, fr, NIGHT.navy, { align: "left" });
      text(x, b.kind, 220, y + 62, 42, fr, NIGHT.navy, { align: "left", italic: true, weight: 300 });
      ["Body", "Calm"].forEach((k, j) => {
        text(x, k, 220 + j * 340, y + 130, 30, jost, NIGHT.navy, { align: "left", track: 0.1 });
        for (let q = 0; q < 5; q++) { if (q < [[5, 2], [3, 3], [1, 5]][i][j]) disc(x, NIGHT.navy, 335 + j * 340 + q * 34, y + 120, 11); else ring(x, NIGHT.navy, 3, 335 + j * 340 + q * 34, y + 120, 10); }
      });
    });
    line(x, NIGHT.navy, 2, [[100, h * 0.9], [w - 100, h * 0.9]]);
    text(x, "Which one kept you company?", w / 2, h * 0.952, 46, fr, NIGHT.navy, { italic: true });
  });

  // ---- Amber Soap Co.: one print run, six scents ------------------------------
  const SCENTS = [
    { name: "Oat", with: "& honey", c: "#c9821f" }, { name: "Fig", with: "& black pepper", c: "#7c3550" },
    { name: "Sea", with: "salt & kelp", c: "#2f6570" }, { name: "Rose", with: "& clay", c: "#bd6255" },
    { name: "Cedar", with: "& smoke", c: "#5d4a37" }, { name: "Mint", with: "& nettle", c: "#55764a" },
  ];
  const PAPER = "#f2ead8";
  function suns(x, x0, y0, w, h, color, step) {
    x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip();
    for (let row = 0, y = y0; y < y0 + h + step; row++, y += step / 2) {
      for (let cx = x0 + (row % 2) * (step / 2); cx < x0 + w + step; cx += step) {
        disc(x, PAPER, cx, y + step / 2, step / 2);
        for (let r = step / 2 - 6; r > 8; r -= 17) ring(x, color, 5, cx, y + step / 2, r, Math.PI, 0);
      }
    }
    x.restore();
  }
  /** The top of a wrapped bar: a flat colour, the shared pattern at each end, one label. */
  const soapTop = (s, w = 1500, h = 1000) => tex(w, h, (x) => {
    fill(x, s.c);
    suns(x, 0, 0, w * 0.19, h, s.c, 190); suns(x, w * 0.81, 0, w * 0.19, h, s.c, 190);
    const lw = w * 0.5, lh = h * 0.74, lx = (w - lw) / 2, ly = (h - lh) / 2;
    x.fillStyle = PAPER; x.beginPath(); x.roundRect(lx, ly, lw, lh, [lw / 2, lw / 2, 18, 18].map((v) => Math.min(v, lh * 0.34))); x.fill();
    ring(x, s.c, 6, w / 2, ly + lh * 0.2, 52, Math.PI, 0); for (let a = 1; a < 8; a++) { const t = Math.PI + (a * Math.PI) / 8; line(x, s.c, 6, [[w / 2 + Math.cos(t) * 68, ly + lh * 0.2 + Math.sin(t) * 68], [w / 2 + Math.cos(t) * 92, ly + lh * 0.2 + Math.sin(t) * 92]]); }
    text(x, "AMBER SOAP CO.", w / 2, ly + lh * 0.34, 40, gro, s.c, { track: 0.14, weight: 700 });
    text(x, s.name, w / 2, ly + lh * 0.62, 196, gro, s.c, { weight: 700, track: -0.02 });
    text(x, s.with, w / 2, ly + lh * 0.77, 62, serif, "#3a2a1c", { italic: true, weight: 500 });
    text(x, "cold process  ·  110 g", w / 2, ly + lh * 0.91, 32, gro, "#3a2a1c", { track: 0.08 });
  });
  const soapFront = (s, w = 1500, h = 500) => tex(w, h, (x) => {
    fill(x, s.c);
    suns(x, 0, 0, w * 0.19, h, s.c, 190); suns(x, w * 0.81, 0, w * 0.19, h, s.c, 190);
    text(x, `${s.name} ${s.with}`, w / 2, h * 0.53, 108, gro, PAPER, { weight: 700 });
    text(x, "AMBER SOAP CO.", w / 2, h * 0.76, 46, gro, PAPER, { track: 0.18 });
  });
  const soapEnd = (s, w = 900, h = 500) => tex(w, h, (x) => { fill(x, s.c); suns(x, 0, 0, w, h, s.c, 190); });
  function soap(i, at, yaw = 0, level = 0) {
    const s = SCENTS[i], [x, z] = at;
    return box({ at: [x, 1.5 + level * 3.02, z], yaw, size: [9, 3, 6], round: 0.22, color: s.c, faces: { top: soapTop(s), front: soapFront(s), right: soapEnd(s), left: soapEnd(s) } });
  }
  const bareSoap = (at, yaw) => [box({ at: [at[0], 1.35, at[1]], yaw, size: [8.4, 2.7, 5.4], round: 1.05, color: "#d59a43", spec: 0.35, shine: 30, env: 0.2, faces: { top: tex(840, 540, (x) => { x.clearRect(0, 0, 840, 540); ring(x, "#b97d2b", 12, 420, 300, 110, Math.PI, 0); for (let a = 0; a < 9; a++) { const t = Math.PI + (a * Math.PI) / 8; line(x, "#b97d2b", 12, [[420 + Math.cos(t) * 140, 300 + Math.sin(t) * 140], [420 + Math.cos(t) * 190, 300 + Math.sin(t) * 190]]); } text(x, "AMBER", 420, 390, 62, gro, "#b97d2b", { track: 0.2, weight: 700 }); }, 0) } })];

  // ---- Mill Lane Bakery: kraft bags and a shop sign ----------------------------
  const KRAFT = "#c49a6c", BAKE = "#3b241a", BRICK = "#a5432c";
  function wheat(x, cx, cy, s, color) {
    line(x, color, s * 0.035, [[cx, cy + s], [cx, cy - s * 0.55]]);
    for (let i = 0; i < 5; i++) for (const k of [-1, 1]) {
      x.save(); x.translate(cx + k * s * 0.13, cy - s * 0.55 + i * s * 0.22); x.rotate(k * 0.55);
      x.fillStyle = color; x.beginPath(); x.ellipse(0, 0, s * 0.07, s * 0.16, 0, 0, 7); x.fill(); x.restore();
    }
    x.fillStyle = color; x.beginPath(); x.ellipse(cx, cy - s * 0.78, s * 0.07, s * 0.18, 0, 0, 7); x.fill();
  }
  const bagFront = (w, h) => tex(w, h, (x) => {
    fill(x, KRAFT);
    wheat(x, w / 2, h * 0.24, w * 0.15, BAKE);
    text(x, "Mill Lane", w / 2, h * 0.52, w * 0.18, dms, BAKE);
    text(x, "BAKERY", w / 2, h * 0.6, w * 0.07, jost, BAKE, { track: 0.5, weight: 500 });
    fill(x, BRICK, 0, h * 0.7, w, h * 0.12);
    text(x, "baked this morning", w / 2, h * 0.775, w * 0.07, dms, "#f6e9d6", { italic: true });
    line(x, "#a87f55", 3, [[w * 0.09, 0], [w * 0.09, h]]); line(x, "#a87f55", 3, [[w * 0.91, 0], [w * 0.91, h]]);
  }, 14);
  const bagSide = (w, h) => tex(w, h, (x) => { fill(x, "#b98f63"); fill(x, BRICK, 0, h * 0.7, w, h * 0.12); line(x, "#94704c", 3, [[w / 2, 0], [w / 2, h * 0.7]]); line(x, "#94704c", 3, [[0, h], [w / 2, h * 0.84], [w, h]]); }, 14);
  function bag(at, yaw, [w, h, d] = [13, 19, 7]) {
    const [x, z] = at;
    const fold = tex(1000, 190, (c, W, H) => { fill(c, KRAFT); fill(c, "#ad8459", 0, H - 26, W, 26); }, 14);
    const seal = tex(400, 400, (c) => { c.clearRect(0, 0, 400, 400); disc(c, BRICK, 200, 200, 190); ring(c, "#f6e9d6", 5, 200, 200, 160); wheat(c, 200, 200, 110, "#f6e9d6"); }, 4);
    const a = (yaw * Math.PI) / 180, fx = Math.sin(a), fz = Math.cos(a);
    return [
      box({ at: [x, h / 2, z], yaw, size: [w, h, d], round: 0.25, color: KRAFT, faces: { front: bagFront(1000, (h / w) * 1000), right: bagSide((d / w) * 1000, (h / w) * 1000), left: bagSide((d / w) * 1000, (h / w) * 1000) } }),
      box({ at: [x + fx * (d / 2 - 1.1), h + 1.15, z + fz * (d / 2 - 1.1)], yaw, tilt: -7, size: [w - 0.15, 2.5, 0.7], round: 0.2, color: KRAFT, faces: { front: fold } }),
      cyl({ at: [x + fx * (d / 2 - 0.45), h + 0.5, z + fz * (d / 2 - 0.45)], yaw, tilt: 83, r: 1.45, h: 0.16, round: 0.05, color: BRICK, top: seal }),
    ];
  }
  const signArt = () => tex(1000, 1000, (x) => {
    fill(x, "#f1e6cf");
    ring(x, BAKE, 16, 500, 500, 455); ring(x, BRICK, 6, 500, 500, 420);
    wheat(x, 500, 270, 135, BAKE);
    text(x, "Mill Lane", 500, 590, 170, dms, BAKE);
    text(x, "BAKERY", 500, 690, 66, jost, BRICK, { track: 0.5, weight: 500 });
    text(x, "open from seven", 500, 800, 54, dms, BAKE, { italic: true });
  }, 10);

  // ---- Fern & Ash and the desk -------------------------------------------------
  const FERN = { dark: "#27453a", ash: "#8d8a80", paper: "#f3f0e7", rust: "#a8532f" };
  function fern(x, cx, cy, s, color) {
    line(x, color, s * 0.035, [[cx, cy + s], [cx + s * 0.04, cy - s]]);
    for (let i = 0; i < 9; i++) for (const k of [-1, 1]) {
      const y = cy + s * 0.62 - i * s * 0.19, len = s * (0.55 - i * 0.052);
      x.save(); x.translate(cx + s * 0.02, y); x.scale(k, 1); x.rotate(-0.42);
      x.fillStyle = color; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.5, -len * 0.26, len, -len * 0.04); x.quadraticCurveTo(len * 0.5, len * 0.14, 0, 0); x.fill(); x.restore();
    }
  }
  const routeSheet = (n) => tex(900, 1270, (x, w, h) => {
    fill(x, FERN.paper);
    text(x, `FERN & ASH  ·  ROUTE ${n}`, 70, 90, 28, jost, FERN.ash, { align: "left", track: 0.14 });
    if (n === "A") {
      fern(x, w / 2, h * 0.38, 210, FERN.dark);
      text(x, "Fern & Ash", w / 2, h * 0.7, 130, serif, FERN.dark, { weight: 500 });
      text(x, "PLANTS FOR SHADY ROOMS", w / 2, h * 0.76, 34, jost, FERN.dark, { track: 0.3 });
    } else if (n === "B") {
      fill(x, FERN.dark, 80, 180, w - 160, h * 0.56);
      text(x, "FERN", w / 2, h * 0.37, 200, jost, FERN.paper, { weight: 600, track: 0.08 });
      text(x, "&", w / 2, h * 0.49, 150, serif, "#c7d3bd", { italic: true });
      text(x, "ASH", w / 2, h * 0.64, 200, jost, FERN.paper, { weight: 600, track: 0.08 });
    } else {
      ring(x, FERN.rust, 14, w / 2, h * 0.43, 300);
      fern(x, w / 2 - 90, h * 0.44, 150, FERN.rust);
      text(x, "fern", w / 2 + 70, h * 0.415, 120, fr, FERN.dark, { italic: true });
      text(x, "& ash", w / 2 + 80, h * 0.505, 120, fr, FERN.dark, { italic: true });
    }
    [FERN.dark, n === "C" ? FERN.rust : "#c7d3bd", FERN.ash, "#e4dfd0"].forEach((c, i) => fill(x, c, 70 + i * 150, h - 200, 130, 110));
    text(x, n === "A" ? "Botanical, quiet" : n === "B" ? "Bold, shelf first" : "A shop stamp", 70, h - 45, 30, fr, FERN.ash, { align: "left", italic: true });
  }, 8);
  const sheet = (at, w, d, yaw, face, y = 0.06, extra = {}) => box({ at: [at[0], y, at[1]], yaw, size: [w, 0.1, d], round: 0.02, color: "#f3f0e7", faces: { top: face }, ...extra });
  function pencil(at, yaw, color = "#c4643b", y = 0.4) {
    const [x, z] = at, a = (yaw * Math.PI) / 180, dx = Math.cos(a), dz = -Math.sin(a);
    return [
      cyl({ at: [x, y, z], yaw, roll: 90, r: 0.38, h: 14, round: 0.06, color, spec: 0.3, shine: 40 }),
      cyl({ at: [x + dx * 7.6, y, z + dz * 7.6], yaw, roll: 90, r: 0.3, h: 1.3, round: 0.12, color: "#d9b891" }),
      cyl({ at: [x + dx * 8.35, y, z + dz * 8.35], yaw, roll: 90, r: 0.11, h: 0.5, round: 0.08, color: "#33302d", metal: true }),
      cyl({ at: [x - dx * 7.5, y, z - dz * 7.5], yaw, roll: 90, r: 0.4, h: 1, round: 0.1, color: "#b9bdbf", metal: true, spec: 0.8 }),
    ];
  }
  const swatch = (name, code, c) => tex(500, 1300, (x, w, h) => {
    fill(x, "#f6f2e9"); fill(x, c, 0, 0, w, h * 0.7);
    text(x, name, 46, h * 0.8, 62, fr, "#27221d", { align: "left" });
    text(x, code, 46, h * 0.86, 40, jost, "#6a6257", { align: "left", track: 0.08 });
    ring(x, "#8b8276", 7, w / 2, h * 0.935, 24);
  }, 9);
  const stock = (name, c, pattern) => tex(900, 650, (x, w, h) => {
    fill(x, c);
    if (pattern) suns(x, 0, 0, w, h * 0.62, "#c9821f", 190);
    text(x, name, 50, h - 110, 56, fr, "#2b2520", { align: "left" });
    text(x, "label test, water and oil", 50, h - 48, 34, jost, "#6a6257", { align: "left", track: 0.06 });
  }, 16);
  const dieline = () => tex(1800, 1400, (x, w, h) => {
    fill(x, "#f7f5ef");
    const s = SCENTS[0], U = 56, x0 = 228, y0 = 400;
    const part = (a, b, c, d, color) => { fill(x, color, x0 + a * U, y0 + b * U, c * U, d * U); };
    // The wrap laid flat: front, top, back, base, with glue tab and end flaps.
    part(0, 0, 3, 6, PAPER); part(3, 0, 9, 6, s.c); part(12, 0, 3, 6, s.c); part(15, 0, 9, 6, PAPER);
    part(3, -2.4, 9, 2.4, s.c); part(3, 6, 9, 2.4, s.c);
    x.drawImage(canvasOf(soapTop(s, 900, 600)), x0 + 3 * U, y0, 9 * U, 6 * U);
    x.save(); x.translate(x0 + 1.5 * U, y0 + 3 * U); x.rotate(-Math.PI / 2); text(x, "Oat & honey", 0, 22, 66, gro, s.c, { weight: 700 }); x.restore();
    ["Made with olive, coconut", "and shea oils, oat flour and honey.", "Made in lots of forty bars."].forEach((t, i) => text(x, t, x0 + 19.5 * U, y0 + (2.2 + i * 0.75) * U, 31, gro, "#3a2a1c"));
    x.setLineDash([16, 12]);
    for (const a of [3, 12, 15]) line(x, "#1f7fb8", 4, [[x0 + a * U, y0], [x0 + a * U, y0 + 6 * U]]);
    for (const b of [0, 6]) line(x, "#1f7fb8", 4, [[x0 + 3 * U, y0 + b * U], [x0 + 12 * U, y0 + b * U]]);
    x.setLineDash([]);
    line(x, "#d0342c", 4, [[0, 0], [3, 0], [3, -2.4], [12, -2.4], [12, 0], [24, 0], [24, 6], [12, 6], [12, 8.4], [3, 8.4], [3, 6], [0, 6], [0, 0]].map(([a, b]) => [x0 + a * U, y0 + b * U]));
    for (const [cx, cy] of [[90, 90], [w - 90, 90], [90, h - 90], [w - 90, h - 90]]) { line(x, "#222", 3, [[cx - 40, cy], [cx + 40, cy]]); line(x, "#222", 3, [[cx, cy - 40], [cx, cy + 40]]); ring(x, "#222", 3, cx, cy, 20); }
    SCENTS.forEach((q, i) => fill(x, q.c, 270 + i * 92, h - 330, 78, 78));
    text(x, "Amber Soap Co.  ·  wrap, 90 × 60 × 30 mm", 270, h - 180, 46, gro, "#222", { align: "left", weight: 700 });
    text(x, "Red: cut.  Blue: fold.  One plate set for six colourways.", 270, h - 115, 34, gro, "#555", { align: "left" });
    text(x, "proof 3", w - 270, h - 180, 60, serif, "#b0372b", { align: "right", italic: true });
  }, 8);
  const canvasOf = (t) => { const c = document.createElement("canvas"); c.width = t.w; c.height = t.h; c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(t.data), t.w, t.h), 0, 0); return c; };
  const notePage = (left) => tex(1100, 1500, (x, w, h) => {
    fill(x, "#f5f1e6");
    for (let y = 90; y < h; y += 56) for (let cx = 70; cx < w - 40; cx += 56) disc(x, "#bcb5a4", cx, y, 2.6);
    const P = "#4a4845";
    const hand = (s, a, b, size = 44, o = {}) => text(x, s, a, b, size, serif, P, { italic: true, weight: 500, align: "left", ...o });
    const rough = (pts, wd = 4) => { for (let pass = 0; pass < 2; pass++) line(x, pass ? "#6d6a66" : P, wd - pass * 2, pts.map(([a, b]) => [a + (rnd() - 0.5) * 7, b + (rnd() - 0.5) * 7])); };
    if (left) {
      hand("Visit: the pottery, Tuesday", 90, 150, 56);
      const curve = [[0, 0], [30, 130], [120, 225], [240, 250], [360, 225], [450, 130], [480, 0]].map(([a, b]) => [250 + a, 380 + b]);
      rough(curve, 5); x.strokeStyle = P; x.lineWidth = 4; x.beginPath(); x.ellipse(490, 380, 240, 55, 0, 0, 7); x.stroke(); rough([[390, 628], [410, 668], [570, 668], [590, 628]]);
      rough([[250, 280], [730, 280]], 3); hand("142 mm", 440, 260); rough([[800, 380], [800, 668]], 3); hand("70", 830, 540);
      hand("Always sold as a pair.", 90, 830); hand("Wrapped by hand in newsprint,", 90, 890); hand("often breaks in the post.", 90, 950);
      hand("→ one box, two cradles", 90, 1070, 52);
      hand("Ask: who opens it first?", 90, 1180);
    } else {
      const cube = (ox, oy) => { rough([[ox, oy], [ox + 330, oy], [ox + 330, oy + 220], [ox, oy + 220], [ox, oy]]); rough([[ox, oy], [ox + 120, oy - 100], [ox + 450, oy - 100], [ox + 330, oy]]); rough([[ox + 450, oy - 100], [ox + 450, oy + 120], [ox + 330, oy + 220]]); };
      cube(170, 290);
      for (let r = 30; r < 130; r += 30) { x.strokeStyle = P; x.lineWidth = 3; x.beginPath(); x.ellipse(335, 400, r, r * 0.55, 0, 0, 7); x.stroke(); }
      hand("lid: throwing rings", 640, 300, 40);
      cube(330, 800);
      rough([[330, 850], [660, 850]], 3); hand("band in glaze green", 340, 1100, 44);
      hand("Three ideas by Friday.", 100, 1250, 52); hand("Start with the rings.", 100, 1320, 52);
    }
    const g = x.createLinearGradient(left ? w - 90 : 0, 0, left ? w : 90, 0);
    g.addColorStop(left ? 0 : 1, "rgba(70,55,40,0)"); g.addColorStop(left ? 1 : 0, "rgba(70,55,40,0.22)");
    fill(x, g, left ? w - 90 : 0, 0, 90, h);
  }, 9);

  /** A length of twine along a curve through `pts`. */
  function cord(pts, color = "#8d744f") {
    const at = (t) => {
      let q = pts;
      while (q.length > 1) q = q.slice(1).map((p, i) => p.map((v, k) => q[i][k] + (v - q[i][k]) * t));
      return q[0];
    };
    return Array.from({ length: 36 }, (_, i) => {
      const a = at(i / 36), b = at((i + 1) / 36), dx = b[0] - a[0], dz = b[2] - a[2];
      return box({ at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], yaw: (Math.atan2(dx, dz) * 180) / Math.PI, size: [0.13, 0.12, Math.hypot(dx, dz) + 0.12], round: 0.055, color });
    });
  }

  // ---- the pictures ------------------------------------------------------------
  const cam = (target, yaw, pitch, dist, fov = 22) => {
    const a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180;
    return { target, fov, pos: [target[0] + Math.sin(a) * Math.cos(b) * dist, target[1] + Math.sin(b) * dist, target[2] + Math.cos(a) * Math.cos(b) * dist] };
  };
  /** Straight down, for flat work: `cm` is the height of the view. */
  const flat = (cm, fov = 20) => ({ pos: [0, cm / 2 / Math.tan((fov * Math.PI) / 360), 0.01], target: [0, 0, 0], up: [0, 0, -1], fov });

  window.pictures = {
    "packaging-group": [1440, 1920, () => ({
      bg: "#ddcfc4", light: [-0.6, 0.72, 0.42], camera: cam([0, 9.6, 0], 7, 17, 104, 22),
      objects: [
        box({ at: [-5.6, 3.25, -5], yaw: 14, size: [15.5, 6.5, 12], round: 0.12, color: "#e9dccd" }),
        ...celadonBox([-5.6, -5], 14, [13, 10.5, 9.5]).map((o) => ((o.p = [o.p[0], o.p[1] + 6.5, o.p[2]]), o)),
        ...tin(1, [8.4, -3.5], -14, { r: 4.4, h: 14 }), soap(1, [-6, 8.2], 15), soap(0, [-5.8, 8.2], 5, 1), bowl([5.4, 7.4], 0.8),
      ],
    })],
    "celadon-set": [1920, 1280, () => ({
      bg: "#d9d8cb", camera: cam([0.6, 4.2, 0], 12, 23, 74, 22),
      objects: [...celadonBox([-7, -4], 20), ...celadonBox([11.5, -10], -12, [12, 7, 11]), bowl([7.8, 4.5], 1.12), sheet([-4.5, 9.6], 5, 8.2, 68, celTag(), 0.09)],
    })],
    "dark-hours-tins": [1920, 1280, () => ({
      bg: "#c3c2c4", camera: cam([0, 6.2, 1], -4, 16, 78, 22),
      objects: [...tin(0, [-10.6, -0.5], 10), ...tin(1, [0, -2.6], 0, { h: 13.5 }), ...tin(2, [10.6, -0.5], -12), sheet([7.4, 8.4], 7.2, 10, -14, tastingCard(), 0.09)],
    })],
    "amber-wraps": [1920, 1280, () => ({
      bg: "#e4d2b8", camera: cam([0.2, 2.4, 0.2], -9, 40, 72, 22),
      objects: [soap(2, [-10.4, -6], 5), soap(3, [-0.2, -6.4], -3), soap(4, [-0.2, -6.4], 6, 1), soap(5, [10.2, -5.4], -8), soap(0, [-6.6, 2.6], -12), soap(1, [3.6, 2], 9), ...bareSoap([10.8, 6.8], -28)],
    })],
    "celadon-tag": [1600, 1600, () => ({
      bg: "#d9d8cb", light: [-0.55, 0.72, 0.3], camera: flat(17), fade: 0.05,
      objects: [
        box({ at: [1.5, 1, -0.5], yaw: 14, size: [19, 2, 19], round: 0.18, color: CEL.glaze, faces: { top: celPattern(1800, 1800, 0.95, 0.95) } }),
        ...cord([[0.4, 2.3, -3.9], [-0.6, 2.2, -7.6], [-4.6, 2.15, -6.4], [-5.6, 2.15, -1.6], [-7.8, 2.15, 1.4]]),
        ...cord([[0.4, 2.3, -3.9], [-1.8, 2.2, -6.6], [-5.4, 2.15, -4.8], [-5.0, 2.15, -0.4], [-6.2, 2.15, 3.4]]),
        sheet([-0.4, 1.1], 7.6, 12.4, -9, celTag(760, 1240), 2.24),
      ],
    })],
    "dark-hours-label": [1600, 1600, () => ({
      bg: "#c3c2c4", camera: cam([0, 8, 0], 6, 9, 56, 20),
      objects: [...tin(1, [-0.4, 0], -5, { r: 4.4, h: 12.5 }), ...tin(0, [8.2, -8], -38), ...tin(2, [-8.6, -9], 30)],
    })],
    "amber-label": [1600, 1600, () => ({
      bg: "#e4d2b8", camera: cam([0, 2.6, 0.4], -13, 57, 48, 20), fade: 0.05,
      objects: [soap(0, [0, 0.4], -13), soap(3, [-7.6, -5.4], 16), soap(2, [8.4, -4.6], -30), soap(1, [6.8, 6.4], 8), ...bareSoap([-7.4, 5.6], 34)],
    })],
    "amber-proof": [1920, 1280, () => ({
      bg: "#cbb59f", camera: flat(27), fade: 0.07,
      objects: [sheet([-3.6, -0.2], 29, 22.6, -4, dieline(), 0.07), soap(0, [13.4, 3.6], -20), soap(2, [14.6, -6.8], 12), ...pencil([10.6, 10.6], 14)],
    })],
    "paper-proofs": [1920, 1080, () => ({
      bg: "#b9a695", camera: flat(24), fade: 0.08,
      objects: [
        sheet([-11.8, -4.6], 14, 10, 7, stock("350 gsm, uncoated", "#f3ecdb", true), 0.07),
        sheet([-9, 5.4], 14, 10, -5, stock("Kraft, 120 gsm", "#c49a6c", false), 0.2),
        sheet([-0.4, 1.4], 5.2, 13.5, 21, swatch("Celadon", "PALE GLAZE", CEL.glaze), 0.07),
        sheet([3.9, 0.4], 5.2, 13.5, 7, swatch("Night", "DARK HOURS", NIGHT.navy), 0.19),
        sheet([8.4, 0.4], 5.2, 13.5, -7, swatch("Honey", "OAT BAR", "#c9821f"), 0.31),
        sheet([12.8, 1.4], 5.2, 13.5, -21, swatch("Fig", "PEPPER BAR", "#7c3550"), 0.43),
        ...pencil([9.4, -9.4], 176, "#2f6570"),
      ],
    })],
    "desk-flatlay": [1536, 1920, () => ({
      bg: "#b79c84", light: [-0.55, 0.62, -0.3], camera: flat(48), fade: 0.09,
      objects: [
        sheet([-8, -11], 15, 21, 8, routeSheet("A"), 0.07),
        sheet([8.6, 13], 9.6, 13.4, -11, tastingCard(), 0.09),
        ...tin(2, [8.2, -13.5], 0, { r: 4, h: 7 }), soap(3, [5.4, -1.4], -24), soap(5, [-7.2, 14.8], 11), bowl([-7, 3.4], 0.95),
        ...pencil([9.6, 4.6], 9), sheet([-14.6, 12], 5, 13, 26, swatch("Fern", "ROUTE A", FERN.dark), 0.07),
      ],
    })],
    "bakery-bags": [1920, 1280, () => ({
      bg: "#dcc7ae", wall: { z: -14, color: "#d8c3a9" }, camera: cam([1.2, 11, 0], 9, 11, 94, 22),
      objects: [
        ...bag([-10.6, 0], 17), ...bag([3.4, 2.6], -9, [11, 14, 6.4]),
        cyl({ at: [16.4, 10.3, -9], tilt: 79, yaw: -13, r: 9.6, h: 1, round: 0.2, color: "#8b5a36", top: signArt() }),
      ],
    })],
    "three-routes": [1920, 1080, () => ({
      bg: "#b9bcae", camera: flat(27), fade: 0.08,
      objects: [sheet([-14.6, 0.6], 13.4, 19, 5, routeSheet("A")), sheet([-0.2, -0.5], 13.4, 19, -2, routeSheet("B"), 0.07), sheet([14.4, 0.4], 13.4, 19, -6, routeSheet("C")), ...pencil([8, 11.4], 8, "#27453a")],
    })],
    "visit-notes": [1920, 1080, () => ({
      bg: "#a98d75", camera: flat(25), fade: 0.09,
      objects: [
        box({ at: [-2, 0.3, 0], yaw: 3, size: [32.4, 0.6, 22.6], round: 0.25, color: "#34463d" }),
        box({ at: [-9.8, 0.72, -0.41], yaw: 3, size: [15.6, 0.3, 21.6], round: 0.08, color: "#f5f1e6", faces: { top: notePage(true) } }),
        box({ at: [5.8, 0.72, 0.41], yaw: 3, size: [15.6, 0.3, 21.6], round: 0.08, color: "#f5f1e6", faces: { top: notePage(false) } }),
        ...pencil([17.6, 3.4], 76, "#c4643b"),
        sheet([20.6, -6], 5, 13.5, -12, swatch("Glaze", "CHIP 14", CEL.glaze), 0.07),
      ],
    })],
  };
})();
