import { useState } from 'react';

import { View, useWindowDimensions } from 'react-native';

import Svg, {
  Rect,
  Text as SvgText,
} from 'react-native-svg';

import {
  useActivities,
} from '../../hooks/useFitTrack';

import {
  yerelTarih,
  toplamHesapla,
  sayiFormatla,
} from '../../utils/calculations';

import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Buton,
  Yukleniyor,
} from '../../components/UI';

import { COLORS } from '../../constants/theme';

/** @type {[string, number][]} */
const PERIODS = [
  ['Günlük', 1],
  ['Haftalık', 7],
  ['Aylık', 30],
];

export default function Istatistik() {
  const [days, setDays] = useState(7);

  const { width } = useWindowDimensions();

  const {
    data: activities,
    loading,
    error,
  } = useActivities();

  const dates = Array.from(
    { length: days },
    (_, index) => {
      const date = new Date();

      date.setDate(
        date.getDate() - days + 1 + index
      );

      return yerelTarih(date);
    }
  );

  const selected = activities.filter(
    item => dates.includes(item.date)
  );

  const totals = toplamHesapla(selected);

  const daily = dates.map(date => ({
    date,
    steps: toplamHesapla(
      selected.filter(item => item.date === date)
    ).steps,
  }));

  const maxSteps = Math.max(
    1,
    ...daily.map(item => item.steps)
  );

  const graphWidth = Math.max(180, width - 76);
  const barSpace = graphWidth / days;

  const types = [
    ['Yürüyüş', COLORS.secondary],
    ['Koşu', COLORS.accent],
    ['Bisiklet', '#A15F49'],
  ];

  if (loading) return <Yukleniyor />;

  return (
    <Sayfa>

      <Baslik>İstatistiklerim</Baslik>

      {error && (
        <Yazi style={{ color: COLORS.danger }}>
          Veriler yüklenemedi.
        </Yazi>
      )}

      <View style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 7,
      }}>

        {PERIODS.map(([label, value]) => (
          <View key={value} style={{ flex: 1 }}>

            <Buton
              baslik={label}
              renk={
                days === value
                  ? COLORS.secondary
                  : COLORS.lavender
              }
              metinRengi={
                days === value
                  ? COLORS.white
                  : COLORS.text
              }
              onPress={() => setDays(value)}
            />

          </View>
        ))}

      </View>

      <Yazi>
        {dates[0]} – {dates[dates.length - 1]}
      </Yazi>

      {[
        [
          'Toplam adım',
          sayiFormatla(totals.steps),
          COLORS.lavender,
        ],
        [
          'Toplam mesafe',
          `${totals.distance.toFixed(2)} km`,
          COLORS.blue,
        ],
        [
          'Aktif süre',
          `${Math.round(totals.duration / 60)} dk`,
          COLORS.rose,
        ],
        [
          'Tahmini kalori',
          `${totals.calories} kcal`,
          COLORS.peach,
        ],
        [
          'Ortalama günlük adım',
          sayiFormatla(
            Math.round(totals.steps / days)
          ),
          COLORS.lavender,
        ],
      ].map(([label, value, color]) => (

        <Kart key={label} style={{
          backgroundColor: color,
        }}>

          <Yazi>{label}</Yazi>

          <Yazi bold style={{ fontSize: 28 }}>
            {value}
          </Yazi>

        </Kart>

      ))}

      <Kart>

        <Yazi bold>Günlere göre adım sayısı</Yazi>

        <Svg
          width="100%"
          height={180}
          viewBox={`0 0 ${graphWidth} 180`}
        >

          {daily.map((item, index) => {

            const height =
              item.steps / maxSteps * 125;

            const x =
              index * barSpace +
              barSpace * 0.15;

            return (
              <Rect
                key={item.date}
                x={x}
                y={140 - height}
                width={barSpace * 0.7}
                height={height}
                rx={Math.min(4, barSpace * 0.2)}
                fill={
                  index === daily.length - 1
                    ? COLORS.accent
                    : COLORS.secondary
                }
              />
            );
          })}

          {daily.map((item, index) => {

            const showLabel =
              days <= 7 ||
              index % 5 === 0 ||
              index === days - 1;

            if (!showLabel) return null;

            return (
              <SvgText
                key={`label-${item.date}`}
                x={index * barSpace + barSpace / 2}
                y={160}
                fontSize={9}
                fill={COLORS.text}
                textAnchor="middle"
              >
                {item.date.slice(8)}
              </SvgText>
            );
          })}

        </Svg>

        <Yazi>
          Grafik: Seçilen tarih aralığındaki
          günlük kayıtlı adımlar.
        </Yazi>

        <Yazi>
          En yüksek günlük adım: {
            sayiFormatla(
              Math.max(
                0,
                ...daily.map(item => item.steps)
              )
            )
          }
        </Yazi>

      </Kart>

      <Kart>

        <Baslik style={{ fontSize: 28 }}>
          Aktivite dağılımı
        </Baslik>

        <Yazi>
          Toplam {selected.length} aktivite
        </Yazi>

        {types.map(([type, color]) => {
          const count = selected.filter(
            item => item.type === type
          ).length;

          const percent = selected.length
            ? count / selected.length * 100
            : 0;

          return (
            <View
              key={type}
              style={{ gap: 7, marginVertical: 5 }}
            >

              <Yazi>
                {type}: {count} aktivite
                {' · %'}{Math.round(percent)}
              </Yazi>

              <View style={{
                height: 14,
                backgroundColor: COLORS.lavender,
                borderRadius: 7,
                overflow: 'hidden',
              }}>

                <View style={{
                  height: 14,
                  width: `${percent}%`,
                  backgroundColor: color,
                }} />

              </View>

            </View>
          );
        })}

      </Kart>

    </Sayfa>
  );
}
