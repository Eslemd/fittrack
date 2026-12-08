# FitTrack

Mobil Programlama laboratuvarı için fiziksel aktivite takip uygulaması. Yürüyüş, koşu ve bisiklet aktivitelerini ön planda izler. Süre, adım, mesafe, ortalama hız ve tahmini kalori bilgileri hesaplanır. Geçmiş kayıtları ve kazanılan rozetler oturum sahibinin Firestore alanında tutulur.

## Çalıştırma

```sh
npm ci
npx expo start --go --clear
```

Bilgisayar ve telefon aynı ağdayken QR kodunu SDK 58 ile uyumlu Expo Go ile açın. Pedometer kullanılamadığında adım sayısı manuel girilebilir. GPS izleme uygulama ön plandayken çalışır.

## Firebase kurulumu

1. Firebase Console’da bir proje ve **FitTrack Mobile** adlı bir Web uygulaması oluşturun.
2. Authentication bölümünde **Email/Password** sağlayıcısını etkinleştirin.
3. Cloud Firestore Standard veritabanını üretim modunda oluşturun. Aşağıdaki güvenlik kurallarını yayımlayın.
4. Web uygulaması ayarlarını proje kökündeki `.env.local` dosyasında karşılık gelen değişkenlere yazın.

```dotenv
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

### Firestore kuralları

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    function isOwner(uid) {
      return request.auth != null
        && request.auth.uid == uid;
    }

    match /users/{uid} {

      allow read, create, update:
        if isOwner(uid);

      match /activities/{activityId} {
        allow read, create, update, delete:
          if isOwner(uid);
      }

      match /achievements/{badgeId} {
        allow read, create:
          if isOwner(uid);
      }
    }
  }
}
```

Profil belgeleri `users/{uid}` altında tutulur. Aktivite geçmişi `activities`, kazanılan rozetler `achievements` alt koleksiyonundadır.

## Kullanılan teknolojiler

React Native, Expo Router ve Firebase JavaScript SDK kullanılır. AsyncStorage oturum ve cihazdaki hatırlatma durumunu tutar. Expo Location ve Expo Sensors ölçümleri alır. React Native Maps rotayı, React Native SVG grafikleri çizer. Expo Notifications yerel hatırlatmalar ile hedef ve rozet bildirimlerini planlar. Başlıklarda Marck Script, gövde metninde Andika kullanılır.

## İki geliştirme görevi

- **Aktivite paylaşımı** — Geçmişteki **Paylaş** düğmesi tür, tarih, süre, adım, mesafe ve tahmini kalori özetini cihazın paylaşım menüsüne verir. GPS rotası ve koordinatlar paylaşım metnine dahil edilmez.
- **Aktivite takvimi** — Geçmişte aylık takvim açılır. Aktivite olan günler işaretlenir ve gün seçimi listeyi o tarihle sınırlar.

### Yapay zekâ kullanım raporu

| Başlık | Aktivite paylaşımı | Aktivite takvimi |
| --- | --- | --- |
| Araç ve istek | Codex ile föydeki Share görevini geçmiş ekranına ekleme ve konum bilgisini dışarıda tutma | Codex ile aylık aktivite günlerini işaretleme ve seçilen günü filtreleme |
| Değiştirilen dosya | `app/(main)/gecmis.js` | `app/(main)/gecmis.js` |
| Kullanılan API | React Native Share | JavaScript Date ve mevcut Firestore aktivite listesi |
| Uygulama ayrıntısı | Paylaşılacak alanlar ayrı ayrı seçilir | Gün anahtarı yerel tarihten üretilir. Takvim seçimi kategori filtresiyle birlikte çalışır. |
| Kontrol | Paylaşım metni örnek veriyle doğrulandı. | Ay değiştirme ve gün filtresi örnek veriyle doğrulandı. |
| Cihaz testi | Expo Go ve cihazın paylaşım menüsüyle yapılır. | Expo Go’da örnek aktivitelerle yapılır. |
| Eklenen kütüphane | React Native'in mevcut Share API'si | JavaScript Date ve mevcut React Native bileşenleri |
| Fonksiyonlar | `paylas` kayıt alanlarından paylaşım metnini üretir ve paylaşım menüsünü açar. | `AktiviteTakvimi` ayın günlerini üretir, aktivite bulunan günleri işaretler ve seçilen güne göre filtreler. |
| Karşılaşılan sorun | Aktivite kaydı GPS noktaları da içerir. | UTC tabanlı gün anahtarı yerel tarihten sapabilir. |
| Uygulanan çözüm | Paylaşım metnine yalnızca özet alanlar alınır. | Takvim ve Firestore kayıtları aynı yerel tarih fonksiyonunu kullanır. |
| Öğrenilen kavramlar | Cihaz paylaşım menüsü ve paylaşım alanlarının seçimi | Yerel tarih, aylık takvim ve birleşik filtreleme |

## Föy test kontrol listesi

Canlı Firebase testleri iki örnek hesapla ve uygulamanın Firestore servis fonksiyonlarıyla yürütüldü. Konum, sensör, arayüz ve yerel bildirim maddeleri gerçek cihazda kontrol edilir.

- [x] T01 – E-posta/parola kaydı ve giriş Firebase SDK ile
- [ ] T02 – Şifre sıfırlama e-postasının alınması
- [ ] T03 – Expo Go yeniden açıldığında oturum kalıcılığı
- [x] T04 – Aynı UID ile Firestore profil kaydı
- [x] T05 – Föydeki üç manuel aktivitenin Firestore kaydı ve toplamları
- [ ] T06 – Kronometre başlatma ve bitirme
- [ ] T07 – Duraklatma ve devam etme
- [ ] T08 – GPS erişim izni
- [ ] T09 – GPS mesafe hesabı
- [ ] T10 – Rota ve segment gösterimi
- [ ] T11 – Pedometer veya manuel alternatif
- [ ] T12 – Accelerometer grafiği
- [ ] T13 – Gyroscope grafiği
- [ ] T14 – Sensör kaynaklarının kapatılması
- [x] T15 – Aktivite güncellemesinin Firestore'a yazılması
- [x] T16 – Deneme aktivitesinin Firestore'dan silinmesi
- [ ] T17 – Gerçek zamanlı Dashboard
- [ ] T18 – Profil ekranından günlük hedef güncelleme
- [ ] T19 – Haftalık ve aylık istatistik ekranları
- [x] T20 – Örnek kayıtlarla İlk Adım, Kaşif ve Hedef Avcısı rozet koşulları
- [x] T21 – Aynı rozetin ikinci kez oluşturulmaması
- [ ] T22 – Test bildirimi
- [ ] T23 – Günlük hatırlatma
- [ ] T24 – Hatırlatma iptal işlemi
- [ ] T25 – Günlük hedef bildirimi
- [ ] T26 – Rozet bildirimi
- [x] T27 – A/B ve oturumsuz erişim testleri ile Firestore Rules Playground
- [x] T28 – Firebase SDK ile oturum kapatma

## Firebase ekran görüntüleri

- [Authentication kullanıcıları](ekran-goruntuleri/firebase-kullanicilar.jpg)
- [Firestore aktivite kayıtları](ekran-goruntuleri/firestore-aktiviteler.jpg)
- [Firestore rozet kayıtları](ekran-goruntuleri/firestore-rozetler.jpg)

## GitHub Pages

`FITTRACK_PAGES=1 npx expo export --platform web` komutu GitHub Pages için web paketini derler. Web sürümünde GPS verisi varsa rota çizimi gösterilir. Yerel bildirimleri ve telefon sensörlerini Expo Go’da deneyin.
