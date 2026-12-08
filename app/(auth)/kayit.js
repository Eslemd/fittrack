import { useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';

import {
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';

import {
  doc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/theme';

import {
  Sayfa,
  Baslik,
  Alan,
  Kart,
  Buton,
} from '../../components/UI';

export default function Kayit() {
  const router = useRouter();
  const { setRegistering } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  async function kayitOl() {
    if (busyRef.current) return;

    if (!name.trim() || !email.trim()) {
      Alert.alert('Tüm alanları doldurunuz.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    if (password !== again) {
      Alert.alert('Şifreler eşleşmiyor.');
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setRegistering(true);

    let created = false;

    try {
      const result =
        await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      created = true;

      await updateProfile(result.user, {
        displayName: name.trim(),
      });

      await setDoc(
        doc(db, 'users', result.user.uid),
        {
          name: name.trim(),
          email: result.user.email,
          dailyGoal: 8000,
          reminderEnabled: false,
          reminderHour: 18,
          reminderMinute: 0,
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );

    } catch {
      Alert.alert(
        created
          ? 'Hesap oluşturuldu. Profil bilgilerinizi profil ekranından tamamlayınız.'
          : 'Hesap oluşturulamadı.'
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
      setRegistering(false);
    }
  }

  return (
    <Sayfa>
      <Baslik style={{
        fontSize: 56,
        textAlign: 'center',
      }}>
        FitTrack
      </Baslik>

      <Kart>
        <Baslik>Yeni başlangıç</Baslik>

        <Alan
          etiket="Adınız"
          value={name}
          onChangeText={setName}
        />

        <Alan
          etiket="E-posta"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Alan
          etiket="Şifre"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Alan
          etiket="Şifre tekrar"
          value={again}
          onChangeText={setAgain}
          secureTextEntry
        />

        <Buton
          baslik={busy ? 'Kaydediliyor...' : 'Kayıt Ol'}
          onPress={kayitOl}
          disabled={busy}
          renk={COLORS.accent}
        />

        <Buton
          baslik="Giriş Ekranına Dön"
          renk={COLORS.lavender}
          metinRengi={COLORS.text}
          disabled={busy}
          onPress={() => router.replace('/giris')}
        />
      </Kart>
    </Sayfa>
  );
}
