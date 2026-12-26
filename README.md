# Popeye Marble — Harbor Roll (JawkGames)

An original 3D rolling-cargo arcade adventure. Guide Popeye on his rolling gyrosphere, steer with inertia and brake around the elevated harbor route, recover cargo seals and reach the exit before time runs out.

## Complete game
- 30 playable courses, six harbor environments, progressively narrower paths, moving bumpers, six guardian courses, ice/slip and storm wind physics, checkpoints, actual falls, time limits and campaign completion.
- Real-touch joystick, keyboard WASD / arrows, brake and temporary spinach power. Spinach avoids bumper damage but does not prevent a fall.
- Coin collection, scores and stars, local saves, wardrobe, tutorial, English/Turkish menus, adjustable sound and optional reward continue / double cargo.
- Android and iOS Capacitor projects with independent AdMob app IDs and interstitial, rewarded and rewarded-interstitial units. Consent and ad-frequency controls; web reward UI is a local simulation, never a production ad.
- Shared user-owned sailor rig/head and outfit assets, new environments, game logic and procedural sound. Original level layouts and artwork; no copied commercial game maps, sprites or music.
- Icon: generated original 3D illustration. Feature banner: composed from that generated illustration with original lettering and layout. Real gameplay captures separately.

## Run and verify
```sh
npm ci
npm run build
npm test
PLAYWRIGHT_BROWSERS_PATH=$PWD/.pw npx playwright-core install chromium
npm run check
node tools/standalone.mjs
```
Serve web/index.html over static HTTP, or open the standalone HTML file offline. For native development run `npx cap sync`. Use test ad units or test-device settings only during development. No signed app, APK/AAB or store review is performed automatically. Native phone FPS and production ad rendering need physical-device verification. Verify territory rights and store declarations ahead of publication.

## Jawk Games — UI / ses ve AAB öncesi kontrol
- Mevcut kapak yükleme ilerledikçe soldan sağa renklenir. Web: sağ üst tam ekran / O; destekleyen tarayıcıda portre kilidi. Native: sistem çubukları gizlenir, iOS ana ekran çizgisi otomatik gizlenir.
- Ses ayarı: müzik + efekt → yalnız efekt → sessiz → ilk durum. Seçim kayıtlıdır. Arka plana geçince, odak kaybolunca veya tam ekran reklamdayken ses üretilmez.
- Diller (v1.0.4): oyun içi arayüz, ipuçları ve dünya adları 16 dilde: en, tr, es, fr, de, pt, ru, id, vi, ja, zh, ko, hi, ar, bn, ur. Metinler tek yerde: `src/i18n.js` (`L` sözlükleri, `LANGS` listesi; yeni dil = yeni blok + LANGS satırı, eksik anahtar İngilizceden gelir). İlk açılışta cihaz dili seçilir, Ayarlar > Dil açılır listesinden değişir. ar/ur sağdan sola. Popeye adı değişmez. Kıyafet adları (Harbor Sailor vb.) henüz yalnız İngilizce.
- Sesler mevcut projedeki özgün prosedürel efekt ve müzik kodudur (`src/audio.js`); yeni ses/görsel varlığı eklenmedi. Mağaza yayını veya AAB işlemi yapılmadı.

## v1.1.0 — Popeye Road tasarımı (2026-12-26)
- **Görünüm:** Popeye Road'un dili: Lilita One (`web/assets/font`, OFL), parlak mavi/yeşil/altın/kırmızı düğmeler, lacivert çizgili krem paneller, üstte ses + altın çubuğu, altta oyna dock'u. Ayarlar paneli kalktı: ses üst çubukta (3 dokunuş), dil yuvarlak düğmede (dil, nasıl oynanır, gizlilik). Ana ekran ve gardırop canlı 3D Popeye'yi gösterir.
- **Çevre:** iki renkli boyalı tahta iskeleler, turkuaz deniz, flamalar, şamandıralar, palmiye, çizgili deniz feneri kapısı (`src/view/marble.js`, renkler `WORLDS` içinde).
- **Engeller:** plaj topu desenli, yarıçap 0.44 (+zorlukla 0.05), muhafız 0.72. Top kendi merkezinde, hareket yönünde yuvarlanır. Çarpışma: iki küre gerçekten değince (`h.r + BALL_R - 0.04`).
- **Sonsuz bölüm:** `level(i)` her `i` için tohumlu rota üretir. Zorluk `tier(i)=1-e^(-i/65)`: yol daralır (4.6 → 3.05), kol sayısı her 5 bölümde +1 (en çok 11), engel sıklığı ve hızı artar, süre kısalır. Her 5. bölüm muhafız. Temalar 5 bölümde bir değişir, 30 bölümde döner. `tools/campaign.test.mjs` botu 1-60 ve 90, 121, 200, 301, 500. bölümleri geçer.
- **Gardırop (`SUITS/DYES/SHELLS/TRAILS`, config.js):** 10 kostüm (Road'un 6 takımı + Marble Dock Keeper, Engineer + Spinach, Admiral), 8 gömlek rengi, 8 top rengi, 5 iz. Her eşya altınla veya `adsFor(cost)` kadar ödüllü reklamla açılır; eksi fiyatlı olanlar yalnız reklamla.
- **Beceriler (`SKILLS`):** ekstra kalp, altın mıknatısı, ıspanak deposu, tutuş, ek süre, kalkan. Her seviye altınla veya 3 ödüllü reklamla. Eski kalp yükseltmesi otomatik "Ekstra kalp" becerisine taşınır.
- **Reklam:** Şans Sandığı (günde 1 ücretsiz + 6 reklamlı açma; altın, eşya/beceri ilerlemesi, nadiren tam eşya), kazanınca ×2 altın (ödüllü geçiş), duraklatmada +1 ıspanak (bölümde 1), kaybedince devam. Geçiş reklamı kuralları değişmedi (`AD_RULES`).
- Yeni yazılar 16 dilde `src/i18n2.js`; kostüm adları yok, kutucuk simgeleri kullanılır.

## v1.1.1 (2026-12-26)
- Yükleme ekranı: tam ekran oyun görüntüsü `web/assets/loading.webp` siyah-beyazdan soldan sağa renklenir, sonra ana sayfa açılır. Görüntü `tools/loading-shot.mjs` ile CI'da çekilir (`.github/workflows/shot.yml`, sonuç `shot` dalında).
- Ana sayfada çerçeveli kapak yok; oyun adı yazıyla (POPEYE / MARBLE).
- Oyunda puan gösterilmez (altın ve mühür yeter). Üstte bölüm + süre, altında "MÜHÜR ◆ x/3".
- Üst banner: 4. bölümden itibaren (3 bölüm geçilince) oyun, duraklatma ve sonuç ekranlarında; menülerde yok. Birimler: Android `ca-app-pub-7983529419004158/7241888002`, iOS `ca-app-pub-7983529419004158/3358483318`. HUD `--banner` yüksekliği kadar aşağı kayar. Tarayıcıda yerine "WEB TEST • BANNER" şeridi görünür.
- Telefonda klavye ipucu gizli.
