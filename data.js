// Veriler 7 Aralık 2026'da derlendi. Fiyat değişince yalnızca bu dosyayı güncelleyin.
// fiyat: TL (vergiler dahil) | otv: ÖTV oranı (taşıt değerini tahmin etmek için)
// guc: elektrikli için kW, benzinli için cm3 | tuketim: kWh/100 km veya L/100 km
// trafik, kasko: yıllık kaba tahmin (TL) | halka: istasyon şarj fiyatı (TL/kWh)
// batarya: kullanılabilir kWh | menzil: WLTP km | dc: hızlı şarj süresi (dk, yaklaşık %10-80)
// bagaj: litre | hiz: 0-100 km/s (sn) | ncap: Euro NCAP yıldızı | null = bilgi yok
//
// DİKKAT: Fiyatlar haber kaynaklarından. Teknik özellikler (batarya, menzil, şarj süresi, bagaj,
// 0-100, NCAP, garanti), tüketim, ÖTV oranlarının bir kısmı ve bazı motor güçleri doğrulanmadı.

const arac = (marka, model, govde, tip, fiyat, otv, guc, tuketim, kasko, ek) => ({
  marka, ad: `${marka} ${model}`, govde, tip, fiyat, otv, guc, tuketim, kasko,
  trafik: tip === "ev" ? 20000 : 18000, halka: tip === "ev" ? (marka === "Tesla" ? 10.4 : 14) : 0,
  hibrit: false, yerli: false, kampanya: null, batarya: null, menzil: null, dc: null,
  bagaj: null, hiz: null, ncap: null, garanti: null, ...ek,
});

const TOGG_GARANTI = "3 yıl / 100.000 km, batarya 8 yıl / 160.000 km";
const KAMPANYA_V2 = { tutar: 300000, ay: 10 }; // %0 faizli kredi; sınırlı sayıda araç için

const ARACLAR = [
  arac("Togg", "T10X V1 Standart Menzil", "SUV", "ev", 1909048, 0.25, 160, 16.7, 28000, { yerli: true, batarya: 52.4, menzil: 314, dc: 28, bagaj: 441, hiz: 7.4, ncap: 5, garanti: TOGG_GARANTI }),
  arac("Togg", "T10X V1 Uzun Menzil", "SUV", "ev", 2219668, 0.25, 160, 16.9, 30000, { yerli: true, batarya: 89.6, menzil: 523, dc: 28, bagaj: 441, hiz: 8.0, ncap: 5, garanti: TOGG_GARANTI }),
  arac("Togg", "T10X V2 Uzun Menzil", "SUV", "ev", 2411000, 0.25, 160, 16.9, 31000, { yerli: true, kampanya: KAMPANYA_V2, batarya: 89.6, menzil: 523, dc: 28, bagaj: 441, hiz: 8.0, ncap: 5, garanti: TOGG_GARANTI }),
  arac("Togg", "T10X V2 4More", "SUV", "ev", 3218137, 0.65, 320, 18.9, 40000, { yerli: true, batarya: 89.6, menzil: 468, dc: 28, bagaj: 441, hiz: 4.8, ncap: 5, garanti: TOGG_GARANTI }),
  arac("Togg", "T10F V1 Standart Menzil", "Sedan", "ev", 1884980, 0.25, 160, 15.0, 27000, { yerli: true, batarya: 52.4, menzil: 350, dc: 28, bagaj: 505, hiz: 7.2, ncap: 5, garanti: TOGG_GARANTI }),
  arac("Togg", "T10F V2 Uzun Menzil", "Sedan", "ev", 2370930, 0.25, 160, 14.5, 30000, { yerli: true, kampanya: KAMPANYA_V2, batarya: 89.6, menzil: 623, dc: 28, bagaj: 505, hiz: 7.5, ncap: 5, garanti: TOGG_GARANTI }),
  arac("Togg", "T10F V2 4More", "Sedan", "ev", 3217937, 0.65, 320, 17.7, 40000, { yerli: true, batarya: 89.6, menzil: 500, dc: 28, bagaj: 505, hiz: 4.1, ncap: 5, garanti: TOGG_GARANTI }),

  arac("Tesla", "Model Y Standart", "SUV", "ev", 3229332, 0.55, 159, 13.5, 34000, { batarya: 62, menzil: 534, dc: 27, bagaj: 854, hiz: 7.2, ncap: 5, garanti: "4 yıl / 80.000 km, batarya 8 yıl / 160.000 km" }),
  arac("Tesla", "Model Y Premium Long Range RWD", "SUV", "ev", 3906000, 0.55, 159, 14.0, 38000, { batarya: 78, menzil: 622, dc: 27, bagaj: 854, hiz: 5.9, ncap: 5, garanti: "4 yıl / 80.000 km, batarya 8 yıl / 192.000 km" }),
  arac("Tesla", "Model Y Premium Long Range AWD", "SUV", "ev", 4620000, 0.75, 378, 15.5, 45000, { batarya: 78, menzil: 600, dc: 27, bagaj: 854, hiz: 4.8, ncap: 5, garanti: "4 yıl / 80.000 km, batarya 8 yıl / 192.000 km" }),
  arac("Tesla", "Model Y Performance", "SUV", "ev", 4966500, 0.75, 393, 16.5, 50000, { batarya: 78, menzil: 580, dc: 27, bagaj: 854, hiz: 3.5, ncap: 5, garanti: "4 yıl / 80.000 km, batarya 8 yıl / 192.000 km" }),

  arac("BYD", "Seal Excellence AWD", "Sedan", "ev", 3772000, 0.75, 390, 18.2, 45000, { batarya: 82.5, menzil: 520, dc: 37, bagaj: 400, hiz: 3.8, ncap: 5, garanti: "6 yıl / 150.000 km, batarya 8 yıl / 250.000 km" }),
  arac("Renault", "5 E-Tech 52 kWh", "Hatchback", "ev", 2140000, 0.25, 110, 15.0, 27000, { batarya: 52, menzil: 410, dc: 30, bagaj: 326, hiz: 8.0, ncap: 4 }),
  arac("Renault", "Megane E-Tech", "Hatchback", "ev", 2386000, 0.25, 160, 16.1, 30000, { batarya: 60, menzil: 450, dc: 32, bagaj: 440, hiz: 7.4, ncap: 5 }),
  arac("Hyundai", "Inster Dynamic", "Hatchback", "ev", 1670000, 0.25, 71, 14.9, 23000, { batarya: 42, menzil: 327, dc: 30, bagaj: 280, hiz: 11.7, ncap: 4, garanti: "5 yıl / 100.000 km, batarya 8 yıl / 160.000 km" }),
  arac("Hyundai", "Kona Elektrik", "SUV", "ev", 2349000, 0.25, 99, 15.7, 29000, { batarya: 48.4, menzil: 377, dc: 41, bagaj: 466, hiz: 10.7, ncap: 4, garanti: "5 yıl / 100.000 km, batarya 8 yıl / 160.000 km" }),

  arac("Toyota", "Corolla Hybrid Dream", "Sedan", "benzin", 2548000, 0.8, 1798, 4.7, 30000, { hibrit: true, bagaj: 471, hiz: 9.2, ncap: 5 }),
  arac("Toyota", "Corolla Cross Hybrid Flame", "SUV", "benzin", 2907500, 0.8, 1798, 5.2, 33000, { hibrit: true, bagaj: 436, hiz: 7.6, ncap: 5 }),
  arac("Renault", "Duster Full Hybrid Techno", "SUV", "benzin", 2725000, 0.8, 1793, 5.1, 31000, { hibrit: true, bagaj: 430, hiz: 9.4, ncap: 3 }),
  arac("MG", "ZS Hybrid+ Luxury", "SUV", "benzin", 2385000, 0.8, 1498, 5.1, 30000, { hibrit: true, bagaj: 443, hiz: 8.7, ncap: 4, garanti: "7 yıl" }),
  arac("Hyundai", "Tucson 1.6 T-GDI Comfort", "SUV", "benzin", 2349000, 0.8, 1598, 7.4, 32000, { bagaj: 620, hiz: 8.8, ncap: 5, garanti: "5 yıl / 100.000 km" }),
  arac("Hyundai", "i20 1.0 T-GDI", "Hatchback", "benzin", 1575000, 0.8, 998, 5.7, 22000, { bagaj: 352, hiz: 11.4, ncap: 4, garanti: "5 yıl / 100.000 km" }),
  arac("Renault", "Clio TCe 115 EDC", "Hatchback", "benzin", 1830000, 0.8, 1199, 5.5, 23000, { bagaj: 391, hiz: 10.1 }),
  arac("Fiat", "Egea Sedan", "Sedan", "benzin", 1449900, 0.8, 1368, 6.9, 21000, { bagaj: 520, hiz: 11.5 }),

  // İkinci grup: fiyatlar haber kaynaklarından; teknik özellikler genel bilgiden, doğrulanmadı
  arac("Kia", "EV3 Cool Long Range", "SUV", "ev", 2450000, 0.25, 150, 16.2, 31000, { batarya: 78, menzil: 600, dc: 31, bagaj: 460, hiz: 7.9, ncap: 4 }),
  arac("Citroen", "e-C3", "Hatchback", "ev", 1645000, 0.25, 83, 17.1, 22000, { batarya: 44, menzil: 320, dc: 26, bagaj: 310, hiz: 11.0 }),
  arac("Opel", "Corsa Elektrik GS", "Hatchback", "ev", 1890000, 0.25, 100, 15.5, 25000, { batarya: 51, menzil: 400, dc: 30, bagaj: 267, hiz: 8.7, ncap: 4 }),
  arac("Opel", "Frontera Elektrik Uzun Menzil", "SUV", "ev", 2050000, 0.25, 83, 18.0, 26000, { batarya: 54, menzil: 400, dc: 30, bagaj: 460, hiz: 12.0 }),
  arac("Volkswagen", "Taigo 1.0 TSI Life", "SUV", "benzin", 2292100, 0.8, 999, 5.6, 29000, { bagaj: 440, hiz: 10.9, ncap: 5 }),
  arac("Volkswagen", "Golf 1.5 TSI Impression", "Hatchback", "benzin", 2390100, 0.8, 1498, 5.4, 31000, { bagaj: 381, hiz: 9.9, ncap: 5 }),
  arac("Volkswagen", "T-Roc 1.5 eTSI Life", "SUV", "benzin", 2916100, 0.8, 1498, 5.7, 34000, { bagaj: 475, hiz: 8.9, ncap: 5, hibrit: true }),
  arac("Volkswagen", "Tiguan 1.5 eTSI Life", "SUV", "benzin", 3600100, 0.8, 1498, 6.3, 40000, { bagaj: 652, hiz: 9.1, ncap: 5, hibrit: true }),
  arac("Skoda", "Fabia 1.0 TSI", "Hatchback", "benzin", 2010900, 0.8, 999, 5.2, 25000, { bagaj: 380, hiz: 10.0, ncap: 5 }),
  arac("Skoda", "Octavia 1.5 TSI", "Sedan", "benzin", 2780900, 0.8, 1498, 5.2, 32000, { bagaj: 600, hiz: 8.6, ncap: 5, hibrit: true }),
  arac("Dacia", "Sandero TCe 100", "Hatchback", "benzin", 1390000, 0.8, 999, 5.3, 19000, { bagaj: 328, hiz: 11.7, ncap: 2 }),
  arac("Dacia", "Jogger TCe 110 Extreme", "SUV", "benzin", 1550000, 0.8, 999, 5.8, 21000, { bagaj: 506, hiz: 11.2, ncap: 1 }),
  arac("Citroen", "C4 Hybrid 145", "Hatchback", "benzin", 2140000, 0.8, 1199, 4.9, 27000, { bagaj: 380, hiz: 8.1, ncap: 4, hibrit: true }),
  arac("Citroen", "C3 Aircross Hybrid 145", "SUV", "benzin", 2190000, 0.8, 1199, 5.3, 27000, { bagaj: 460, hiz: 8.9, hibrit: true }),
  arac("Opel", "Corsa 1.2", "Hatchback", "benzin", 1535000, 0.8, 1199, 5.3, 21000, { bagaj: 309, hiz: 13.0, ncap: 4 }),
  arac("Opel", "Mokka 1.2", "SUV", "benzin", 1990000, 0.8, 1199, 5.7, 25000, { bagaj: 350, hiz: 10.0, ncap: 4 }),
  arac("Kia", "Picanto Feel", "Hatchback", "benzin", 1460000, 0.8, 998, 5.4, 19000, { bagaj: 255, hiz: 15.0, ncap: 3 }),
  arac("Kia", "Stonic Cool", "SUV", "benzin", 1830000, 0.8, 998, 5.6, 23000, { bagaj: 352, hiz: 11.0, ncap: 3 }),
  arac("Kia", "Sportage Live DCT", "SUV", "benzin", 2139000, 0.8, 1598, 7.2, 29000, { bagaj: 591, hiz: 9.5, ncap: 5 }),
  arac("Chery", "Tiggo 7 Comfort", "SUV", "benzin", 1999900, 0.8, 1598, 7.5, 28000, { bagaj: 475, hiz: 9.0 }),
  arac("Chery", "Tiggo 8 Prestige", "SUV", "benzin", 2850000, 0.8, 1598, 8.0, 35000, { bagaj: 479, hiz: 9.5 }),
];

// 2026 MTV, 1-3 yaş elektrikli otomobil: [kW üst sınırı, [[taşıt değeri üst sınırı, TL], ...]]
// Benzinli tutar aynı satırın 4 katıdır; cm3 sınırları CC_SINIR dizisindedir.
const MTV_EV = [
  [70,       [[309100, 1437.5], [541500, 1580], [Infinity, 1726]]],
  [85,       [[309100, 2504], [541500, 2756], [Infinity, 3007]]],
  [105,      [[775100, 4868], [Infinity, 5313]]],
  [120,      [[775100, 7670], [Infinity, 8369]]],
  [150,      [[968100, 11507], [Infinity, 12554]]],
  [180,      [[1937500, 16043.75], [Infinity, 17504.5]]],
  [210,      [[1937500, 24436], [Infinity, 26660]]],
  [240,      [[3101800, 38421], [Infinity, 41918]]],
  [Infinity, [[3683200, 62888.5], [Infinity, 68603.75]]],
];
const CC_SINIR = [1300, 1600, 1800, 2000, 2500, 3000, 3500, 4000, Infinity];
const MTV_2027_ARTIS = 0.2783; // yeniden değerleme oranı; Cumhurbaşkanı kararıyla değişebilir

// BDDK taşıt kredisi sınırları: [araç fiyatı üst sınırı, kredi oranı, en fazla vade (ay)]
// Yüksek sınırlar yalnızca yerli üretim tam elektrikli araçlar için (BDDK 11158, AA haberiyle teyit).
// Genel tablo ikincil kaynaklardan.
const BDDK_YERLI_EV = [[2500000, 0.7, 48], [5000000, 0.5, 36], [6500000, 0.3, 24], [7500000, 0.2, 12], [Infinity, 0, 0]];
const BDDK_GENEL = [[400000, 0.7, 48], [800000, 0.5, 36], [1200000, 0.3, 24], [2000000, 0.2, 12], [Infinity, 0, 0]];

const SEHIRLER = {
  "Adana": [37.0, 35.32], "Ankara": [39.93, 32.86], "Antalya": [36.9, 30.7], "Bodrum": [37.03, 27.43],
  "Bursa": [40.19, 29.06], "Çanakkale": [40.15, 26.41], "Denizli": [37.78, 29.09], "Diyarbakır": [37.91, 40.24],
  "Edirne": [41.68, 26.56], "Erzurum": [39.9, 41.27], "Eskişehir": [39.77, 30.52], "Gaziantep": [37.07, 37.38],
  "İstanbul": [41.01, 28.98], "İzmir": [38.42, 27.14], "Kayseri": [38.73, 35.48], "Konya": [37.87, 32.48],
  "Malatya": [38.35, 38.31], "Mersin": [36.81, 34.64], "Samsun": [41.29, 36.33], "Sivas": [39.75, 37.02],
  "Trabzon": [41.0, 39.72], "Van": [38.5, 43.38],
};

// Üçüncü grup (sıfır araçlar). Fiyatlar 7 Aralık 2026 haber kaynaklarından.
// Teknik özellikler ve tüketim genel bilgiden yazıldı, DOĞRULANMADI. ÖTV oranı fiyat ve güçten tahmin edilir.
// sekil: çizim kalıbı (gorsel.js). tip "e": elektrik, "b": benzin, "h": hibrit.
// [marka, model, tip, sekil, fiyat, kW veya cm3, tüketim, bagaj, 0-100, ncap, batarya, menzil, dc]
[
  ["Peugeot", "e-208", "e", "hbK", 2080000, 100, 15.0, 311, 8.3, 4, 51, 400, 30],
  ["Peugeot", "e-2008 Allure", "e", "suvK", 2245000, 115, 16.0, 434, 9.1, 4, 54, 406, 30],
  ["Peugeot", "2008 Hybrid Allure", "h", "suvK", 2353000, 1199, 5.2, 434, 8.9, 4],
  ["Peugeot", "308 Hybrid", "h", "hb", 2360000, 1199, 4.8, 412, 8.4, 4],
  ["Peugeot", "3008 Hybrid Allure", "h", "suvC", 2755000, 1199, 5.5, 520, 10.2, 4],
  ["Peugeot", "E-3008", "e", "suvC", 3486500, 157, 16.9, 520, 8.8, 4, 73, 525, 30],
  ["Peugeot", "5008 Hybrid Allure", "h", "suvB", 3426000, 1199, 5.8, null, 10.5, 4],
  ["Ford", "Puma ST-Line", "h", "suvK", 1998700, 999, 5.4, 456, 9.8, 5],
  ["Ford", "Puma Gen-E", "e", "suvK", 3088800, 123, 14.5, 523, 8.0, null, 43, 376, 23],
  ["Ford", "Kuga Titanium", "b", "suv", 2727200, 1496, 6.6, 435, 9.5, 5],
  ["Ford", "Explorer Elektrik Select", "e", "suv", 2322000, 125, 15.5, 470, 8.7, 5, 52, 380, 26],
  ["Ford", "Capri Elektrik", "e", "suvC", 3211600, 125, 15.0, 572, 8.7, 5, 52, 390, 26],
  ["Honda", "Jazz e:HEV Crosstar", "h", "hbK", 2665000, 1498, 4.8, 304, 9.9, 5],
  ["Honda", "HR-V e:HEV Elegance", "h", "suvC", 2389000, 1498, 5.4, 319, 10.7, 4],
  ["Honda", "ZR-V e:HEV Advance", "h", "suv", 5530000, 1993, 5.8, 380, 8.0, 4],
  ["Honda", "CR-V e:HEV Advance", "h", "suvB", 6345000, 1993, 6.2, 587, 9.4, 5],
  ["Nissan", "Juke Tekna Plus", "b", "suvK", 1999000, 999, 5.9, 422, 10.7, 5],
  ["Nissan", "Qashqai Mild Hybrid", "h", "suv", 2269000, 1332, 6.3, 504, 10.2, 5],
  ["Nissan", "X-Trail Mild Hybrid", "h", "suvB", 4350000, 1497, 6.8, 585, 9.6, 5],
  ["Seat", "Ibiza", "b", "hbK", 1985100, 999, 5.3, 355, 10.9, 5],
  ["Seat", "Arona", "b", "suvK", 2050100, 999, 5.5, 400, 10.9, 5],
  ["Seat", "Leon", "b", "hb", 2560100, 1498, 5.4, 380, 9.7, 5],
  ["Seat", "Ateca", "b", "suv", 2665100, 1498, 6.2, 510, 9.0, 5],
  ["Cupra", "Leon", "h", "hb", 2755100, 1498, 5.7, 380, 8.7, 5],
  ["Cupra", "Formentor Impulse", "h", "suvC", 2860100, 1498, 5.8, 450, 9.0, 5],
  ["Cupra", "Terramar Impulse", "h", "suv", 3470100, 1498, 6.1, 508, 9.3, null],
  ["Audi", "A3 Sportback", "h", "hb", 3614616, 1498, 5.3, 380, 8.1, 5],
  ["Audi", "Q3", "h", "suv", 5311488, 1498, 6.1, 488, 9.1, 5],
  ["Audi", "Q4 e-tron", "e", "suv", 4832764, 150, 17.0, 520, 8.5, 5, 77, 520, 28],
  ["BMW", "1 Serisi", "h", "hb", 4079500, 1499, 5.7, 380, 8.5, null],
  ["BMW", "320i Sedan", "h", "sedan", 5886300, 1597, 6.4, 480, 7.4, 5],
  ["BMW", "X1", "h", "suv", 4903700, 1499, 6.2, 540, 8.3, 5],
  ["BMW", "iX1 eDrive20", "e", "suv", 4304800, 150, 16.5, 490, 8.6, 5, 64.7, 470, 29],
  ["BMW", "i4 eDrive35", "e", "fastback", 5688000, 210, 16.0, 470, 6.0, 4, 66, 480, 31],
  ["BMW", "X3 20 X-Line", "h", "suvB", 7388800, 1998, 7.0, 570, 7.8, 5],
  ["Mercedes-Benz", "A 200", "h", "hb", 3420500, 1332, 5.8, 355, 8.2, 5],
  ["Mercedes-Benz", "CLA 200 Elektrik", "e", "fastback", 4449000, 165, 13.0, 405, 7.5, 5, 58, 540, 20],
  ["Mercedes-Benz", "C 200 All-Terrain", "h", "suvC", 6183000, 1496, 7.1, 490, 7.5, 5],
  ["Mercedes-Benz", "GLC 180", "h", "suvB", 7241000, 1496, 7.3, 620, 8.5, 5],
  ["Volvo", "EX30 Long Range", "e", "suvK", 2472390, 200, 17.0, 318, 5.3, 5, 64, 475, 28],
  ["Volvo", "EC40", "e", "suvC", 4396184, 150, 17.0, 410, 7.3, 5, 79, 500, 28],
  ["Volvo", "XC60 Mild Hybrid", "h", "suvB", 7271014, 1969, 7.8, 483, 6.9, 5],
  ["MINI", "Cooper 3 Kapı", "b", "hbK", 3511400, 1499, 6.0, 210, 7.7, null],
  ["MINI", "Countryman C", "h", "suv", 3528700, 1499, 6.4, 505, 8.3, 5],
  ["Suzuki", "Swift Hybrid", "h", "hbK", 2079000, 1197, 4.7, 265, 12.5, 3],
  ["Suzuki", "Vitara Hybrid", "h", "suvK", 2133000, 1373, 5.4, 375, 9.5, null],
  ["Suzuki", "S-Cross Hybrid", "h", "suv", 2235000, 1373, 5.7, 430, 9.5, null],
  ["Jeep", "Avenger Elektrik", "e", "suvK", 2325000, 115, 15.5, 355, 9.0, 3, 51, 400, 24],
  ["Jeep", "Avenger e-Hybrid", "h", "suvK", 2339550, 1199, 5.0, 380, 10.9, 3],
  ["Alfa Romeo", "Junior Elettrica", "e", "suvK", 2474300, 115, 15.5, 400, 9.0, null, 51, 410, 27],
  ["Alfa Romeo", "Junior Ibrida", "h", "suvK", 2668200, 1199, 5.0, 415, 8.9, null],
  ["Alfa Romeo", "Tonale", "h", "suv", 3725700, 1469, 6.0, 500, 8.8, 5],
  ["DS", "N°4", "h", "hb", 3326450, 1199, 5.1, 390, 9.0, null],
  ["DS", "N°8 Long Range", "e", "fastback", 4990000, 180, 17.0, 620, 7.8, null, 97, 750, 35],
  ["Omoda", "5 Ultima", "b", "suvC", 2150000, 1598, 7.2, 360, 10.0, 5],
  ["Jaecoo", "7 Evolve", "b", "suvB", 2390000, 1598, 7.8, 412, 10.3, 5],
  ["KGM", "Torres 4x2", "b", "suvB", 3140682, 1497, 8.8, 703, null, null],
  ["KGM", "Torres EVX", "e", "suvB", 2487520, 152, 18.7, 839, 8.1, null, 73, 462, 37],
  ["Land Rover", "Range Rover Evoque", "h", "suvC", 6879046, 1498, 8.0, 472, 9.9, 5],
  ["Porsche", "Macan Elektrik", "e", "suvC", 8752146, 265, 18.0, 540, 5.7, 5, 95, 640, 21],
].forEach(([marka, model, t, sekil, fiyat, guc, tuketim, bagaj, hiz, ncap, batarya = null, menzil = null, dc = null]) => {
  const ev = t === "e";
  const matrah = oran => fiyat / (1.2 * (1 + oran));
  const otv = !ev ? 0.8 : guc <= 160 ? (matrah(0.25) <= 1650000 ? 0.25 : 0.55) : (matrah(0.65) <= 1650000 ? 0.65 : 0.75);
  const govde = sekil.startsWith("suv") ? "SUV" : sekil.startsWith("hb") ? "Hatchback" : "Sedan";
  const kasko = Math.round(fiyat * 0.012 / 1000) * 1000;
  ARACLAR.push(arac(marka, model, govde, ev ? "ev" : "benzin", fiyat, otv, guc, tuketim, kasko,
    { sekil, hibrit: t === "h", bagaj, hiz, ncap, batarya, menzil, dc }));
});
