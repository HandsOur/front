# RN 앱 — 현재 상태

> **이 파일은 자동 로드되지 않는다.**
> 방향과 미정 항목의 원본은 `~/Desktop/hands-our-spec/docs/open-questions.md` (C-9 ~ C-12)다.
> 여기는 `apps/mobile` 에 **지금 무엇이 있는지**만 적는다.
> 마지막 업데이트: 2026-11-21

---

## 1. 무엇을 하는 앱인가

**화면은 RN 네이티브가 기본이다.** 웹뷰는 변경이 잦을 페이지에만 쓴다 (판별표는 C-9 에서 정한다).

```
App.tsx
└── navigation/TabNavigator.tsx        하단 탭 3개
    ├── screens/dictionary/DictionaryScreen.tsx
    ├── screens/favorites/FavoritesScreen.tsx
    └── screens/learn/LearnScreen.tsx

screens/WebViewScreen.tsx              웹 페이지 하나를 여는 화면 (내비게이션에 연결돼 있지 않다)
└── screens/OfflineScreen.tsx          로드 실패 시
```

| 파일 | 내용 |
| --- | --- |
| `src/navigation/tabs.ts` | 탭 정의 `TABS` — 이름 · 라벨 · 아이콘 · 화면. 배열 순서가 탭 바 순서다 |
| `src/navigation/TabNavigator.tsx` | `@react-navigation/bottom-tabs`. 색은 프리셋의 `semantic` 에서 읽는다 |
| `src/screens/{탭}/` | 탭 화면. 지금은 자리표시자다 |
| `src/screens/WebViewScreen.tsx` | `path` 하나를 받아 `WEB_BASE_URL` 뒤에 붙여 연다. 브릿지 메시지 처리 · 초기 상태 주입 · Android 뒤로 가기 |
| `src/screens/OfflineScreen.tsx` | 웹뷰 로드 실패 화면 |
| `src/shared/config/env.ts` | `WEB_BASE_URL` · `WEB_ORIGIN_WHITELIST` · `APP_VERSION` |

아이콘은 `lucide-react-native` (+ `react-native-svg`)다. `react-native-svg` 는 네이티브 모듈이라 추가 · 갱신하면 앱을 다시 빌드한다.

**FSD 가 아니다.** `apps/mobile/src` 는 평평한 구조이고 `eslint-plugin-boundaries` 도 걸려 있지 않다.
폴더 구성 규칙은 첫 실제 화면을 만들기 전에 정한다.

## 2. 웹과 맞물리는 지점

| 앱 쪽 | 웹 쪽 | 어긋나면 |
| --- | --- | --- |
| `WebViewScreen` 에 넘기는 `path` | `apps/web/app/` 의 라우트 | 웹뷰가 404 를 연다 |
| `@hands-our/bridge/native` 의 `SUPPORTED_METHODS` | 웹의 `can()` | 구버전 앱에서 타임아웃 |
| `tailwind.config.js` 의 preset | `apps/web/tailwind.config.ts` 의 preset | 색·간격이 갈린다 (둘 다 `@hands-our/config/tailwind-preset`) |

- `apps/mobile/tailwind.config.js` 의 `presets` 맨 앞에 `nativewind/preset` 이 있어야 Metro 가 뜬다.
- Android Gradle 설정은 루트 `node_modules` 를 본다 (`android/settings.gradle`, `android/app/build.gradle`). pnpm 이 패키지를 루트로 끌어올리기 때문이다.
- 개발 중 웹 주소는 `http://localhost:3000` 이다 (`pnpm --filter web dev`).
- 운영 도메인(`app.handsour.kr`)은 **임시값**이다 (스펙 C-5 미정).

## 3. 명령

```bash
pnpm --filter @hands-our/mobile dev          # Metro
pnpm --filter @hands-our/mobile android      # react-native run-android
pnpm --filter @hands-our/mobile ios          # react-native run-ios
pnpm --filter @hands-our/mobile type-check   # tsc --noEmit
pnpm --filter @hands-our/mobile lint         # eslint . (--fix 아님)
pnpm --filter @hands-our/mobile test         # jest
```

테스트 러너가 웹과 다르다 — 웹은 vitest, 앱은 **jest** (`@react-native/jest-preset`, `react-test-renderer`).

- 화면을 실제로 그리려면 `SafeAreaProvider` 에 `initialMetrics` 를 준다. 안 주면 측정 전이라 자식을 그리지 않는다.
- NativeWind 가 `Pressable` 등을 감싸므로 컴포넌트 타입이 아니라 `onPress` 와 문구로 찾는다
  (`__tests__/WebViewScreen.test.tsx` 의 `pressByLabel`).
- 내비게이터를 렌더한 테스트는 `afterEach` 에서 언마운트한다.

기기 기동 → [../skills/run-emulator/SKILL.md](../skills/run-emulator/SKILL.md)
