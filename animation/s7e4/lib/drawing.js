// The drawing. Charcoal on a sheet torn from a pad: a bald man with a big black beard. Turned the other way up it is a woman with an
// enormous head of black hair, a pale comb in it, and drop earrings. Nothing in the film says so.
// drawFace(ctx, w, h): plain 2D canvas, the same sheet for the paper in the witness's hands and for the big one over the line-up.
export const PW = 1000, PH = 1240;
const rngf = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
export function drawFace(g, w, h) {
  const r = rngf(77), K = w / PW; g.save(); g.scale(K, K); const INK = '#1b1715', C = (a) => `rgba(27,23,21,${a})`;
  // the sheet
  g.fillStyle = '#e9dfc9'; g.fillRect(0, 0, PW, PH); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,96,60' : '255,250,238'},${0.05 + 0.09 * r()})`; g.fillRect(r() * PW, r() * PH, 1 + 2 * r(), 1 + 3 * r()); }
  { const e = g.createRadialGradient(PW / 2, PH / 2, PW * 0.45, PW / 2, PH / 2, PW * 0.86); e.addColorStop(0, 'rgba(96,66,30,0)'); e.addColorStop(1, 'rgba(96,66,30,0.34)'); g.fillStyle = e; g.fillRect(0, 0, PW, PH); }
  g.translate(PW / 2, 505); g.lineCap = 'round'; g.lineJoin = 'round';
  const line = (P, wd, a = 0.95, loose = 2.2) => { for (let k = 0; k < 2; k++) { g.strokeStyle = C(k ? a * 0.45 : a); g.lineWidth = k ? wd * 0.55 : wd; g.beginPath(); P.forEach(([x, y], i) => { const X = x + (r() - 0.5) * loose * (1 + k), Y = y + (r() - 0.5) * loose * (1 + k); if (!i) g.moveTo(X, Y); else { const [px, py] = P[i - 1]; g.quadraticCurveTo(px + (r() - 0.5) * loose, py + (r() - 0.5) * loose, (px + X) / 2, (py + Y) / 2); if (i === P.length - 1) g.lineTo(X, Y); } }); g.stroke(); } };
  const arc = (cx, cy, rx, ry, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  // the head: a dome above, or a chin below
  g.fillStyle = 'rgba(250,243,228,0.55)'; g.beginPath(); g.ellipse(0, -95, 216, 262, 0, 0, 7); g.fill();
  line(arc(0, -85, 218, 268, Math.PI * 0.955, Math.PI * 2.045, 40), 9);
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const y = -270 + i * 17, x = 218 * Math.sqrt(Math.max(0, 1 - ((y + 85) / 268) ** 2)); g.strokeStyle = C(0.32); g.lineWidth = 3.4; g.beginPath(); g.moveTo(s * (x - 5), y); g.lineTo(s * (x - 28 - 22 * r()), y + 17 + 8 * r()); g.stroke(); }        // shading down both sides
  // ears; and the small dark drops beside them
  for (const s of [-1, 1]) { g.fillStyle = 'rgba(250,243,228,0.9)'; g.beginPath(); g.ellipse(s * 226, -38, 24, 44, 0, 0, 7); g.fill(); line(arc(s * 226, -38, 24, 44, 0, Math.PI * 2, 20), 7); line([[s * 232, -58], [s * 218, -40], [s * 230, -20]], 4, 0.7);
    line([[s * 230, -82], [s * 231, -100]], 5); g.fillStyle = INK; g.beginPath(); g.moveTo(s * 231, -98); g.bezierCurveTo(s * 252, -118, s * 252, -156, s * 231, -160); g.bezierCurveTo(s * 210, -156, s * 210, -118, s * 231, -98); g.fill(); }
  // the black mass: a beard; or hair
  const edge = [[-214, -6], [-268, 34], [-322, 104], [-352, 196], [-344, 296], [-296, 388], [-214, 452], [-108, 492], [0, 504], [108, 492], [214, 452], [296, 388], [344, 296], [352, 196], [322, 104], [268, 34], [214, -6]], inner = [[196, 34], [172, 92], [128, 112], [84, 96], [40, 82], [0, 94], [-40, 82], [-84, 96], [-128, 112], [-172, 92], [-196, 34]];
  g.fillStyle = INK; g.beginPath(); g.moveTo(...edge[0]); for (let i = 1; i < edge.length; i++) { const [a, b] = edge[i - 1], [c, d] = edge[i], mx = (a + c) / 2, my = (b + d) / 2, l = Math.hypot(mx, my - 170) || 1; g.quadraticCurveTo(mx + mx / l * 34, my + (my - 170) / l * 34, c, d); } for (let i = 0; i < inner.length; i++) { const [c, d] = inner[i], [a, b] = i ? inner[i - 1] : edge[edge.length - 1]; g.quadraticCurveTo((a + c) / 2, (b + d) / 2 + 7, c, d); } g.closePath(); g.fill();
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a0 = 0.05 + i * 0.155, R0 = 150 + 12 * i % 40; g.strokeStyle = `rgba(233,223,201,${0.2 + 0.16 * r()})`; g.lineWidth = 3 + 2 * r(); g.beginPath(); for (let k = 0; k <= 16; k++) { const u = k / 16, a = a0 + 0.22 * Math.sin(u * 5 + i), R = lerp(R0, 330 - 14 * (i % 3), u), x = s * R * Math.cos(a) * 1.0, y = 150 + R * Math.sin(a) * 0.98; if (y > 130 && y < 486) { if (k) g.lineTo(x, y); else g.moveTo(x, y); } } g.stroke(); }                 // strands
  // a pale curve in the black: a mouth; or a comb
  g.fillStyle = '#e9dfc9'; g.beginPath(); g.moveTo(-92, 168); g.quadraticCurveTo(0, 214, 92, 168); g.quadraticCurveTo(66, 222, 0, 226); g.quadraticCurveTo(-66, 222, -92, 168); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-84, 176); g.quadraticCurveTo(0, 222, 84, 176); g.stroke(); for (let i = -4; i <= 4; i++) { g.lineWidth = 3; g.strokeStyle = C(0.6); g.beginPath(); g.moveTo(i * 17, 199 - i * i * 1.1); g.lineTo(i * 17 * 0.96, 222 - i * i * 1.7); g.stroke(); }
  // the eyes, which are eyes either way
  for (const s of [-1, 1]) { const x = s * 90, y = -40; g.fillStyle = '#f7f1e2'; g.beginPath(); g.moveTo(x - 52, y); g.quadraticCurveTo(x, y - 46, x + 52, y); g.quadraticCurveTo(x, y + 46, x - 52, y); g.fill(); line([[x - 54, y + 2], [x - 28, y - 21], [x, y - 25], [x + 28, y - 21], [x + 54, y + 2]], 9); line([[x - 54, y - 2], [x - 28, y + 21], [x, y + 25], [x + 28, y + 21], [x + 54, y - 2]], 8);
    g.fillStyle = INK; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.fillStyle = '#f7f1e2'; g.beginPath(); g.arc(x - 6, y - 6, 4.5, 0, 7); g.arc(x + 6, y + 6, 4.5, 0, 7); g.fill();
    for (let i = 0; i < 9; i++) { const q = -46 + i * 11.5; line([[x + q - 5, -92 + Math.abs(q) * 0.12], [x + q + 11, -116 + Math.abs(q) * 0.1]], 8.5, 0.9, 1.5); }                                                 // brows; or a blush
    line(arc(x, -14, 50, 34, Math.PI * 0.12, Math.PI * 0.88, 14), 6.5, 0.9); }                                                                                                     // bags; or brows
  line([[14, -34], [22, 0], [35, 28], [30, 50], [8, 56], [-14, 55], [-31, 44], [-28, 26]], 8);                                                                                      // a nose; or a curl on the forehead
  for (const e of [-1, 1]) line([[e * 9, -112], [e * 14, -124], [e * 15, -140], [e * 21, -147]], 6.5, 0.85); line(arc(0, -136, 20, 11, Math.PI * 1.15, Math.PI * 1.85, 8), 4, 0.4);                  // two frown lines; or a nose
  // creases on a forehead; or a mouth
  line([[-104, -216], [-70, -224], [-36, -219], [0, -224], [36, -219], [70, -224], [104, -216]], 7.5, 0.95); line([[-52, -203], [-24, -199], [0, -204], [24, -199], [52, -203]], 5.5, 0.6); line([[-60, -246], [-28, -254], [0, -256], [28, -254], [60, -246]], 6, 0.7);
  for (const e of [-1, 1]) { line([[e * 122, -196], [e * 142, -188], [e * 158, -174]], 4.5, 0.45); line([[e * 84, -252], [e * 106, -240], [e * 124, -224]], 4.5, 0.4); } line(arc(0, -302, 54, 13, Math.PI * 0.12, Math.PI * 0.88, 10), 5, 0.5);
  // who drew it
  g.translate(300, 640); g.rotate(-0.06); line([[-40, -34], [-42, 22]], 7); line([[2, -34], [-38, -4], [6, 24]], 7); line([[30, -14], [28, 22]], 7); line([[30, -32], [31, -31]], 8); line([[66, -36], [64, 18], [76, 22]], 7); line([[50, -14], [86, -18]], 6);
  g.restore();
}
const lerp = (a, b, k) => a + (b - a) * k;
