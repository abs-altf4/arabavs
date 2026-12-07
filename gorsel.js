// Çizimler ve grafikler. Hiçbiri marka görseli değildir; her model için temsili yan görünüştür.
const RENK = ["var(--a0)", "var(--a1)", "var(--a2)", "var(--a3)"];

// Araç sola bakar. on/arka: gövde uçları | burun: kaput ucu yüksekliği | cam: [x, y] ön cam dibi
// tavan: [ön x, arka x, y] | son: [x, y] arka camın bittiği yer (sedanda bagaj kapağı)
// r: teker yarıçapı | teker: [ön x, arka x] | kubbe: tek yay tavan | ray: tavan rayı | dodik: çamurluk kaplaması
const BICIM = {
  "T10X":         { on: 20, arka: 302, burun: 62, cam: [90, 52],  tavan: [128, 250, 20], son: [292, 50], r: 22, teker: [76, 246], ray: true, dodik: true },
  "T10F":         { on: 12, arka: 308, burun: 70, cam: [92, 57],  tavan: [140, 200, 28], son: [274, 55], r: 21, teker: [74, 248], kubbe: true },
  "Model Y":      { on: 20, arka: 300, burun: 70, cam: [80, 55],  tavan: [138, 210, 17], son: [282, 51], r: 22, teker: [74, 244], kubbe: true },
  "Seal":         { on: 12, arka: 308, burun: 74, cam: [90, 60],  tavan: [142, 196, 31], son: [272, 58], r: 21, teker: [72, 250], kubbe: true },
  "Renault 5":    { on: 48, arka: 272, burun: 60, cam: [100, 52], tavan: [128, 232, 24], son: [264, 53], r: 21, teker: [90, 232] },
  "Megane":       { on: 30, arka: 290, burun: 66, cam: [90, 54],  tavan: [138, 228, 28], son: [280, 49], r: 23, teker: [78, 240], dodik: true },
  "Inster":       { on: 62, arka: 262, burun: 56, cam: [100, 50], tavan: [118, 236, 19], son: [255, 52], r: 19, teker: [98, 228], ray: true, dodik: true },
  "Kona":         { on: 36, arka: 288, burun: 60, cam: [94, 51],  tavan: [134, 240, 24], son: [280, 49], r: 22, teker: [84, 240], dodik: true },
  "Corolla Cross":{ on: 28, arka: 296, burun: 60, cam: [94, 51],  tavan: [134, 248, 23], son: [288, 50], r: 22, teker: [80, 244], ray: true, dodik: true },
  "Corolla":      { on: 14, arka: 306, burun: 68, cam: [96, 55],  tavan: [138, 202, 28], son: [238, 56], r: 20, teker: [74, 246] },
  "Duster":       { on: 28, arka: 296, burun: 54, cam: [100, 48], tavan: [120, 260, 21], son: [288, 47], r: 23, teker: [80, 244], ray: true, dodik: true },
  "ZS":           { on: 34, arka: 290, burun: 63, cam: [94, 53],  tavan: [134, 240, 25], son: [282, 51], r: 21, teker: [82, 240], ray: true },
  "Tucson":       { on: 18, arka: 304, burun: 57, cam: [94, 49],  tavan: [128, 256, 20], son: [295, 48], r: 23, teker: [76, 248], ray: true, dodik: true },
  "i20":          { on: 42, arka: 278, burun: 69, cam: [98, 56],  tavan: [140, 232, 30], son: [270, 56], r: 20, teker: [88, 232] },
  "Clio":         { on: 40, arka: 280, burun: 70, cam: [102, 57], tavan: [144, 210, 29], son: [272, 55], r: 21, teker: [86, 234], kubbe: true },
  "Egea":         { on: 18, arka: 302, burun: 66, cam: [90, 55],  tavan: [128, 200, 27], son: [236, 53], r: 19, teker: [76, 244] },
  // Gövde kalıpları: "sekil" alanı olan araçlar bunları kullanır
  "hbK":      { on: 48, arka: 274, burun: 66, cam: [102, 54], tavan: [138, 222, 28], son: [264, 53], r: 20, teker: [90, 232] },
  "hb":       { on: 32, arka: 288, burun: 68, cam: [96, 55],  tavan: [138, 230, 29], son: [276, 53], r: 21, teker: [80, 238] },
  "sedan":    { on: 12, arka: 310, burun: 68, cam: [96, 55],  tavan: [138, 206, 28], son: [246, 55], r: 21, teker: [74, 248] },
  "fastback": { on: 12, arka: 308, burun: 71, cam: [92, 57],  tavan: [140, 198, 29], son: [278, 55], r: 21, teker: [74, 248], kubbe: true },
  "suvK":     { on: 38, arka: 284, burun: 59, cam: [96, 50],  tavan: [132, 232, 24], son: [275, 48], r: 22, teker: [84, 238], dodik: true },
  "suv":      { on: 26, arka: 298, burun: 59, cam: [94, 50],  tavan: [132, 238, 23], son: [286, 48], r: 22, teker: [78, 244], ray: true, dodik: true },
  "suvB":     { on: 16, arka: 306, burun: 55, cam: [92, 48],  tavan: [124, 260, 19], son: [297, 46], r: 23, teker: [74, 250], ray: true, dodik: true },
  "suvC":     { on: 24, arka: 300, burun: 62, cam: [90, 52],  tavan: [134, 208, 22], son: [282, 49], r: 22, teker: [78, 244], kubbe: true, dodik: true },
  // İkinci grup
  "EV3":          { on: 36, arka: 288, burun: 58, cam: [90, 49],  tavan: [128, 244, 23], son: [280, 47], r: 22, teker: [82, 240], ray: true, dodik: true },
  "e-C3":         { on: 48, arka: 274, burun: 56, cam: [100, 50], tavan: [128, 238, 22], son: [266, 51], r: 21, teker: [90, 232], dodik: true },
  "Frontera":     { on: 34, arka: 292, burun: 55, cam: [98, 48],  tavan: [122, 258, 20], son: [284, 46], r: 22, teker: [84, 242], ray: true, dodik: true },
  "Corsa":        { on: 38, arka: 282, burun: 68, cam: [96, 55],  tavan: [140, 214, 30], son: [272, 55], r: 21, teker: [84, 236] },
  "Taigo":        { on: 32, arka: 290, burun: 62, cam: [94, 52],  tavan: [134, 204, 26], son: [280, 50], r: 22, teker: [80, 242], ray: true, dodik: true },
  "Golf":         { on: 34, arka: 286, burun: 68, cam: [98, 55],  tavan: [138, 232, 29], son: [274, 54], r: 21, teker: [82, 236] },
  "T-Roc":        { on: 30, arka: 292, burun: 62, cam: [92, 52],  tavan: [134, 218, 25], son: [278, 49], r: 23, teker: [80, 242], dodik: true },
  "Tiguan":       { on: 20, arka: 302, burun: 56, cam: [90, 49],  tavan: [126, 252, 20], son: [293, 47], r: 23, teker: [76, 248], ray: true, dodik: true },
  "Fabia":        { on: 40, arka: 282, burun: 67, cam: [100, 55], tavan: [140, 228, 29], son: [272, 52], r: 20, teker: [86, 234] },
  "Octavia":      { on: 12, arka: 310, burun: 68, cam: [92, 55],  tavan: [134, 204, 27], son: [272, 54], r: 21, teker: [72, 250] },
  "Sandero":      { on: 40, arka: 282, burun: 64, cam: [98, 53],  tavan: [134, 224, 28], son: [270, 52], r: 20, teker: [86, 234] },
  "Jogger":       { on: 20, arka: 304, burun: 62, cam: [86, 52],  tavan: [124, 266, 21], son: [295, 49], r: 21, teker: [72, 250], ray: true, dodik: true },
  "C4":           { on: 26, arka: 294, burun: 66, cam: [90, 54],  tavan: [140, 204, 26], son: [276, 50], r: 22, teker: [78, 242], kubbe: true, dodik: true },
  "C3 Aircross":  { on: 36, arka: 290, burun: 57, cam: [96, 49],  tavan: [124, 254, 21], son: [282, 47], r: 21, teker: [84, 240], ray: true, dodik: true },
  "Mokka":        { on: 40, arka: 282, burun: 60, cam: [100, 51], tavan: [138, 218, 25], son: [270, 49], r: 23, teker: [86, 234], dodik: true },
  "Picanto":      { on: 64, arka: 260, burun: 66, cam: [106, 54], tavan: [134, 224, 27], son: [252, 55], r: 18, teker: [98, 226] },
  "Stonic":       { on: 40, arka: 284, burun: 63, cam: [100, 53], tavan: [140, 224, 28], son: [272, 51], r: 21, teker: [86, 236], ray: true, dodik: true },
  "Sportage":     { on: 20, arka: 302, burun: 59, cam: [92, 50],  tavan: [132, 238, 22], son: [292, 46], r: 23, teker: [76, 248], ray: true, dodik: true },
  "Tiggo 7":      { on: 24, arka: 298, burun: 58, cam: [94, 50],  tavan: [132, 240, 23], son: [286, 49], r: 22, teker: [78, 246], ray: true },
  "Tiggo 8":      { on: 14, arka: 308, burun: 57, cam: [88, 49],  tavan: [124, 268, 21], son: [299, 47], r: 22, teker: [70, 252], ray: true },
};

function arabaCiz(a) {
  // Uzun ad önce gelir: "Corolla Cross", "Corolla"dan önce eşleşir
  const b = BICIM[a.sekil] || BICIM[Object.keys(BICIM).find(k => a.ad.includes(k))] || BICIM["T10X"];
  const { on, arka, burun, r } = b;
  const [cx, cy] = b.cam, [t1, t2, ty] = b.tavan, [sx, sy] = b.son;
  const yer = 113, mil = yer - r, etek = mil + 2;

  const tavan = b.kubbe
    ? `C ${cx + 40} ${ty - 1}, ${t2} ${ty - 5}, ${sx} ${sy}`
    : `L ${t1 - 10} ${ty + 7} Q ${t1} ${ty} ${t1 + 14} ${ty} L ${t2 - 12} ${ty} Q ${t2} ${ty} ${t2 + 8} ${ty + 6} L ${sx} ${sy}`;
  const govde = `M ${on + 3} ${etek} Q ${on - 2} ${etek - 10} ${on} ${burun + 9} Q ${on + 2} ${burun} ${on + 18} ${burun - 3} L ${cx} ${cy}
    ${tavan} L ${arka - 7} ${sy + 4} Q ${arka} ${sy + 7} ${arka} ${sy + 18} L ${arka - 2} ${etek} Z`;

  const alt = cy - 3, ust = ty + (b.kubbe ? 9 : 6), orta = Math.round((t1 + t2) / 2) + 4;
  const arkaKose = Math.min(sx - 10, t2 + 34);
  const cam = `M ${cx + 12} ${alt} L ${t1 + 5} ${ust} L ${orta - 4} ${b.kubbe ? ust - 3 : ust} L ${orta - 4} ${alt} Z
    M ${orta + 3} ${b.kubbe ? ust - 3 : ust} L ${t2 - 3} ${ust + (b.kubbe ? 1 : 0)} L ${arkaKose} ${alt} L ${orta + 3} ${alt} Z`;

  const teker = x => `<circle class="teker" cx="${x}" cy="${mil}" r="${r}"/><g class="jant"><circle cx="${x}" cy="${mil}" r="${r - 9}" fill="none"/>
    <path d="M${x - r + 9} ${mil} H${x + r - 9} M${x} ${mil - r + 9} V${mil + r - 9}"/></g>`;
  const kemer = x => `<path class="cizgi kalin" d="M ${x - r - 7} ${etek} A ${r + 7} ${r + 7} 0 0 1 ${x + r + 7} ${etek}"/>`;

  return `<svg class="araba" viewBox="0 0 320 118" aria-hidden="true">
    <path class="govde" d="${govde}"/><path class="cam" d="${cam}"/>
    ${b.ray ? `<path class="cizgi kalin" d="M ${t1 + 10} ${ty - 4} H ${t2 - 8}"/>` : ""}
    <path class="cizgi" d="M ${on + 20} ${cy + 10} L ${arka - 16} ${sy + 12} M ${orta} ${alt + 5} V ${etek - 6}"/>
    ${b.dodik ? b.teker.map(kemer).join("") : ""}
    <ellipse class="far" cx="${on + 9}" cy="${burun + 6}" rx="7" ry="3"/>
    <rect class="stop" x="${arka - 8}" y="${sy + 10}" width="7" height="5" rx="2"/>
    ${b.teker.map(teker).join("")}</svg>`;
}

// 0'dan 5. yıla birikimli maliyet çizgileri. seriler: [{ad, degerler}]
function cizgiGrafik(seriler) {
  const [G, Y, sol, sag, ust, alt] = [720, 320, 62, 16, 14, 30];
  // Üst sınır 100 binin dört katına yuvarlanır; eksen etiketleri düzgün çıkar
  const enCok = Math.ceil(Math.max(...seriler.flatMap(s => s.degerler), 1) / 400000) * 400000;
  const x = i => sol + i * (G - sol - sag) / 5;
  const y = v => Y - alt - v / enCok * (Y - ust - alt);
  let svg = `<svg class="grafik-svg" viewBox="0 0 ${G} ${Y}" role="img" aria-label="Yıllara göre birikimli maliyet">`;
  for (let k = 0; k <= 4; k++) {
    const v = enCok * k / 4;
    svg += `<path class="eksen" d="M${sol} ${y(v)} H${G - sag}"/><text x="${sol - 8}" y="${y(v) + 4}" text-anchor="end">${(v / 1000).toFixed(0)} bin</text>`;
  }
  for (let i = 0; i <= 5; i++) svg += `<text x="${x(i)}" y="${Y - 8}" text-anchor="${i === 5 ? "end" : "middle"}">${i ? i + ". yıl" : "Bugün"}</text>`;
  seriler.forEach((s, n) => {
    svg += `<polyline fill="none" style="stroke:${RENK[n]}" stroke-width="3" stroke-linejoin="round" points="${s.degerler.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/>`;
    s.degerler.forEach((v, i) => svg += `<circle cx="${x(i)}" cy="${y(v)}" r="5" style="fill:${RENK[n]}"><title>${s.ad}, ${i}. yıl: ${Math.round(v).toLocaleString("tr-TR")} TL</title></circle>`);
  });
  return svg + `</svg><div class="lejant">${seriler.map((s, n) => `<span><i style="background:${RENK[n]}"></i>${s.ad}</span>`).join("")}</div>`;
}

// eksenler: ["Bagaj", ...] | seriler: [{ad, degerler: 0-1 arası}]
function radarGrafik(eksenler, seriler) {
  const [mx, my, r] = [260, 190, 140];
  const nokta = (i, o) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / eksenler.length;
    return [mx + Math.cos(a) * r * o, my + Math.sin(a) * r * o];
  };
  const cokgen = degerler => degerler.map((d, i) => nokta(i, d).join(",")).join(" ");
  let svg = `<svg class="grafik-svg" viewBox="0 0 520 380" role="img" aria-label="Özellik karşılaştırma radarı">`;
  [0.25, 0.5, 0.75, 1].forEach(o => svg += `<polygon class="eksen" points="${cokgen(eksenler.map(() => o))}"/>`);
  eksenler.forEach((ad, i) => {
    const [x, y] = nokta(i, 1.16);
    svg += `<path class="eksen" d="M${mx} ${my} L${nokta(i, 1).join(" ")}"/><text x="${x}" y="${y + 4}" text-anchor="middle">${ad}</text>`;
  });
  seriler.forEach((s, n) => svg += `<polygon points="${cokgen(s.degerler.map(d => 0.12 + d * 0.88))}" style="fill:${RENK[n]};fill-opacity:.16;stroke:${RENK[n]}" stroke-width="2.5"><title>${s.ad}</title></polygon>`);
  return svg + `</svg><div class="lejant" style="justify-content:center">${seriler.map((s, n) => `<span><i style="background:${RENK[n]}"></i>${s.ad}</span>`).join("")}</div>`;
}

// Büyük rakamı eski değerinden yenisine sayar
let sayacKare, sonSayi = 0;
function say(el, hedef, yaz) {
  cancelAnimationFrame(sayacKare);
  const bas = sonSayi, t0 = performance.now();
  sonSayi = hedef;
  el.textContent = yaz(hedef);
  if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches || bas === hedef) return;
  const adim = t => {
    const o = Math.min(1, Math.max(0, (t - t0) / 700));
    el.textContent = yaz(bas + (hedef - bas) * (1 - (1 - o) ** 3));
    if (o < 1) sayacKare = requestAnimationFrame(adim);
  };
  sayacKare = requestAnimationFrame(adim);
}
