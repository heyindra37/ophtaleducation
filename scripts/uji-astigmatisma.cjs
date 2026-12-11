// Uji mandiri arah silinder pada simulator kelainan refraksi.
// Membandingkan fungsi optik di assets/lessons/kelainan-refraksi.html dengan
// (1) model penelusuran sinar lewat pupil dan (2) aturan x30 kipas astigmat.
// Jalankan: npm run test:astigmatisma
// Model optik independen: penelusuran sinar geometrik lewat pupil.
// Resep TABO (sudut dilihat pemeriksa yang menghadap pasien, berlawanan arah jarum jam dari kanan pemeriksa).
// Galat refraksi per meridian (konvensi lensa koreksi): meridian aksis A = S, meridian A+90 = S+C.
// Defokus retina untuk sinar yang masuk di titik pupil rho: e = (P - a·I) rho, P = matriks daya galat.
// Arah sebaran titik (PSF) = vektor eigen dengan |nilai eigen| terbesar.
function psfOrientationPatientView(S, C, A, accommodation) {
  const r = A * Math.PI / 180;
  const u1 = [Math.cos(r), Math.sin(r)], u2 = [-Math.sin(r), Math.cos(r)];
  const E1 = S - accommodation, E2 = S + C - accommodation;
  // sampling pupil lingkaran, hitung kovarians titik jatuh sinar
  let sxx = 0, syy = 0, sxy = 0, n = 0;
  for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) {
    const px = i / 20, py = j / 20; if (px * px + py * py > 1) continue;
    const p1 = px * u1[0] + py * u1[1], p2 = px * u2[0] + py * u2[1];
    const ex = E1 * p1 * u1[0] + E2 * p2 * u2[0];
    const ey = E1 * p1 * u1[1] + E2 * p2 * u2[1];
    sxx += ex * ex; syy += ey * ey; sxy += ex * ey; n++;
  }
  sxx /= n; syy /= n; sxy /= n;
  const thetaExaminer = 0.5 * Math.atan2(2 * sxy, sxx - syy) * 180 / Math.PI; // sumbu panjang, bingkai pemeriksa
  const elong = Math.sqrt(((sxx + syy) / 2 + Math.hypot((sxx - syy) / 2, sxy)) / Math.max(1e-9, (sxx + syy) / 2 - Math.hypot((sxx - syy) / 2, sxy)));
  // Pasien melihat dari belakang lensa: cermin kiri-kanan -> sudut 180 - theta
  return { deg: mod180(180 - thetaExaminer), elong };
}
function mod180(d) { return ((d % 180) + 180) % 180; }
function angDiff(a, b) { const d = Math.abs(mod180(a) - mod180(b)); return Math.min(d, 180 - d); }
const fs = require('fs');
const html = fs.readFileSync(require('path').join(__dirname, '..', 'assets/lessons/kelainan-refraksi.html'), 'utf8');
const block = html.slice(html.indexOf('/* OPTIK-MURNI-MULAI'), html.indexOf('/* OPTIK-MURNI-SELESAI */'));
const lib = new Function(block.replace(/^\/\*[\s\S]*?\*\//, '') + '; return { farBlurFor, nearBlurFor, astigmatismOptics, smearCanvasVector };')();
const canvasToPatientDeg = v => mod180(Math.atan2(-v.y, v.x) * 180 / Math.PI);
const impl = (S, C, A, dist) => { const o = lib.astigmatismOptics(S, C, A)[dist]; const v = lib.smearCanvasVector(o.len, o.meridian); return { deg: canvasToPatientDeg(v), len: o.len, iso: o.iso }; };

let pass = 0, fail = 0;
function check(label, S, C, A, dist, accom) {
  const phys = psfOrientationPatientView(S + (dist === 'near' ? 2.5 : 0), C, A, accom);
  const got = impl(S, C, A, dist);
  const ok = angDiff(phys.deg, got.deg) < 1;
  ok ? pass++ : fail++;
  if (!ok || process.env.VERBOSE) console.log((ok ? 'LULUS ' : 'GAGAL ') + label.padEnd(44), `fisika ${phys.deg.toFixed(0)}°`.padEnd(12), `kode ${got.deg.toFixed(0)}°`);
}
const axes = []; for (let A = 0; A <= 180; A += 5) axes.push(A);
// 1. Silinder miopia sederhana & miopia kompositus, lihat jauh (mata miopia tidak berakomodasi)
for (const [S, C] of [[0, -0.5], [0, -1.5], [0, -4], [-1, -0.75], [-3, -1.5], [-8, -2], [-20, -4]])
  for (const A of axes) check(`jauh  Sph ${S} Cyl ${C} x ${A}`, S, C, A, 'far', 0);
// 2. Silinder hipermetropia kompositus, lihat jauh: mata berakomodasi menjernihkan meridian yang plus-nya lebih kecil
for (const [S, C] of [[3, -1.5], [6, -2], [10, -4]])
  for (const A of axes) check(`jauh  Sph +${S} Cyl ${C} x ${A}`, S, C, A, 'far', Math.max(0, S + C));
// 3. Bacaan dekat (40 cm, kebutuhan 2.50 D), hipermetropia kompositus tanpa cadangan akomodasi (asumsi model asli)
for (const [S, C] of [[2, -1], [4, -2], [10, -3]])
  for (const A of axes) check(`dekat Sph +${S} Cyl ${C} x ${A}`, S, C, A, 'near', 0);
// 4. Bacaan dekat, silinder miopia sederhana: mata berakomodasi memfokuskan meridian aksis (asumsi)
for (const A of axes) check(`dekat Sph 0 Cyl -1.5 x ${A}`, 0, -1.5, A, 'near', 2.5);

console.log('\nAturan x30 kipas astigmat (StatPearls), pasien di-fog:');
for (let h = 1; h <= 6; h++) {
  const A = h * 30, line = mod180(90 - 30 * h), got = impl(-0.5, -1.5, A, 'far').deg;
  const ok = angDiff(got, line) < 1; ok ? pass++ : fail++;
  console.log(`  jam ${h}-${h + 6} tertajam (garis ${line}°) -> aksis ${A}°: coretan kode ${got.toFixed(0)}° ${ok ? 'LULUS' : 'GAGAL'}`);
}
console.log('\nSilinder campuran (Sph +1 Cyl -2 x 90), jauh, tanpa akomodasi -> fisika elongasi', psfOrientationPatientView(1, -2, 90, 0).elong.toFixed(2), '(1.00 = bulat, arah tidak tertentu); kode memilih', impl(1, -2, 90, 'far').deg.toFixed(0) + '°');
console.log('Silinder campuran dengan akomodasi 1 D (meridian plus dijernihkan) -> fisika', psfOrientationPatientView(1, -2, 90, 1).deg.toFixed(0) + '°');
console.log('\nPanjang coretan tetap sebanding |Cyl|:', [-0.5, -1, -1.5, -2, -3, -4].map(c => `${c}:${impl(0, c, 90, 'far').len.toFixed(1)}px`).join('  '));
console.log(`\nTOTAL: ${pass} lulus, ${fail} gagal`);
if (fail) process.exit(1);
