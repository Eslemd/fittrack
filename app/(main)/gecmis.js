import { useState } from 'react';

import {
  View,
  Modal,
  ScrollView,
  Pressable,
  Alert,
  Share,
  StyleSheet,
} from 'react-native';

import { useAuth } from '../../context/AuthContext';

import {
  useActivities,
} from '../../hooks/useFitTrack';

import {
  aktiviteSil,
  aktiviteGuncelle,
  aktiviteleriGetir,
  rozetKaydet,
} from '../../services/firestoreService';

import {
  kazanilabilirRozetler,
} from '../../constants/badges';

import {
  sureFormatla,
  adimMesafesi,
  hizHesapla,
  kaloriHesapla,
  sayiFormatla,
  yerelTarih,
} from '../../utils/calculations';

import RotaHaritasi from
  '../../components/RotaHaritasi';

import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Alan,
  Buton,
  Yukleniyor,
} from '../../components/UI';

import { COLORS } from '../../constants/theme';

const FILTERS = [
  'Tümü',
  'Yürüyüş',
  'Koşu',
  'Bisiklet',
];

const HAFTA_GUNLERI = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

function AktiviteTakvimi({ activities, selectedDate, onDateChange }) {
  const [monthDate, setMonthDate] = useState(() => new Date());
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const activityDates = new Set(activities.map(item => item.date));
  const cellCount = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  function ayDegistir(direction) {
    setMonthDate(current => new Date(
      current.getFullYear(), current.getMonth() + direction, 1
    ));
    onDateChange(null);
  }

  return (
    <Kart>
      <Baslik style={{ fontSize: 28 }}>Aktivite takvimi</Baslik>
      <View style={styles.calendarHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Önceki ay"
          onPress={() => ayDegistir(-1)}
          style={styles.monthButton}
        >
          <Yazi bold style={styles.monthArrow}>‹</Yazi>
        </Pressable>
        <Yazi bold style={styles.monthLabel}>
          {monthDate.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}
        </Yazi>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sonraki ay"
          onPress={() => ayDegistir(1)}
          style={styles.monthButton}
        >
          <Yazi bold style={styles.monthArrow}>›</Yazi>
        </Pressable>
      </View>

      <View style={styles.calendarGrid}>
        {HAFTA_GUNLERI.map(day => (
          <Yazi key={day} bold style={styles.weekday}>{day}</Yazi>
        ))}

        {Array.from({ length: cellCount }, (_, index) => {
          const day = index - firstDay + 1;
          if (day < 1 || day > daysInMonth) {
            return <View key={`empty-${index}`} style={styles.dayCell} />;
          }

          const date = new Date(year, month, day);
          const dateKey = yerelTarih(date);
          const hasActivity = activityDates.has(dateKey);
          const selected = selectedDate === dateKey;

          return (
            <View key={dateKey} style={styles.dayCell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${date.toLocaleDateString('tr-TR', {
                  day: 'numeric', month: 'long', year: 'numeric',
                })}, ${hasActivity ? 'aktivite var' : 'aktivite yok'}`}
                accessibilityState={{ selected }}
                onPress={() => onDateChange(dateKey)}
                style={[styles.dayButton, selected && styles.selectedDay]}
              >
                <Yazi bold={hasActivity || selected} style={selected && styles.selectedDayText}>
                  {day}
                </Yazi>
                <View style={[
                  styles.dayMarker,
                  hasActivity && styles.activityMarker,
                  hasActivity && selected && styles.selectedMarker,
                ]} />
              </Pressable>
            </View>
          );
        })}
      </View>

      <View style={styles.calendarLegend}>
        <View style={[styles.dayMarker, styles.activityMarker]} />
        <Yazi style={styles.calendarCaption}>Aktivite kaydı olan gün</Yazi>
      </View>
    </Kart>
  );
}

export default function Gecmis() {
  const { user } = useAuth();

  const {
    data: activities,
    loading,
    error,
  } = useActivities();

  const [filter, setFilter] = useState('Tümü');
  const [selectedDate, setSelectedDate] = useState(null);

  const [expanded, setExpanded] = useState(null);

  const [editing, setEditing] = useState(null);

  const [steps, setSteps] = useState('');
  const [minutes, setMinutes] = useState('');
  const [distance, setDistance] = useState('');

  const [saving, setSaving] = useState(false);

  const filtered = activities.filter(
    item =>
      (filter === 'Tümü' || item.type === filter) &&
      (!selectedDate || item.date === selectedDate)
  );

  const number = value => {
    const text = value.trim();
    return text ? Number(text.replace(',', '.')) : NaN;
  };

  async function paylas(item) {
    const message = [
      `FitTrack · ${item.type}`,
      `Tarih: ${item.date}`,
      `Süre: ${sureFormatla(item.duration || 0)}`,
      `Adım: ${sayiFormatla(item.steps || 0)}`,
      `Mesafe: ${Number(item.distance || 0).toFixed(2)} km`,
      `Ortalama hız: ${Number(item.speed || 0).toFixed(2)} km/sa`,
      `Tahmini kalori: ${item.calories || 0} kcal`,
    ].join('\n');

    try {
      await Share.share({ title: 'FitTrack Aktivite Özeti', message });
    } catch {
      Alert.alert('Aktivite paylaşılamadı.');
    }
  }

  function duzenle(item) {
    setEditing(item);

    setSteps(String(item.steps || 0));

    setMinutes(
      String((item.duration || 0) / 60)
    );

    setDistance(
      String(item.distance || 0)
    );
  }

  async function guncelle() {
    if (!editing || saving) return;

    const bike = editing.type === 'Bisiklet';

    const newSteps =
      bike ? 0 : number(steps);

    const duration = Math.round(
      number(minutes) * 60
    );

    // GPS mesafesi düzenleme sırasında korunur.
    const newDistance =
      editing.distanceSource === 'gps'
        ? editing.distance
        : editing.distanceSource === 'step_estimate'
        ? adimMesafesi(newSteps)
        : number(distance);

    if (
      !Number.isInteger(newSteps) ||
      newSteps < 0 ||
      newSteps > 200000 ||
      !Number.isFinite(duration) ||
      duration <= 0 ||
      duration > 86400 ||
      !Number.isFinite(newDistance) ||
      newDistance < 0 ||
      newDistance > 1000 ||
      (bike && newDistance <= 0)
    ) {
      Alert.alert('Geçerli değerler giriniz.');
      return;
    }

    setSaving(true);

    try {
      await aktiviteGuncelle(
        user.uid,
        editing.id,
        {
          steps: newSteps,

          stepSource: bike
            ? 'none'
            : newSteps === editing.steps
            ? editing.stepSource || 'manual'
            : 'manual',

          duration,

          distance: Number(
            newDistance.toFixed(3)
          ),

          calories: kaloriHesapla(
            editing.type,
            duration
          ),

          speed: Number(
            hizHesapla(
              newDistance,
              duration
            ).toFixed(2)
          ),
        }
      );

      setEditing(null);

      // Düzenleme sonucunda yeni başarı oluşabilir.
      try {
        const all =
          await aktiviteleriGetir(user.uid);

        const eligible =
          kazanilabilirRozetler(all);

        const earned = [];

        for (const badge of eligible) {
          if (await rozetKaydet(user.uid, badge)) {
            earned.push(badge.name);
          }
        }

        if (earned.length > 0) {
          Alert.alert(
            'Yeni başarı!',
            earned.join(', ')
          );
        }

      } catch (error) {
        console.log(error.message);
      }

    } catch {
      Alert.alert('Aktivite güncellenemedi.');

    } finally {
      setSaving(false);
    }
  }

  function sil(item) {
    Alert.alert(
      'Aktiviteyi Sil',
      'Bu kayıt kalıcı olarak silinecektir.',
      [
        {
          text: 'Vazgeç',
          style: 'cancel',
        },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await aktiviteSil(
                user.uid,
                item.id
              );
            } catch {
              Alert.alert('Aktivite silinemedi.');
            }
          },
        },
      ]
    );
  }

  if (loading) return <Yukleniyor />;

  return (
    <Sayfa>

      <Baslik>Aktivite günlüğüm</Baslik>

      {error && (
        <Yazi style={{ color: COLORS.danger }}>
          Aktivite kayıtları yüklenemedi.
        </Yazi>
      )}

      <AktiviteTakvimi
        activities={activities}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
      />

      <View style={styles.filters}>

        {FILTERS.map(item => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{
              selected: filter === item,
            }}
            onPress={() => setFilter(item)}
            style={[
              styles.filter,
              {
                backgroundColor:
                  filter === item
                    ? COLORS.secondary
                    : COLORS.lavender,
              },
            ]}
          >

            <Yazi bold style={{
              color: filter === item
                ? COLORS.white
                : COLORS.text,
            }}>
              {item}
            </Yazi>

          </Pressable>
        ))}

      </View>

      {selectedDate && (
        <View style={styles.calendarHeader}>
          <Yazi bold>{selectedDate.split('-').reverse().join('.')}</Yazi>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSelectedDate(null)}
            style={styles.clearDateButton}
          >
            <Yazi style={{ color: COLORS.secondary }}>Tüm günleri göster</Yazi>
          </Pressable>
        </View>
      )}

      <Yazi>
        {filtered.length} aktivite bulundu.
      </Yazi>

      {filtered.map(item => (

        <Kart key={item.id}>

          <Yazi bold style={{ fontSize: 21 }}>
            {item.type === 'Yürüyüş'
              ? '🚶'
              : item.type === 'Koşu'
              ? '🏃'
              : '🚴'
            } {item.type}
          </Yazi>

          <Yazi>{item.date}</Yazi>

          <Yazi>
            Adım: {
              sayiFormatla(item.steps || 0)
            }
          </Yazi>

          <Yazi>
            Süre: {
              sureFormatla(item.duration || 0)
            }
          </Yazi>

          <Yazi>
            Mesafe: {
              Number(item.distance || 0).toFixed(2)
            } km
          </Yazi>

          <Yazi>
            Ortalama hız: {
              Number(item.speed || 0).toFixed(2)
            } km/sa
          </Yazi>

          <Yazi>
            Tahmini kalori: {
              item.calories || 0
            } kcal
          </Yazi>

          <Yazi>
            Adım kaynağı: {
              item.stepSource === 'sensor'
                ? 'Pedometer'
                : item.stepSource === 'none'
                ? 'Uygulanamaz'
                : 'Manuel'
            }
          </Yazi>

          <Yazi>
            Mesafe kaynağı: {
              item.distanceSource === 'gps'
                ? 'GPS'
                : item.distanceSource === 'manual'
                ? 'Manuel'
                : 'Adım tahmini'
            }
          </Yazi>

          {item.route?.length > 0 && (
            <>
              <Buton
                baslik={
                  expanded === item.id
                    ? 'Rotayı Gizle'
                    : 'Rotayı Görüntüle'
                }
                renk={COLORS.blue}
                metinRengi={COLORS.text}
                onPress={() =>
                  setExpanded(
                    expanded === item.id
                      ? null
                      : item.id
                  )
                }
              />

              {expanded === item.id && (
                <RotaHaritasi route={item.route} />
              )}
            </>
          )}

          <Buton
            baslik="Paylaş"
            renk={COLORS.blue}
            metinRengi={COLORS.text}
            onPress={() => paylas(item)}
          />

          <Buton
            baslik="Düzenle"
            renk={COLORS.lavender}
            metinRengi={COLORS.text}
            onPress={() => duzenle(item)}
          />

          <Buton
            baslik="Sil"
            renk={COLORS.rose}
            metinRengi={COLORS.danger}
            onPress={() => sil(item)}
          />

        </Kart>
      ))}

      {filtered.length === 0 && (
        <Kart>
          <Yazi>Aktivite kaydı bulunamadı.</Yazi>
        </Kart>
      )}

      <Modal
        visible={Boolean(editing)}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!saving) setEditing(null);
        }}
      >

        <View style={styles.overlay}>

          <ScrollView
            contentContainerStyle={styles.modal}
            keyboardShouldPersistTaps="handled"
          >

            <Kart>

              <Baslik>Aktiviteyi düzenle</Baslik>

              {editing?.type !== 'Bisiklet' && (
                <Alan
                  etiket="Adım sayısı"
                  value={steps}
                  onChangeText={setSteps}
                  keyboardType="number-pad"
                  editable={!saving}
                />
              )}

              <Alan
                etiket="Süre (dakika)"
                value={minutes}
                onChangeText={setMinutes}
                keyboardType="decimal-pad"
                editable={!saving}
              />

              {editing?.distanceSource === 'manual' && (
                <Alan
                  etiket="Mesafe (km)"
                  value={distance}
                  onChangeText={setDistance}
                  keyboardType="decimal-pad"
                  editable={!saving}
                />
              )}

              {editing?.distanceSource === 'gps' && (
                <Yazi>
                  GPS ile ölçülmüş mesafe korunacaktır.
                </Yazi>
              )}

              {editing?.distanceSource === 'step_estimate' && (
                <Yazi>
                  Mesafe yeni adım sayısına göre
                  hesaplanacaktır.
                </Yazi>
              )}

              <Buton
                baslik="Değişiklikleri Kaydet"
                onPress={guncelle}
                disabled={saving}
              />

              <Buton
                baslik="Vazgeç"
                renk={COLORS.lavender}
                metinRengi={COLORS.text}
                onPress={() => setEditing(null)}
                disabled={saving}
              />

            </Kart>

          </ScrollView>

        </View>

      </Modal>

    </Sayfa>
  );
}

const styles = StyleSheet.create({
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  monthButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.lavender,
  },
  monthArrow: {
    fontSize: 23,
    color: COLORS.secondary,
  },
  monthLabel: {
    flex: 1,
    fontSize: 18,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  weekday: {
    width: '14.2857%',
    paddingVertical: 6,
    fontSize: 12,
    color: COLORS.muted,
    textAlign: 'center',
  },
  dayCell: {
    width: '14.2857%',
    padding: 2,
  },
  dayButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: 10,
  },
  selectedDay: { backgroundColor: COLORS.secondary },
  selectedDayText: { color: COLORS.white },
  dayMarker: { width: 6, height: 6, borderRadius: 3 },
  activityMarker: { backgroundColor: COLORS.accent },
  selectedMarker: { backgroundColor: COLORS.white },
  calendarLegend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  calendarCaption: { fontSize: 13, color: COLORS.muted },
  clearDateButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  filter: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    minHeight: 44,
    borderRadius: 20,
  },
  overlay: {
    flex: 1,
    backgroundColor: '#00000066',
  },
  modal: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
});
