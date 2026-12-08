import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDocs,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from '../config/firebase';

function activitiesRef(uid) {
  return collection(db, 'users', uid, 'activities');
}

function profileRef(uid) {
  return doc(db, 'users', uid);
}

function badgesRef(uid) {
  return collection(db, 'users', uid, 'achievements');
}

function documents(snapshot) {
  return snapshot.docs.map(d => ({
    ...d.data(),
    id: d.id,
  }));
}

export function aktiviteEkle(uid, activity) {
  return addDoc(activitiesRef(uid), {
    ...activity,
    createdAt: serverTimestamp(),
  });
}

export function aktiviteSil(uid, id) {
  return deleteDoc(
    doc(db, 'users', uid, 'activities', id)
  );
}

export function aktiviteGuncelle(uid, id, data) {
  return updateDoc(
    doc(db, 'users', uid, 'activities', id),
    data
  );
}

export async function aktiviteleriGetir(uid) {
  const snapshot = await getDocs(activitiesRef(uid));
  return documents(snapshot);
}

export function aktiviteleriDinle(uid, callback, onError) {
  const q = query(
    activitiesRef(uid),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    q,
    snapshot => callback(documents(snapshot)),
    onError
  );
}

export function profiliDinle(uid, callback, onError) {
  return onSnapshot(
    profileRef(uid),
    snapshot => callback(
      snapshot.exists() ? snapshot.data() : null
    ),
    onError
  );
}

export async function profiliGetir(uid) {
  const snapshot = await getDoc(profileRef(uid));

  return snapshot.exists()
    ? snapshot.data()
    : null;
}

export function profilKaydet(uid, data) {
  return setDoc(
    profileRef(uid),
    data,
    { merge: true }
  );
}

export function rozetleriDinle(uid, callback, onError) {
  return onSnapshot(
    badgesRef(uid),
    snapshot => callback(documents(snapshot)),
    onError
  );
}

// Bir rozet yalnızca ilk kez kazanıldığında oluşturulur.
export async function rozetKaydet(uid, badge) {
  const ref = doc(
    db,
    'users',
    uid,
    'achievements',
    badge.id
  );

  return runTransaction(db, async transaction => {
    const existing = await transaction.get(ref);

    if (existing.exists()) {
      return false;
    }

    transaction.set(ref, {
      name: badge.name,
      earnedAt: serverTimestamp(),
    });

    return true;
  });
}
