// Donanım paketleri, kampanyalı fiyat ve "olmazsa olmaz" filtresi. Veri: donanim-veri.js
const OZELLIKLER = [["sunroof", "Sunroof / cam tavan"], ["deri", "Deri koltuk"], ["isitmaliKoltuk", "Isıtmalı koltuk"],
  ["geriKamera", "Geri görüş kamerası"], ["kamera360", "360° kamera"], ["adaptifHiz", "Adaptif hız sabitleyici"],
  ["elektrikliBagaj", "Elektrikli bagaj"], ["kablosuzSarj", "Kablosuz şarj"], ["otomatik", "Otomatik vites"]];
const GUVEN = { resmi: "Fiyat: resmi liste", haber: "Fiyat: haber kaynağı" };

ARACLAR.forEach(a => a.tabanFiyat = a.fiyat);
const istenenler = () => [...document.querySelectorAll("[data-ozellik]:checked")].map(k => k.dataset.ozellik);

// Paket bilgisi olmayan modelde tek, özellikleri bilinmeyen bir paket varsayılır
const paketler = a => DONANIM[a.ad]?.donanimlar?.length ? DONANIM[a.ad].donanimlar
  : [{ ad: "Paket bilgisi yok", liste: a.tabanFiyat, kampanya: null, ozellik: {} }];

// true: standart | {ops}: opsiyon | false: yok | null: doğrulanamadı
function paketUygun(p, istenen = istenenler()) {
  const bilinmeyenOlur = $("bilinmeyen").checked;
  return istenen.every(k => {
    const v = p.ozellik[k] ?? null;
    return v === null ? bilinmeyenOlur : v !== false;
  });
}

// İstenen özellik opsiyonsa ve fiyatı biliniyorsa fiyata eklenir
const opsiyonTutari = p => istenenler().reduce((t, k) => t + (p.ozellik[k]?.ops || 0), 0);
const kampanyaVar = p => $("kampanyaFiyat").checked && p.kampanya;
const paketFiyati = p => (kampanyaVar(p) ? p.kampanya : p.liste) + opsiyonTutari(p);

function enUygunPaket(a) {
  const hepsi = paketler(a).map((p, no) => ({ p, no }));
  const uygun = hepsi.filter(x => paketUygun(x.p));
  // Eski model yılı stoku, yalnızca başka seçenek yoksa varsayılan olur
  const eski = x => /2025/.test(x.p.ad) ? 1 : 0;
  return (uygun.length ? uygun : hepsi).sort((x, y) => eski(x) - eski(y) || paketFiyati(x.p) - paketFiyati(y.p))[0].no;
}

// Seçili araca paket uygular; kullanıcının diğer düzenlemeleri korunur
function paketSec(a, no) {
  const liste = paketler(a);
  a.paketNo = liste[no] ? no : 0;
  const p = liste[a.paketNo];
  a.fiyat = paketFiyati(p);
  return a;
}
const kopya = (a, no) => {
  const k = { ...a };
  return paketSec(k, no ?? enUygunPaket(k));
};

// Model listesi, anket ve radar için her modelin "en ucuz uygun paket" fiyatı
function fiyatlariKur() {
  const istenen = istenenler();
  ARACLAR.forEach(a => {
    a.uygun = !istenen.length || paketler(a).some(p => paketUygun(p, istenen));
    a.fiyat = paketFiyati(paketler(a)[enUygunPaket(a)]);
  });
  document.querySelectorAll("[data-ayna]").forEach(k => k.checked = asil(k.dataset.ayna).checked);
  const uygun = ARACLAR.filter(a => a.uygun).length;
  const bilgisiz = ARACLAR.filter(a => istenen.some(k => paketler(a).every(p => (p.ozellik[k] ?? null) === null))).length;
  $("filtreDurum").textContent = $("anketDurum").textContent = !istenen.length ? ""
    : `${uygun} modelde uygun paket var.${bilgisiz && !$("bilinmeyen").checked ? ` ${bilgisiz} modelde bu özelliklerden en az birinin bilgisi yok, o yüzden elenmiş olabilir.` : ""}`;
}

const fiyatHtml = a => {
  const p = paketler(a)[a.paketNo];
  const duzenlenmis = a.fiyat !== paketFiyati(p);
  return kampanyaVar(p) && !duzenlenmis
    ? `<s>${tl(p.liste + opsiyonTutari(p))}</s>${tl(a.fiyat)} <span class="indirim">−${tl(p.liste - p.kampanya)}</span>`
    : tl(a.fiyat);
};

function paketAlani(a, i) {
  const p = paketler(a)[a.paketNo];
  const bilgi = DONANIM[a.ad];
  const istenen = istenenler();
  const var_ = OZELLIKLER.filter(([k]) => p.ozellik[k] === true).map(([, ad]) => `<span class="cip">✓ ${ad}</span>`);
  const ops = OZELLIKLER.filter(([k]) => p.ozellik[k]?.ops !== undefined)
    .map(([k, ad]) => `<span class="cip">+ ${ad} (opsiyon${p.ozellik[k].ops ? ` ${tl(p.ozellik[k].ops)}` : ""})</span>`);
  const eksik = istenen.filter(k => p.ozellik[k] === false || (p.ozellik[k] ?? null) === null)
    .map(k => `${OZELLIKLER.find(o => o[0] === k)[1]}${p.ozellik[k] === false ? " yok" : " bilinmiyor"}`);
  return `
    <select data-paket="${i}" aria-label="Araç ${i + 1} donanım paketi">
      ${paketler(a).map((x, no) => `<option value="${no}" ${no === a.paketNo ? "selected" : ""} ${paketUygun(x, istenen) ? "" : "disabled"}>${metin(x.ad)} · ${tl(paketFiyati(x))}</option>`).join("")}
    </select>
    ${eksik.length ? `<p class="uyari">${eksik.join(", ")}.</p>` : ""}
    ${var_.length || ops.length ? `<details><summary>Bu pakette neler var (${var_.length + ops.length})</summary><div class="cipler">${var_.join("")}${ops.join("")}</div></details>` : ""}
    ${kampanyaVar(p) && bilgi.kosul ? `<p class="uyari">Kampanya koşulu: ${metin(bilgi.kosul)}</p>` : ""}
    ${bilgi?.finansman ? `<details><summary>Kredi kampanyası</summary><p class="not">${metin(bilgi.finansman)}</p></details>` : ""}
    ${bilgi?.uyari ? `<p class="uyari">${metin(bilgi.uyari)}</p>` : ""}
    <p class="kaynak">${bilgi && GUVEN[bilgi.guven] ? `<a href="${/^https?:\/\//.test(bilgi.kaynak) ? metin(bilgi.kaynak) : "#"}" target="_blank" rel="noopener">${GUVEN[bilgi.guven]}</a>` : "Fiyat doğrulanamadı"}${/^https?:\/\//.test(bilgi?.brosur) ? ` · <a href="${metin(bilgi.brosur)}" target="_blank" rel="noopener">Donanım: resmi broşür</a>` : ""}</p>`;
}

function kampanyaPaneli() {
  const satirlar = ARACLAR.flatMap((a, i) => paketler(a).map((p, no) => ({ a, i, p, no })))
    .filter(x => x.p.kampanya).sort((x, y) => (y.p.liste - y.p.kampanya) - (x.p.liste - x.p.kampanya));
  $("kampanyaTablo").innerHTML = satirlar.length
    ? `<tr><th>Model ve paket</th><th>Liste</th><th>Kampanyalı</th><th>İndirim</th><th></th></tr>` + satirlar.map(x => `
      <tr><td>${x.a.ad} · ${metin(x.p.ad)}${DONANIM[x.a.ad].kosul ? `<br><small class="uyari">${metin(DONANIM[x.a.ad].kosul)}</small>` : ""}</td><td><s>${tl(x.p.liste)}</s></td><td><b>${tl(x.p.kampanya)}</b></td>
      <td class="indirim">%${Math.round((1 - x.p.kampanya / x.p.liste) * 100)} · ${tl(x.p.liste - x.p.kampanya)}</td>
      <td><button type="button" class="hap" data-karsilastir="${x.i}" data-no="${x.no}">Karşılaştır</button></td></tr>`).join("")
    : `<tr><td>Doğrulanmış indirimli fiyat bulunamadı.</td></tr>`;
  $("finansman").innerHTML = ARACLAR.filter(a => DONANIM[a.ad]?.finansman)
    .map(a => `<li><b>${a.ad}:</b> ${metin(DONANIM[a.ad].finansman)}</li>`).join("");
}

// Öneride hangi paketin istekleri karşıladığı
function oneriPaketi(a) {
  if (!DONANIM[a.ad]?.donanimlar?.length) return "";
  const p = paketler(a)[enUygunPaket(a)];
  const adlar = kosul => istenenler().filter(k => kosul(p.ozellik[k] ?? null)).map(k => OZELLIKLER.find(o => o[0] === k)[1]).join(", ");
  const fiyatsiz = adlar(v => v?.ops === null), bilinmeyen = adlar(v => v === null);
  return `<p><b>${metin(p.ad)}</b> paketi</p>`
    + (fiyatsiz ? `<p class="uyari">${fiyatsiz}: opsiyon, fiyatı bilinmiyor ve tutara dahil değil.</p>` : "")
    + (bilinmeyen ? `<p class="uyari">${bilinmeyen}: bilgi yok.</p>` : "");
}

// Web'den derlenen serbest metin HTML olarak yorumlanmasın
const metin = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Anketteki kutular üstteki filtrenin aynasıdır; tek doğru kaynak üstteki filtre
[["filtre", "data-ozellik"], ["anketFiltre", "data-ayna"]].forEach(([id, ozn]) => document.getElementById(id).innerHTML =
  OZELLIKLER.map(([k, ad]) => `<label class="secenek"><input type="checkbox" ${ozn}="${k}"> ${ad}</label>`).join(""));
const asil = anahtar => anahtar === "bilinmeyen" ? document.getElementById("bilinmeyen") : document.querySelector(`[data-ozellik="${anahtar}"]`);
