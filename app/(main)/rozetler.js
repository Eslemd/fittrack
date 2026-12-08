import { View, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  useBadges,
} from '../../hooks/useFitTrack';

import { BADGES } from '../../constants/badges';

import { COLORS } from '../../constants/theme';

import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Yukleniyor,
} from '../../components/UI';

const BADGE_COLORS = [
  COLORS.blue,
  COLORS.rose,
  COLORS.peach,
  COLORS.lavender,
];

export default function Rozetler() {
  const {
    data: earned,
    loading,
    error,
  } = useBadges();

  if (loading) return <Yukleniyor />;

  const earnedCount = BADGES.filter(
    badge =>
      earned.some(item => item.id === badge.id)
  ).length;

  const progress =
    earnedCount / BADGES.length * 100;

  return (
    <Sayfa>

      <Baslik>Başarılarım</Baslik>

      <Yazi>
        Her aktivite yeni bir başarıya dönüşebilir.
      </Yazi>

      {error && (
        <Yazi style={{ color: COLORS.danger }}>
          Rozet bilgileri yüklenemedi.
        </Yazi>
      )}

      <Kart style={{
        backgroundColor: COLORS.lavender,
      }}>

        <Yazi>Kazanılan rozetler</Yazi>

        <Yazi bold style={{ fontSize: 36 }}>
          {earnedCount} / {BADGES.length}
        </Yazi>

        <View style={styles.progress}>
          <View style={[
            styles.fill,
            { width: `${progress}%` },
          ]} />
        </View>

        <Yazi>
          %{Math.round(progress)} tamamlandı.
        </Yazi>

      </Kart>

      <View style={styles.grid}>

        {BADGES.map((badge, index) => {

          const record = earned.find(
            item => item.id === badge.id
          );

          const unlocked = Boolean(record);

          return (
            <Kart
              key={badge.id}
              style={styles.badgeCard}
            >

              <View style={[
                styles.icon,
                {
                  backgroundColor: unlocked
                    ? BADGE_COLORS[index % 4]
                    : COLORS.lavender,
                },
              ]}>

                <Ionicons
                  name={
                    unlocked
                      ? badge.icon
                      : 'lock-closed-outline'
                  }
                  color={COLORS.primary}
                  size={35}
                />

              </View>

              <Yazi bold style={{
                textAlign: 'center',
              }}>
                {badge.name}
              </Yazi>

              <Yazi style={{
                fontSize: 13,
                textAlign: 'center',
              }}>
                {badge.description}
              </Yazi>

              <Yazi bold style={{
                color: unlocked
                  ? COLORS.success
                  : COLORS.muted,
              }}>
                {unlocked
                  ? '✓ Kazanıldı'
                  : 'Kilitli'}
              </Yazi>

              {record?.earnedAt?.toDate && (
                <Yazi style={{ fontSize: 12 }}>
                  {record.earnedAt.toDate()
                    .toLocaleDateString('tr-TR')}
                </Yazi>
              )}

            </Kart>
          );
        })}

      </View>

    </Sayfa>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  badgeCard: {
    width: '48%',
    alignItems: 'center',
  },
  icon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progress: {
    height: 12,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.accent,
    borderRadius: 8,
  },
});
