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
