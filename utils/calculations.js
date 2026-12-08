export function yerelTarih(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');

  return `${y}-${m}-${d}`;
}

export function sureFormatla(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  return [h, m, s]
    .map(n => String(n).padStart(2, '0'))
    .join(':');
}

export function sayiFormatla(number) {
  return Number(number).toLocaleString('tr-TR');
}

// Adım sayısından yaklaşık mesafe
export function adimMesafesi(steps) {
  return steps * 0.70 / 1000;
}

// Ortalama hız: kilometre / saat
export function hizHesapla(km, seconds) {
  if (seconds <= 0) return 0;

  return km / (seconds / 3600);
}

// Eğitim amaçlı basitleştirilmiş kalori hesabı
export function kaloriHesapla(type, seconds) {
  const katsayilar = {
    'Yürüyüş': 4,
    'Koşu': 9,
    'Bisiklet': 6,
  };

  return Math.round(
    seconds / 60 * (katsayilar[type] || 4)
  );
}

// Haversine: iki koordinat arasındaki mesafe (metre)
export function haversine(a, b) {
  const R = 6371000;

  const rad = degree => degree * Math.PI / 180;

  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);

  const lat1 = rad(a.latitude);
  const lat2 = rad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) *
    Math.cos(lat2) *
    Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(
    Math.sqrt(Math.min(1, Math.max(0, h)))
  );
}

export function toplamHesapla(activities) {
  return activities.reduce(
    (total, item) => ({
      steps: total.steps + olcumDegeri(item.steps),
      duration: total.duration + olcumDegeri(item.duration),
      distance: total.distance + olcumDegeri(item.distance),
      calories: total.calories + olcumDegeri(item.calories),
    }),
    {
      steps: 0,
      duration: 0,
      distance: 0,
      calories: 0,
    }
  );
}

function olcumDegeri(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : 0;
}
