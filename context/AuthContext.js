import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';

import {
  profiliGetir,
} from '../services/firestoreService';

import {
  hatirlaticiAyarla,
  hatirlaticiIptal,
} from '../services/notificationService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    let oncekiUid = null;

    const unsubscribe = onAuthStateChanged(
      auth,
      currentUser => {
        const uid = currentUser?.uid;
        if (oncekiUid && oncekiUid !== uid) {
          hatirlaticiIptal(oncekiUid).catch(error => {
            console.log('Hatırlatıcı iptali:', error.message);
          });
        }

        oncekiUid = uid;
        setUser(currentUser);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const uid = user?.uid;

  useEffect(() => {
    if (!uid || loading || registering) {
      return;
    }

    let cancelled = false;
    const gecerliOturum = () =>
      !cancelled && auth.currentUser?.uid === uid;

    async function bildirimleriEsitle() {
      try {
        const profile = await profiliGetir(uid);

        if (!gecerliOturum()) return;

        if (profile?.reminderEnabled) {
          await hatirlaticiAyarla(
            uid,
            profile.reminderHour ?? 18,
            profile.reminderMinute ?? 0,
            gecerliOturum
          );
        } else {
          await hatirlaticiIptal(uid, gecerliOturum);
        }

      } catch (error) {
        console.log(
          'Bildirim senkronizasyonu:',
          error.message
        );
      }
    }

    bildirimleriEsitle();

    return () => {
      cancelled = true;
    };

  }, [uid, loading, registering]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        registering,
        setRegistering,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
