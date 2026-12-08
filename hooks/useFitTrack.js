import { useState, useEffect } from 'react';

import { useAuth } from '../context/AuthContext';

import {
  aktiviteleriDinle,
  profiliDinle,
  rozetleriDinle,
} from '../services/firestoreService';

function useLiveData(subscribe, initialValue) {
  const { user } = useAuth();
  const uid = user?.uid;

  const [snapshot, setSnapshot] = useState(null);

  useEffect(() => {
    if (!uid) return;

    let aktif = true;
    const unsubscribe = subscribe(
      uid,
      data => {
        if (aktif) setSnapshot({ uid, data, error: null });
      },
      error => {
        if (!aktif) return;

        setSnapshot(onceki => ({
          uid,
          data: onceki?.uid === uid ? onceki.data : initialValue,
          error: error.message,
        }));
      }
    );

    return () => {
      aktif = false;
      unsubscribe();
    };
  }, [uid, subscribe, initialValue]);

  if (!snapshot || snapshot.uid !== uid) {
    return { data: initialValue, loading: Boolean(uid), error: null };
  }

  return { data: snapshot.data, loading: false, error: snapshot.error };
}

const EMPTY = [];

export function useActivities() {
  return useLiveData(aktiviteleriDinle, EMPTY);
}

export function useProfile() {
  return useLiveData(profiliDinle, null);
}

export function useBadges() {
  return useLiveData(rozetleriDinle, EMPTY);
}
