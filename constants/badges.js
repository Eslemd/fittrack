import { toplamHesapla, yerelTarih } from '../utils/calculations';

/** @type {{ id: string, name: string, description: string, icon: keyof typeof import('@expo/vector-icons').Ionicons.glyphMap }[]} */
export const BADGES = [
  {
    id: 'first_activity',
    name: 'İlk Adım',
    description: 'İlk aktiviteni kaydet.',
    icon: 'footsteps-outline',
  },
  {
    id: 'daily_goal',
    name: 'Hedef Avcısı',
    description: 'Günlük adım hedefine ulaş.',
    icon: 'flag-outline',
  },
  {
    id: 'distance_5km',
    name: 'Kaşif',
    description: 'Toplam 5 km mesafeye ulaş.',
    icon: 'map-outline',
  },
  {
    id: 'streak_3',
    name: 'İstikrar',
    description: '3 gün üst üste aktivite kaydet.',
    icon: 'calendar-outline',
  },
  {
    id: 'streak_7',
    name: 'Aktif Hafta',
    description: '7 gün üst üste aktivite kaydet.',
    icon: 'flame-outline',
  },
  {
    id: 'marathon',
    name: 'Maraton Yolcusu',
    description: 'Toplam 42,195 km mesafeye ulaş.',
    icon: 'trophy-outline',
  },
];

function enUzunSeri(activities) {
  const dates = [
    ...new Set(activities.map(a => a.date)),
  ].filter(Boolean).sort();

  let longest = 0;
  let current = 0;
  let previous = null;

  for (const date of dates) {
    if (previous) {
      const parts = previous.split('-').map(Number);

      const next = new Date(
        parts[0],
        parts[1] - 1,
        parts[2]
      );

      next.setDate(next.getDate() + 1);

      current = yerelTarih(next) === date
        ? current + 1
        : 1;
    } else {
      current = 1;
    }

    longest = Math.max(longest, current);
    previous = date;
  }

  return longest;
}

export function kazanilabilirRozetler(activities) {
  const { distance: totalDistance } = toplamHesapla(activities);
  const days = new Map();

  for (const item of activities) {
    if (!item.date) continue;

    const day = days.get(item.date) ?? [];
    day.push(item);
    days.set(item.date, day);
  }

  const goalCompleted = [...days.values()].some(
    day => toplamHesapla(day).steps >= (day[0].goalAtSave || 8000)
  );

  const streak = enUzunSeri(activities);

  const conditions = {
    first_activity: activities.length > 0,
    daily_goal: goalCompleted,
    distance_5km: totalDistance >= 5,
    streak_3: streak >= 3,
    streak_7: streak >= 7,
    marathon: totalDistance >= 42.195,
  };

  return BADGES.filter(badge => conditions[badge.id]);
}
