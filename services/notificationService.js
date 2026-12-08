import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

const CHANNEL = 'fittrack';
const REMINDER_KIND = 'fittrack-reminder';
const hatirlaticiIslemleri = new Map();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function bildirimIzniAl() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(
      CHANNEL,
      {
        name: 'FitTrack Bildirimleri',
        importance: AndroidImportance.HIGH,
      }
    );
  }

  let permission =
    await Notifications.getPermissionsAsync();

  if (!permission.granted) {
    permission =
      await Notifications.requestPermissionsAsync();
  }

  return permission.granted;
}

// Aynı hesaba ait planlama ve iptal işlemlerini sırayla tamamla.
function siraylaYurut(uid, islem) {
  const onceki = hatirlaticiIslemleri.get(uid) ?? Promise.resolve();
  const sonuc = onceki.catch(() => {}).then(islem);
  hatirlaticiIslemleri.set(uid, sonuc);

  function tamamlandi() {
    if (hatirlaticiIslemleri.get(uid) === sonuc) {
      hatirlaticiIslemleri.delete(uid);
    }
  }

  sonuc.then(tamamlandi, tamamlandi);
  return sonuc;
}

async function hatirlaticilariGetir(uid) {
  const scheduled =
    await Notifications.getAllScheduledNotificationsAsync();

  return scheduled.filter(item =>
    item.content.data?.kind === REMINDER_KIND &&
    item.content.data?.uid === uid
  );
}

function hatirlaticilariSil(items) {
  return Promise.all(
    items.map(item =>
      Notifications.cancelScheduledNotificationAsync(
        item.identifier
      )
    )
  );
}

// Yalnızca ilgili hesabın yerel hatırlatıcıları kaldırılır.
export function hatirlaticiIptal(uid, gecerli = () => true) {
  return siraylaYurut(uid, async () => {
    if (!gecerli()) return;
    const items = await hatirlaticilariGetir(uid);
    if (gecerli()) await hatirlaticilariSil(items);
  });
}

export function hatirlaticiAyarla(uid, hour, minute, gecerli = () => true) {
  return siraylaYurut(uid, async () => {
    if (!gecerli()) return false;
    const granted = await bildirimIzniAl();
    if (!granted || !gecerli()) return false;

    const oncekiHatirlaticilar = await hatirlaticilariGetir(uid);
    if (!gecerli()) return false;

    const mevcut = oncekiHatirlaticilar.find(item => {
      const data = item.content.data;
      return data.hour === hour && data.minute === minute;
    });
    if (mevcut) {
      await hatirlaticilariSil(
        oncekiHatirlaticilar.filter(item => item.identifier !== mevcut.identifier)
      );
      return true;
    }

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Hareket zamanı!',
        body: 'Bugünkü aktiviteni kaydetmeyi unutma.',
        data: { kind: REMINDER_KIND, uid, hour, minute },
      },

      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: CHANNEL,
      },
    });

    if (!gecerli()) {
      await Notifications.cancelScheduledNotificationAsync(identifier);
      return false;
    }

    try {
      await hatirlaticilariSil(oncekiHatirlaticilar);
    } catch (error) {
      await Notifications.cancelScheduledNotificationAsync(identifier);
      throw error;
    }

    return true;
  });
}

// Hedef ve rozet bildirimleri
export async function anlikBildirim(title, body) {
  const permission =
    await Notifications.getPermissionsAsync();

  if (!permission.granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: Platform.OS === 'android'
      ? { channelId: CHANNEL }
      : null,
  });

  return true;
}

// Test amacıyla 5 saniye sonra bildirim
export async function testBildirimi() {
  const granted = await bildirimIzniAl();

  if (!granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'FitTrack',
      body: 'Bildirim sistemi başarıyla çalışıyor.',
    },
    trigger: {
      type:
        Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      repeats: false,
      channelId: CHANNEL,
    },
  });

  return true;
}
