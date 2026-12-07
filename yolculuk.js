// Yolculuk senaryosu. Rota OSRM'nin herkese açık deneme sunucusundan alınır (yalnızca şehir
// koordinatları gönderilir). Yayına alırken kendi rota servisinizi kullanın.
let harita, katman, rota;
const rotaOnbellek = {};

const sehirSecenek = secili => Object.keys(SEHIRLER).sort((a, b) => a.localeCompare(b, "tr"))
  .map(s => `<option ${s === secili ? "selected" : ""}>${s}</option>`).join("");
$("nereden").innerHTML = sehirSecenek("İstanbul");
$("nereye").innerHTML = sehirSecenek("Ankara");

// İki nokta arası kuş uçuşu mesafe (km)
function mesafe([a1, o1], [a2, o2]) {
  const r = Math.PI / 180;
  const h = Math.sin((a2 - a1) * r / 2) ** 2 + Math.cos(a1 * r) * Math.cos(a2 * r) * Math.sin((o2 - o1) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

async function rotaGetir(a, b) {
  const anahtar = `${a}-${b}`;
  if (rotaOnbellek[anahtar]) return rotaOnbellek[anahtar];
  const [p, q] = [SEHIRLER[a], SEHIRLER[b]];
  try {
    const yanit = await fetch(`https://router.project-osrm.org/route/v1/driving/${p[1]},${p[0]};${q[1]},${q[0]}?overview=full&geometries=geojson`);
    const r = (await yanit.json()).routes[0];
    return rotaOnbellek[anahtar] = { km: r.distance / 1000, noktalar: r.geometry.coordinates.map(([o, e]) => [e, o]), tahmini: false };
  } catch {
    // Servise ulaşılamazsa: kuş uçuşu x 1,25 (önbelleğe alınmaz, sonra yeniden denenir)
    return { km: mesafe(p, q) * 1.25, noktalar: [p, q], tahmini: true };
  }
}

function yolHesabi(a, km) {
  const ek = 1 + sayi("otoyol") / 100;
  const harcanan = km / 100 * a.tuketim * ek;
  if (a.tip !== "ev") return { durak: 0, sure: 0, maliyet: harcanan * sayi("benzin"), duraklar: [] };
  const kmBasina = a.tuketim * ek / 100; // kWh/km
  const ilk = a.batarya * 0.9 / kmBasina;    // %100 -> %10
  const sonraki = a.batarya * 0.7 / kmBasina; // %80 -> %10
  const duraklar = [];
  for (let x = ilk; x < km && sonraki > 0; x += sonraki) duraklar.push(x);
  const evden = Math.min(harcanan, a.batarya);
  return {
    durak: duraklar.length, sure: duraklar.length * a.dc, duraklar,
    maliyet: evden * sayi("evFiyat") + (harcanan - evden) * a.halka,
  };
}

// Rota üzerinde, başlangıçtan hedefKm uzaktaki nokta
function noktaBul(r, hedefKm) {
  const parcalar = r.noktalar.slice(1).map((p, i) => mesafe(r.noktalar[i], p));
  let kalan = hedefKm / r.km * parcalar.reduce((t, x) => t + x, 0);
  for (let i = 0; i < parcalar.length; i++) {
    if (kalan <= parcalar[i]) {
      const o = parcalar[i] ? kalan / parcalar[i] : 0;
      return r.noktalar[i].map((v, j) => v + (r.noktalar[i + 1][j] - v) * o);
    }
    kalan -= parcalar[i];
  }
  return r.noktalar.at(-1);
}

function yolCiz() {
  if (!rota) return;
  const secim = $("yolArac").selectedIndex;
  const hepsi = secili.map(a => yolHesabi(a, rota.km));
  const h = hepsi[secim];
  const saat = dk => `${Math.floor(dk / 60)} sa ${Math.round(dk % 60)} dk`;
  $("yolSonuc").textContent = `${Math.round(rota.km)} km${rota.tahmini ? " (tahmini: rota servisine ulaşılamadı)" : ""}. `
    + `${secili[secim].ad}: ${h.durak ? `${h.durak} şarj durağı, yaklaşık ${saat(h.sure)} bekleme` : "ara şarj gerekmez"}, enerji ${tl(h.maliyet)}.`;
  $("yolTablo").innerHTML = basliklar()
    + satirYap("Şarj durağı", hepsi.map((x, i) => secili[i].tip === "ev" ? x.durak : "-"))
    + satirYap("Şarjda bekleme", hepsi.map((x, i) => secili[i].tip === "ev" ? saat(x.sure) : "-"))
    + satirYap("Yakıt / şarj maliyeti", hepsi.map(x => tl(x.maliyet)), "toplam")
    + satirYap("Gidiş-dönüş (yaklaşık)", hepsi.map(x => tl(2 * x.maliyet)));
  if (!harita) return;
  katman.clearLayers();
  const isaret = (konum, renk, yazi) => L.circleMarker(konum, { radius: 8, color: "#fff", weight: 2, fillColor: renk, fillOpacity: 1 }).bindTooltip(yazi).addTo(katman);
  L.polyline(rota.noktalar, { color: "#1856c9", weight: 4 }).addTo(katman);
  isaret(rota.noktalar[0], "#2a9d6f", $("nereden").value);
  isaret(rota.noktalar.at(-1), "#c0392b", $("nereye").value);
  h.duraklar.forEach((km, n) => isaret(noktaBul(rota, km), "#e08a1e", `${n + 1}. şarj: ${Math.round(km)}. km civarı`));
}

async function rotaGuncelle() {
  const [a, b] = [$("nereden").value, $("nereye").value];
  const yeni = await rotaGetir(a, b);
  if (a !== $("nereden").value || b !== $("nereye").value) return; // eski istek
  rota = yeni;
  yolCiz();
  if (harita) harita.fitBounds(L.latLngBounds(rota.noktalar), { padding: [30, 30] });
}

function aracListesi() {
  const i = Math.max(0, $("yolArac").selectedIndex);
  $("yolArac").innerHTML = secili.map(a => `<option>${a.ad}</option>`).join("");
  $("yolArac").selectedIndex = Math.min(i, secili.length - 1);
}

let karo;
const haritaStili = () => `https://tiles.openfreemap.org/styles/${document.documentElement.dataset.tema === "koyu" ? "dark" : "liberty"}`;
$("tema").addEventListener("click", () => { if (karo) karo.getMaplibreMap().setStyle(haritaStili()); });

// Harita yalnızca sekme ilk açıldığında kurulur (gizli kutuda boyut hesaplanamaz)
document.addEventListener("sekme", () => {
  if (document.querySelector('[data-panel="yol"]').hidden) return;
  if (!harita && window.L) {
    harita = L.map("harita").setView([39, 35], 6);
    // OpenFreeMap: anahtar istemez, dosyadan açılan sayfada da çalışır
    if (L.maplibreGL) {
      karo = L.maplibreGL({ style: haritaStili() }).addTo(harita);
      harita.attributionControl.addAttribution("OpenFreeMap © OpenMapTiles · veriler © OpenStreetMap katkıcıları");
    }
    katman = L.layerGroup().addTo(harita);
  }
  if (!window.L) {
    $("harita").insertAdjacentHTML("beforebegin", $("haritaUyari") ? "" : `<p class="not" id="haritaUyari">Harita yüklenemedi. İnternet bağlantınızı kontrol edin.</p>`);
  }
  if (harita) harita.invalidateSize();
  rotaGuncelle();
});
document.addEventListener("guncellendi", () => { aracListesi(); yolCiz(); });
["nereden", "nereye"].forEach(id => $(id).addEventListener("change", rotaGuncelle));
aracListesi();
