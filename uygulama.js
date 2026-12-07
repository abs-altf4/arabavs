const $ = id => document.getElementById(id);
const tl = n => Math.round(n).toLocaleString("tr-TR") + " TL";
const sayi = id => Math.max(0, Number($(id).value) || 0);
const KALEMLER = [["enerji", "Yakıt / şarj", "#2f7de1"], ["mtv", "MTV", "#e08a1e"], ["trafik", "Trafik sigortası", "#2a9d6f"], ["kasko", "Kasko", "#9b59b6"]];
const ALANLAR = [["fiyat", "Fiyat (TL)"], ["guc", ""], ["tuketim", ""], ["trafik", "Trafik (TL/yıl)"], ["kasko", "Kasko (TL/yıl)"], ["halka", "İstasyon (TL/kWh)"]];
const bul = ad => ({ ...ARACLAR.find(a => a.ad === ad) });

// Seçili araçlar; her biri ARACLAR'daki kaydın düzenlenebilir kopyası
let secili = [bul("Togg T10X V2 Uzun Menzil"), bul("Tesla Model Y Standart")];

// İki adımlı seçim: önce marka, sonra o markanın modelleri
const markaSecenekleri = seciliMarka => [...new Set(ARACLAR.map(a => a.marka))].sort((a, b) => a.localeCompare(b, "tr"))
  .map(m => `<option ${m === seciliMarka ? "selected" : ""} ${ARACLAR.some(a => a.marka === m && a.uygun) ? "" : "disabled"}>${m}</option>`).join("");
const modelSecenekleri = arac => ARACLAR.map((a, j) => a.marka !== arac.marka ? "" :
  `<option value="${j}" ${a.ad === arac.ad ? "selected" : ""} ${a.uygun ? "" : "disabled"}>${a.ad.slice(a.marka.length + 1)} · ${a.uygun ? tl(a.fiyat) : "istenen donanım yok"}</option>`).join("");

function mtv(a) {
  const sinir = a.tip === "ev" ? MTV_EV.map(r => r[0]) : CC_SINIR;
  const satirlar = MTV_EV[sinir.findIndex(s => a.guc <= s)][1];
  const tasitDegeri = a.fiyat / (1.2 * (1 + a.otv)); // KDV ve ÖTV çıkarılır
  let tutar = satirlar.find(s => tasitDegeri <= s[0])[1];
  if (a.tip === "benzin") tutar *= 4;
  return $("mtv27").checked ? tutar * (1 + MTV_2027_ARTIS) : tutar;
}

function hesapla(a, evOran = Math.min(100, sayi("ev")) / 100) {
  const miktar = sayi("km") / 100 * a.tuketim * (1 + sayi("pay") / 100);
  const birim = a.tip === "ev" ? evOran * sayi("evFiyat") + (1 - evOran) * a.halka : sayi("benzin");
  const k = { enerji: miktar * birim, mtv: mtv(a), trafik: a.trafik, kasko: a.kasko };
  k.toplam = k.enerji + k.mtv + k.trafik + k.kasko;
  return k;
}

function taksit(anapara, aylikFaiz, ay) {
  if (!anapara || !ay) return 0;
  return aylikFaiz ? anapara * aylikFaiz / (1 - (1 + aylikFaiz) ** -ay) : anapara / ay;
}

function kredi(a) {
  const tablo = a.yerli && a.tip === "ev" ? BDDK_YERLI_EV : BDDK_GENEL;
  const [, oran, azamiVade] = $("bddk").checked ? tablo.find(s => a.fiyat <= s[0]) : [Infinity, 1, 48];
  const istenen = Math.max(0, a.fiyat - sayi("pesinat"));
  const tutar = Math.min(istenen, a.fiyat * oran);
  const vade = Math.min(Math.round(sayi("vade")), azamiVade);
  const kamp = $("kampanya").checked && a.kampanya && vade ? a.kampanya : null;
  const faizsiz = kamp ? Math.min(tutar, kamp.tutar) : 0;
  const faizsizTaksit = kamp ? faizsiz / kamp.ay : 0;
  // KKDF + BSMV: faizin %30'u
  const faizliTaksit = taksit(tutar - faizsiz, sayi("faiz") / 100 * 1.3, vade);
  const odeme = faizliTaksit * vade + faizsiz;
  return {
    tutar, vade, oran, azamiVade, faizliTaksit, faizsizTaksit,
    pesin: a.fiyat - tutar, ilkTaksit: faizliTaksit + faizsizTaksit,
    maliyet: Math.max(0, odeme - tutar), toplam: a.fiyat - tutar + odeme,
  };
}

const yakitAdi = a => a.tip === "ev" ? "Elektrik" : a.hibrit ? "Hibrit" : "Benzin";

function aracKartlari() {
  $("araclar").innerHTML = secili.map((a, i) => `
    <div class="arac" style="--renk:${RENK[i]}">
      ${secili.length > 2 ? `<button type="button" class="kaldir" data-sil="${i}" aria-label="${a.ad} aracını kaldır">×</button>` : ""}
      <div class="cizim">${arabaCiz(a)}</div>
      <div class="secim">
        <select data-marka="${i}" aria-label="Araç ${i + 1} markası">${markaSecenekleri(a.marka)}</select>
        <select data-i="${i}" aria-label="Araç ${i + 1} modeli">${modelSecenekleri(a)}</select>
      </div>
      ${paketAlani(a, i)}
      <div class="fiyat" data-fiyat="${i}">${fiyatHtml(a)}</div>
      <div class="cipler">
        <span class="cip ana">${yakitAdi(a)}</span><span class="cip">${a.govde}</span>
        ${a.menzil ? `<span class="cip">${a.menzil} km menzil</span>` : ""}
        ${a.hiz ? `<span class="cip">0-100: ${a.hiz} sn</span>` : ""}
      </div>
      <details>
        <summary>Değerleri düzenle</summary>
        <div class="alanlar">
          ${ALANLAR.filter(([k]) => k !== "halka" || a.tip === "ev").map(([k, etiket]) => {
            if (k === "guc") etiket = a.tip === "ev" ? "Motor gücü (kW)" : "Motor hacmi (cm³)";
            if (k === "tuketim") etiket = a.tip === "ev" ? "kWh / 100 km" : "Litre / 100 km";
            return `<label>${etiket}<input type="number" min="0" step="any" data-i="${i}" data-k="${k}" value="${a[k]}"></label>`;
          }).join("")}
        </div>
      </details>
    </div>`).join("");
  $("ekle").hidden = secili.length >= 4;
}

const basliklar = () => `<tr><th></th>${secili.map((a, i) => `<th><span class="nokta" style="background:${RENK[i]}"></span>${a.ad}</th>`).join("")}</tr>`;
const satirYap = (ad, hucreler, sinif = "") => `<tr class="${sinif}"><td>${ad}</td>${hucreler.map(h => `<td>${h}</td>`).join("")}</tr>`;

function masrafPaneli() {
  const h = secili.map(a => hesapla(a));
  const enBuyuk = Math.max(...h.map(x => x.toplam), 1);
  const sirali = h.map((x, i) => [x.toplam, i]).sort((a, b) => a[0] - b[0]);
  const fark = sirali[1][0] - sirali[0][0];
  $("sonuc").textContent = fark < 1
    ? "En ucuz iki aracın yıllık masrafı eşit."
    : `${secili[sirali[0][1]].ad}, en yakın rakibinden yılda ${tl(fark)} daha az masraflı.`;
  $("grafik").innerHTML = h.map((x, i) => `
    <div class="yaris">
      <div><span><span class="nokta" style="background:${RENK[i]}"></span>${secili[i].ad}</span><span>${tl(x.toplam)}</span></div>
      <div class="cubuk">${KALEMLER.map(([k, ad, renk]) => `<div style="width:${x[k] / enBuyuk * 100}%;background:${renk}" title="${ad}: ${tl(x[k])}"></div>`).join("")}</div>
    </div>`).join("");
  $("tablo").innerHTML = basliklar()
    + KALEMLER.map(([k, ad]) => satirYap(ad, h.map(x => tl(x[k])))).join("")
    + satirYap("Yıllık toplam", h.map(x => tl(x.toplam)), "toplam")
    + satirYap("Aylık ortalama", h.map(x => tl(x.toplam / 12)))
    + satirYap("Alış fiyatı", secili.map(a => tl(a.fiyat)))
    + satirYap("5 yıl: alış + masraf", h.map((x, i) => tl(secili[i].fiyat + 5 * x.toplam)), "toplam");
}

function krediPaneli() {
  const k = secili.map(kredi);
  $("krediTablo").innerHTML = basliklar()
    + satirYap("Yasal sınır", k.map(x => !$("bddk").checked ? "Uygulanmıyor" : x.oran ?`%${x.oran * 100}, ${x.azamiVade} ay` : "Kredi verilmiyor"))
    + satirYap("Kredi tutarı", k.map(x => tl(x.tutar)))
    + satirYap("Gereken peşinat", k.map(x => tl(x.pesin)))
    + satirYap("Vade", k.map(x => x.tutar ? `${x.vade} ay` : "-"))
    + satirYap("İlk ay taksiti", k.map(x => x.tutar ? tl(x.ilkTaksit) : "-"), "toplam")
    + satirYap("Kampanya bitince taksit", k.map(x => x.faizsizTaksit && x.vade > 10 ? tl(x.faizliTaksit) : "-"))
    + satirYap("Faiz + vergi maliyeti", k.map(x => tl(x.maliyet)))
    + satirYap("Araca toplam ödeme", k.map(x => tl(x.toplam)), "toplam")
    + satirYap("Aylık yük (taksit + masraf)", k.map((x, i) => x.tutar ? tl(x.ilkTaksit + hesapla(secili[i]).toplam / 12) : "-"));
}

function ozellikPaneli() {
  // [etiket, alan, birim, iyi yön: 1 büyük iyi, -1 küçük iyi]
  const SATIRLAR = [["Gövde", "govde"], ["Menzil (WLTP)", "menzil", " km", 1], ["Batarya", "batarya", " kWh", 1],
    ["Hızlı şarj süresi", "dc", " dk", -1], ["Bagaj", "bagaj", " L", 1], ["0-100 km/s", "hiz", " sn", -1],
    ["Euro NCAP", "ncap", " yıldız", 1], ["Garanti", "garanti"]];
  $("ozellikTablo").innerHTML = basliklar()
    + satirYap("Yakıt tipi", secili.map(yakitAdi))
    + SATIRLAR.map(([etiket, alan, birim = "", yon]) => {
      const degerler = secili.map(a => a[alan]).filter(v => v != null);
      const enIyi = yon && degerler.length > 1 ? Math[yon > 0 ? "max" : "min"](...degerler) : null;
      return satirYap(etiket, secili.map(a => a[alan] == null ? "-" : `${a[alan]}${birim}${a[alan] === enIyi ? " ★" : ""}`));
    }).join("");
}

function anketPaneli() {
  const sarj = $("sarjVar").value === "evet";
  const uzun = Number($("uzunYol").value);
  const oncelik = $("oncelik").value;
  const adaylar = ARACLAR.filter(a => a.uygun && a.fiyat <= sayi("butce") && (!$("govde").value || a.govde === $("govde").value));
  if (!adaylar.length) { $("oneriler").innerHTML = `<p class="sonuc">Bu bütçe, gövde tipi ve donanım isteklerine uyan araç yok.</p>`; return; }
  const masraf = a => hesapla(a, sarj ? 0.85 : 0).toplam;
  // Her ölçüt 0-1 arasına çekilir
  const olcek = (deger, f, yon) => {
    const hepsi = adaylar.map(f).filter(v => v != null);
    const [az, cok] = [Math.min(...hepsi), Math.max(...hepsi)];
    if (deger == null) return 0;
    if (az === cok) return 1;
    return yon > 0 ? (deger - az) / (cok - az) : (cok - deger) / (cok - az);
  };
  const OLCUT = { masraf: [masraf, -1], bagaj: [a => a.bagaj, 1], hiz: [a => a.hiz, -1], ncap: [a => a.ncap, 1] };
  const puanla = a => {
    const [f, yon] = OLCUT[oncelik];
    let puan = 3 * olcek(f(a), f, yon) + olcek(masraf(a), masraf, -1);
    // Uzun yolda kısa menzil, şarj imkânı yoksa elektrik dezavantaj
    if (a.tip === "ev") puan -= uzun * Math.max(0, 500 - a.menzil) / 200 + (sarj ? 0 : 1.5);
    return puan;
  };
  $("oneriler").innerHTML = adaylar.map(a => [puanla(a), a]).sort((x, y) => y[0] - x[0]).slice(0, 3).map(([, a], n) => `
    <div class="oneri">
      ${arabaCiz(a)}
      <h3>${n + 1}. ${a.ad}</h3>
      ${oneriPaketi(a)}
      <p>${tl(a.fiyat)} · yıllık masraf ${tl(masraf(a))} · ${a.bagaj ? `bagaj ${a.bagaj} L` : "bagaj bilgisi yok"}${a.menzil ? ` · menzil ${a.menzil} km` : ""}${a.ncap ? ` · NCAP ${a.ncap} yıldız` : ""}</p>
      <div class="satir"><button type="button" class="hap" data-karsilastir="${ARACLAR.indexOf(a)}">Karşılaştırmaya ekle</button></div>
    </div>`).join("");
}

// 5 yıllık sahiplik: değer kaybı + (yıllık masraf + bakım) birikimli
function sahiplik(a) {
  const ev = a.tip === "ev";
  const yillik = hesapla(a).toplam + sayi(ev ? "bakimEv" : "bakimBenzin");
  const kalan = yil => a.fiyat * (1 - Math.min(100, sayi(ev ? "kayipEv" : "kayipBenzin")) / 100) ** yil;
  return {
    degerler: [0, 1, 2, 3, 4, 5].map(y => a.fiyat - kalan(y) + y * yillik),
    kayip: a.fiyat - kalan(5), gider: 5 * yillik, satis: kalan(5),
  };
}

function sahipPaneli() {
  const s = secili.map(sahiplik);
  const sirali = s.map((x, i) => [x.degerler[5], i]).sort((a, b) => a[0] - b[0]);
  const km = sayi("km") * 5;
  $("sahipSonuc").textContent = `5 yılda en ucuza gelen: ${secili[sirali[0][1]].ad}. İkinciyle fark ${tl(sirali[1][0] - sirali[0][0])}.`;
  $("sahipGrafik").innerHTML = cizgiGrafik(s.map((x, i) => ({ ad: secili[i].ad, degerler: x.degerler })));
  $("sahipTablo").innerHTML = basliklar()
    + satirYap("Alış fiyatı", secili.map(a => tl(a.fiyat)))
    + satirYap("5. yıl tahmini satış değeri", s.map(x => tl(x.satis)))
    + satirYap("Değer kaybı", s.map(x => tl(x.kayip)))
    + satirYap("5 yıllık masraf + bakım", s.map(x => tl(x.gider)))
    + satirYap("Gerçek maliyet", s.map(x => tl(x.degerler[5])), "toplam")
    + satirYap("Kilometre başına", s.map(x => km ? `${(x.degerler[5] / km).toLocaleString("tr-TR", { maximumFractionDigits: 2 })} TL` : "-"));
}

function radarPaneli() {
  const OLCUTLER = [["Menzil", a => a.menzil, 1], ["Bagaj", a => a.bagaj, 1], ["Hızlanma", a => a.hiz, -1],
    ["Güvenlik", a => a.ncap, 1], ["Düşük masraf", a => hesapla(a).toplam, -1], ["Uygun fiyat", a => a.fiyat, -1]];
  // Seçili araçlardan birinde verisi olmayan ölçüt çizilmez
  const gecerli = OLCUTLER.filter(([, f]) => secili.every(a => f(a) != null));
  const puan = (a, [, f, yon]) => {
    const hepsi = ARACLAR.map(f).filter(v => v != null);
    const [az, cok] = [Math.min(...hepsi), Math.max(...hepsi)];
    const o = Math.min(1, Math.max(0, (f(a) - az) / (cok - az || 1)));
    return yon > 0 ? o : 1 - o;
  };
  $("radar").innerHTML = radarGrafik(gecerli.map(o => o[0]), secili.map(a => ({ ad: a.ad, degerler: gecerli.map(o => puan(a, o)) })));
}

function sampiyonPaneli() {
  const sirali = secili.map((a, i) => [hesapla(a).toplam, i]).sort((a, b) => a[0] - b[0]);
  const [[enAz, i], [ikinci, j]] = sirali;
  if (!$("sampiyonSayi")) {
    $("sampiyon").innerHTML = `<div><div><small>Yıllık masraf şampiyonu</small><h3 id="sampiyonAd"></h3><p id="sampiyonAlt"></p></div>
      <div><small>Yılda cebinde kalan</small><div class="buyuk" id="sampiyonSayi"></div></div>
      <p class="bes-yil" id="sampiyonBes"></p></div>`;
  }
  // Yıllık masraf tek başına yanıltabilir: değer kaybı dahil 5 yıllık lider de gösterilir
  const [lider] = secili.map(a => [sahiplik(a).degerler[5], a.ad]).sort((a, b) => a[0] - b[0]);
  $("sampiyonBes").textContent = `Değer kaybı dahil 5 yılın en ucuzu: ${lider[1]} (${tl(lider[0])}, varsayımlara göre).`;
  $("sampiyonAd").textContent = ikinci - enAz < 1 ? "Berabere" : secili[i].ad;
  // Masrafı düşük olan daha pahalıysa, farkın kaç yılda kapandığı
  const fiyatFarki = secili[i].fiyat - secili[j].fiyat;
  const yil = Math.ceil(fiyatFarki / (ikinci - enAz));
  $("sampiyonAlt").textContent = ikinci - enAz < 1 ? "" : fiyatFarki <= 0
    ? `Üstelik alırken de ${tl(-fiyatFarki)} daha ucuz.`
    : yil <= 15 ? `Ama ${tl(fiyatFarki)} daha pahalı; bu farkı yıllık tasarrufla ${yil} yılda çıkarır.`
    : `Ama ${tl(fiyatFarki)} daha pahalı; yıllık tasarruf bu farkı pratikte kapatmaz.`;
  say($("sampiyonSayi"), ikinci - enAz, tl);
}

// Seçim ve kullanım adres çubuğunda tutulur; link paylaşılınca aynı karşılaştırma açılır
function adresYaz() {
  const p = new URLSearchParams({ a: secili.map(x => ARACLAR.findIndex(y => y.ad === x.ad)).join(","), d: secili.map(x => x.paketNo).join(","), km: $("km").value });
  history.replaceState(null, "", "#" + p);
}
function adresOku() {
  const p = new URLSearchParams(location.hash.slice(1));
  const liste = (p.get("a") || "").split(",").filter(Boolean).map(i => ARACLAR[Number(i)]).filter(Boolean).slice(0, 4);
  const nolar = (p.get("d") || "").split(",");
  if (liste.length >= 2) secili = liste.map((a, i) => kopya(a, nolar[i] ? Number(nolar[i]) : undefined));
  if (p.has("km")) $("km").value = p.get("km");
}

function guncelle() {
  document.querySelectorAll("output[for]").forEach(o => {
    const g = $(o.getAttribute("for"));
    o.textContent = g.dataset.birim === "%" ? `%${g.value}` : `${Number(g.value).toLocaleString("tr-TR")} km`;
  });
  secili.forEach((a, i) => { const el = document.querySelector(`[data-fiyat="${i}"]`); if (el) el.innerHTML = fiyatHtml(a); });
  masrafPaneli(); kampanyaPaneli(); sahipPaneli(); krediPaneli(); ozellikPaneli(); radarPaneli(); anketPaneli(); sampiyonPaneli();
  adresYaz();
  document.dispatchEvent(new Event("guncellendi"));
}

$("lejant").innerHTML = KALEMLER.map(([, ad, renk]) => `<span><i style="background:${renk}"></i>${ad}</span>`).join("");

document.addEventListener("input", e => {
  const { i, k } = e.target.dataset;
  if (k) secili[i][k] = Math.max(0, Number(e.target.value) || 0);
  guncelle();
});
document.addEventListener("change", e => {
  const { i, marka, paket, ozellik, ayna } = e.target.dataset;
  if (ayna) { asil(ayna).click(); return; }
  if (marka !== undefined) secili[marka] = kopya(ARACLAR.find(a => a.marka === e.target.value && a.uygun));
  else if (paket !== undefined) paketSec(secili[paket], Number(e.target.value));
  else if (e.target.matches("select[data-i]")) secili[i] = kopya(ARACLAR[e.target.value]);
  else if (ozellik || e.target.id === "kampanyaFiyat" || e.target.id === "bilinmeyen") {
    fiyatlariKur();
    secili.forEach(a => paketSec(a, paketUygun(paketler(a)[a.paketNo]) ? a.paketNo : enUygunPaket(a)));
  } else return;
  aracKartlari(); guncelle();
});
document.addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.sekme) {
    document.querySelectorAll("[data-sekme]").forEach(b => b.setAttribute("aria-pressed", b.dataset.sekme === d.sekme));
    document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== d.sekme);
    document.dispatchEvent(new Event("sekme"));
    return;
  }
  if (e.target.id === "ekle") secili.push(kopya(ARACLAR.find(a => a.uygun) || ARACLAR[0]));
  else if (d.sil) secili.splice(d.sil, 1);
  else if (d.karsilastir) {
    const yeni = kopya(ARACLAR[d.karsilastir], d.no ? Number(d.no) : undefined);
    if (secili.some(a => a.ad === yeni.ad && a.paketNo === yeni.paketNo)) return;
    if (secili.length >= 4) secili.pop();
    secili.push(yeni);
  } else return;
  aracKartlari(); guncelle();
});

$("basla").addEventListener("click", () => $("duello").scrollIntoView({ behavior: "smooth" }));
$("tema").addEventListener("click", () => {
  const koyu = document.documentElement.dataset.tema === "koyu";
  document.documentElement.dataset.tema = koyu ? "acik" : "koyu";
  $("tema").textContent = koyu ? "Koyu tema" : "Açık tema";
});
$("paylas").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(location.href); $("paylas").textContent = "Kopyalandı ✓"; }
  catch { $("paylas").textContent = "Adres çubuğundan kopyalayın"; }
  setTimeout(() => $("paylas").textContent = "Linki kopyala", 2000);
});
// PDF: tarayıcının yazdırma penceresinde "PDF olarak kaydet" seçilir; düzen stil.css içindeki @media print'te
$("pdf").addEventListener("click", () => window.print());
window.addEventListener("beforeprint", () => {
  $("raporBilgi").textContent = `${new Date().toLocaleDateString("tr-TR")} · ${secili.map(a => a.ad).join(" / ")} · fiyatlar 7 Aralık 2026 tarihli`;
});
$("rozet").textContent = `Sıfır araçlar · ${new Set(ARACLAR.map(a => a.marka)).size} marka, ${ARACLAR.length} model · Aralık 2026`;
$("kahramanArac").innerHTML = arabaCiz(bul("Togg T10F V2 Uzun Menzil"));
fiyatlariKur();
secili = secili.map(a => kopya(a));
adresOku(); aracKartlari(); guncelle();
