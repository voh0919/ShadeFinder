/* Colour maths: sRGB → Lab, CIEDE2000, friendly names, palette extraction. */
(function (g) {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  function rgbToLab([r, gr, b]) {
    const R = lin(r), G = lin(gr), B = lin(b);
    let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
    let y = (R * 0.2126 + G * 0.7152 + B * 0.0722);
    let z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
    const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
    x = f(x); y = f(y); z = f(z);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  function deltaE00([L1, a1, b1], [L2, a2, b2]) {
    const rad = Math.PI / 180, deg = 180 / Math.PI;
    const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cb = (C1 + C2) / 2;
    const G = 0.5 * (1 - Math.sqrt(Math.pow(Cb, 7) / (Math.pow(Cb, 7) + Math.pow(25, 7))));
    const a1p = a1 * (1 + G), a2p = a2 * (1 + G);
    const C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
    const h = (a, b) => { if (a === 0 && b === 0) return 0; const v = Math.atan2(b, a) * deg; return v < 0 ? v + 360 : v; };
    const h1p = h(a1p, b1), h2p = h(a2p, b2);
    const dLp = L2 - L1, dCp = C2p - C1p;
    let dhp = 0;
    if (C1p * C2p !== 0) { dhp = h2p - h1p; if (dhp > 180) dhp -= 360; else if (dhp < -180) dhp += 360; }
    const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(dhp * rad / 2);
    const Lbp = (L1 + L2) / 2, Cbp = (C1p + C2p) / 2;
    let hbp = h1p + h2p;
    if (C1p * C2p !== 0) { if (Math.abs(h1p - h2p) > 180) hbp += (hbp < 360 ? 360 : -360); hbp /= 2; }
    const T = 1 - 0.17 * Math.cos((hbp - 30) * rad) + 0.24 * Math.cos(2 * hbp * rad) + 0.32 * Math.cos((3 * hbp + 6) * rad) - 0.2 * Math.cos((4 * hbp - 63) * rad);
    const dTheta = 30 * Math.exp(-Math.pow((hbp - 275) / 25, 2));
    const Rc = 2 * Math.sqrt(Math.pow(Cbp, 7) / (Math.pow(Cbp, 7) + Math.pow(25, 7)));
    const Sl = 1 + (0.015 * Math.pow(Lbp - 50, 2)) / Math.sqrt(20 + Math.pow(Lbp - 50, 2));
    const Sc = 1 + 0.045 * Cbp, Sh = 1 + 0.015 * Cbp * T;
    const Rt = -Math.sin(2 * dTheta * rad) * Rc;
    return Math.sqrt(Math.pow(dLp / Sl, 2) + Math.pow(dCp / Sc, 2) + Math.pow(dHp / Sh, 2) + Rt * (dCp / Sc) * (dHp / Sh));
  }
  const hexToRgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const rgbToHex = rgb => '#' + rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

  /* A plain-language name like "Soft rose" or "Deep berry". */
  function nameOf(rgb) {
    const [L, a, b] = rgbToLab(rgb), C = Math.hypot(a, b);
    let hue = Math.atan2(b, a) * 180 / Math.PI; if (hue < 0) hue += 360;
    if (C < 7) return L > 90 ? 'Soft white' : L > 70 ? 'Pale grey' : L > 45 ? 'Stone grey' : L > 22 ? 'Charcoal' : 'Ink black';
    let fam;
    const skinish = hue > 45 && hue < 80 && C < 30;
    if (skinish) fam = L > 72 ? 'nude' : L > 55 ? 'beige' : L > 38 ? 'tan' : 'cocoa';
    else if (hue < 12 || hue >= 350) fam = C > 45 ? 'red' : 'rose';
    else if (hue < 28) fam = L > 62 ? (C < 32 ? 'pink' : 'coral') : C < 36 ? 'rose' : C > 45 ? 'red' : 'brick';
    else if (hue < 50 && C < 34) fam = L > 74 ? 'nude' : L > 52 ? 'rose' : L > 36 ? 'mocha' : 'cocoa';
    else if (hue < 45) fam = C > 50 && L < 60 ? 'red' : L > 58 && C > 40 ? 'coral' : L > 65 ? 'peach' : L > 40 ? 'terracotta' : 'brown';
    else if (hue < 75) fam = L > 70 ? 'peach' : C > 45 ? 'orange' : 'caramel';
    else if (hue < 100) fam = L < 38 ? 'olive' : C > 40 ? 'gold' : 'sand';
    else if (hue < 140) fam = L > 60 ? 'sage' : 'olive';
    else if (hue < 200) fam = C > 30 ? 'green' : 'sage';
    else if (hue < 245) fam = 'teal';
    else if (hue < 290) fam = L > 45 ? 'blue' : 'navy';
    else if (hue < 320) fam = L > 62 ? 'lilac' : C > 40 ? 'violet' : 'plum';
    else fam = L > 70 ? 'pink' : C > 50 ? (L > 50 ? 'fuchsia' : 'berry') : L > 50 ? 'mauve' : 'berry';
    if (hue >= 0 && hue < 12 && L < 35) fam = 'wine';
    const tone = L > 82 ? 'Pale' : L > 68 ? 'Soft' : L > 48 ? (C > 50 ? 'Bright' : 'Dusty') : L > 30 ? 'Deep' : 'Dark';
    return tone + ' ' + fam;
  }

  /* Main colours of an image: k-means in Lab on a downscaled copy. */
  function palette(imgData, k = 6) {
    const px = [], d = imgData.data;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; px.push(rgbToLab([d[i], d[i + 1], d[i + 2]])); }
    if (!px.length) return [];
    let cs = []; for (let i = 0; i < k; i++) cs.push(px[Math.floor((i + 0.5) * px.length / k)].slice());
    let asg = new Array(px.length).fill(0);
    for (let it = 0; it < 12; it++) {
      for (let i = 0; i < px.length; i++) { let best = 0, bd = 1e9; for (let j = 0; j < k; j++) { const q = cs[j], dd = (px[i][0] - q[0]) ** 2 + (px[i][1] - q[1]) ** 2 + (px[i][2] - q[2]) ** 2; if (dd < bd) { bd = dd; best = j; } } asg[i] = best; }
      const sum = cs.map(() => [0, 0, 0, 0]);
      px.forEach((p, i) => { const s = sum[asg[i]]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
      cs = cs.map((c, j) => sum[j][3] ? [sum[j][0] / sum[j][3], sum[j][1] / sum[j][3], sum[j][2] / sum[j][3]] : c);
    }
    // representative real pixel nearest each centre, by population
    const counts = cs.map(() => 0); asg.forEach(a => counts[a]++);
    const reps = cs.map((c, j) => { let best = null, bd = 1e9; for (let i = 0; i < px.length; i++) if (asg[i] === j) { const p = px[i], dd = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (dd < bd) { bd = dd; best = i; } } return { i: best, n: counts[j] }; });
    const rgbs = [];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] >= 200) rgbs.push([d[i], d[i + 1], d[i + 2]]);
    return reps.filter(r => r.i !== null).sort((x, y) => y.n - x.n).map(r => rgbs[r.i])
      .filter((c, i, arr) => arr.slice(0, i).every(o => deltaE00(rgbToLab(o), rgbToLab(c)) > 8));
  }

  g.Color = { rgbToLab, deltaE00, hexToRgb, rgbToHex, nameOf, palette };
})(window);
