import { useState } from 'react';

import {
  View,
  Alert,
  Platform,
  Switch,
  StyleSheet,
} from 'react-native';

import {
  signOut,
  updateProfile,
} from 'firebase/auth';

import { auth } from '../../config/firebase';

import { useAuth } from '../../context/AuthContext';

import {
  useProfile,
} from '../../hooks/useFitTrack';

import {
  profilKaydet,
} from '../../services/firestoreService';

import {
  hatirlaticiAyarla,
  hatirlaticiIptal,
  testBildirimi,
} from '../../services/notificationService';

import { COLORS } from '../../constants/theme';

import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Alan,
  Buton,
  Yukleniyor,
} from '../../components/UI';

export default function Profil() {
  const { user } = useAuth();

  const {
    data: profile,
    loading,
    error,
  } = useProfile();

  const [nameInput, setName] = useState(/** @type {string | undefined} */ (undefined));
  const [goalInput, setGoal] = useState(/** @type {string | undefined} */ (undefined));
  const [enabledInput, setEnabled] = useState(/** @type {boolean | undefined} */ (undefined));
  const [hourInput, setHour] = useState(/** @type {string | undefined} */ (undefined));
  const [minuteInput, setMinute] = useState(/** @type {string | undefined} */ (undefined));
  const [saving, setSaving] = useState(false);

  const name = nameInput ?? (profile?.name || user?.displayName || '');
  const goal = goalInput ?? String(profile?.dailyGoal || 8000);
  const enabled = enabledInput ?? Boolean(profile?.reminderEnabled);
  const hour = hourInput ?? String(profile?.reminderHour ?? 18);
  const minute = minuteInput ?? String(profile?.reminderMinute ?? 0);

  async function kaydet() {
    if (saving) return;

    const dailyGoal = Number(goal);

    const h = Number(hour);
    const m = Number(minute);

    if (!name.trim()) {
      Alert.alert('Adınızı giriniz.');
      return;
    }

    if (
      !Number.isInteger(dailyGoal) ||
      dailyGoal < 1 ||
      dailyGoal > 100000
    ) {
      Alert.alert('Geçerli bir hedef giriniz.');
      return;
    }

    if (
      !hour.trim() ||
      !minute.trim() ||
      !Number.isInteger(h) ||
      h < 0 ||
      h > 23 ||
      !Number.isInteger(m) ||
      m < 0 ||
      m > 59
    ) {
      Alert.alert('Geçerli bir saat giriniz.');
      return;
    }

    setSaving(true);

    try {
      let reminderEnabled = enabled;

      if (enabled) {
        reminderEnabled =
          await hatirlaticiAyarla(
            user.uid,
            h,
            m
          );

        if (!reminderEnabled) {
          setEnabled(false);

          await hatirlaticiIptal(user.uid);

          Alert.alert(
            'Bildirim izni verilmedi.'
          );
        }

      } else {
        await hatirlaticiIptal(user.uid);
      }

      await profilKaydet(user.uid, {
        name: name.trim(),
        email: user.email,
        dailyGoal,
        reminderEnabled,
        reminderHour: h,
        reminderMinute: m,
      });

      await updateProfile(user, {
        displayName: name.trim(),
      });

      Alert.alert('Profil ayarları kaydedildi.');

    } catch {
      Alert.alert(
        'Ayarlar tamamen kaydedilemedi.',
        'Firebase ve cihaz izinlerini kontrol ediniz.'
      );

    } finally {
      setSaving(false);
    }
  }

  async function bildirimTestEt() {
    try {
      const result = await testBildirimi();

      if (result) {
        Alert.alert(
          'Test bildirimi',
          'Bildirim yaklaşık 5 saniye sonra gösterilecektir.'
        );
      } else {
        Alert.alert('Bildirim izni gerekli.');
      }

    } catch {
      Alert.alert('Bildirim oluşturulamadı.');
    }
  }

  async function oturumuKapat() {
    try {
      await hatirlaticiIptal(user.uid);
      await signOut(auth);
    } catch {
      if (Platform.OS === 'web') {
        globalThis.alert('Çıkış yapılamadı.');
      } else {
        Alert.alert('Çıkış yapılamadı.');
      }
    }
  }

  function cikisYap() {
    const message = 'Oturumunuzu kapatmak istiyor musunuz?';

    if (Platform.OS === 'web') {
      if (globalThis.confirm(message)) {
        void oturumuKapat();
      }
      return;
    }

    Alert.alert('Çıkış Yap', message, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Çıkış Yap', onPress: oturumuKapat },
    ]);
  }

  if (loading) return <Yukleniyor />;

  return (
    <Sayfa>

      <Baslik>Benim profilim</Baslik>

      {error && (
        <Yazi style={{ color: COLORS.danger }}>
          Profil verileri yüklenemedi.
        </Yazi>
      )}

      <Kart style={{
        alignItems: 'center',
        backgroundColor: COLORS.lavender,
      }}>

        <View style={styles.avatar}>

          <Yazi bold style={{ fontSize: 38 }}>
            {(name || '?')
              .charAt(0)
              .toUpperCase()}
          </Yazi>

        </View>

        <Yazi bold>{name || 'FitTrack Kullanıcısı'}</Yazi>

        <Yazi>{user?.email}</Yazi>

      </Kart>

      <Alan
        etiket="Adınız"
        value={name}
        onChangeText={setName}
        editable={!saving}
      />

      <Kart style={{
        backgroundColor: COLORS.peach,
      }}>

        <Baslik style={{ fontSize: 29 }}>
          Günlük hedefim
        </Baslik>

        <Alan
          etiket="Günlük adım hedefi"
          value={goal}
          onChangeText={setGoal}
          keyboardType="number-pad"
          editable={!saving}
        />

        {[5000, 8000, 10000].map(value => (
          <Buton
            key={value}
            baslik={`${value} adım`}
            renk={
              Number(goal) === value
                ? COLORS.secondary
                : COLORS.white
            }
            metinRengi={
              Number(goal) === value
                ? COLORS.white
                : COLORS.text
            }
            onPress={() => setGoal(String(value))}
            disabled={saving}
          />
        ))}

      </Kart>

      <Kart style={{
        backgroundColor: COLORS.rose,
      }}>

        <Baslik style={{ fontSize: 29 }}>
          Hatırlatıcılar
        </Baslik>

        <View style={styles.row}>

          <Yazi style={{ flex: 1 }}>
            Bildirimleri etkinleştir
          </Yazi>

          <Switch
            accessibilityLabel="Bildirimleri etkinleştir"
            value={enabled}
            onValueChange={setEnabled}
            disabled={saving}
            trackColor={{
              false: COLORS.border,
              true: COLORS.secondary,
            }}
          />

        </View>

        {enabled && (
          <>
            <Yazi>
              Her gün hangi saatte
              hatırlatma almak istersiniz?
            </Yazi>

            <View style={styles.row}>

              <View style={{ flex: 1 }}>
                <Alan
                  etiket="Saat"
                  value={hour}
                  onChangeText={setHour}
                  maxLength={2}
                  keyboardType="number-pad"
                  editable={!saving}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Alan
                  etiket="Dakika"
                  value={minute}
                  onChangeText={setMinute}
                  maxLength={2}
                  keyboardType="number-pad"
                  editable={!saving}
                />
              </View>

            </View>
          </>
        )}

        <Buton
          baslik="Test Bildirimi Gönder"
          renk={COLORS.lavender}
          metinRengi={COLORS.text}
          onPress={bildirimTestEt}
          disabled={saving}
        />

      </Kart>

      <Buton
        baslik={
          saving
            ? 'Kaydediliyor...'
            : 'Ayarları Kaydet'
        }
        onPress={kaydet}
        disabled={saving}
      />

      <Buton
        baslik="Çıkış Yap"
        renk={COLORS.rose}
        metinRengi={COLORS.danger}
        onPress={cikisYap}
        disabled={saving}
      />

    </Sayfa>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
