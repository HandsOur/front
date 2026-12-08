# 핸즈아워 (hands-our) — 프론트엔드

한국수어(KSL) 영상 단어사전. TanStack Start(SPA) 웹과 그 웹을 감싸는 React Native 앱 셸을 함께 둔 모노레포입니다.

> 기획·디자인 원본은 이 저장소가 아니라 **`hands-our-spec`** 에 있습니다.
> 토큰·화면·브릿지 계약을 바꾸려면 거기부터 보세요.

## 시작하기

```bash
nvm use                  # .nvmrc = 26.13.1
corepack enable          # 또는: npm i -g pnpm@9.6.0
pnpm install

pnpm --filter web dev    # http://localhost:3000
```

`http://localhost:3000/design-system` 에서 토큰과 공용 컴포넌트를 한 화면에서 볼 수 있습니다.

## 구성

| 경로 | 내용 |
| --- | --- |
| `apps/web` | TanStack Start (SPA 모드) + React 19. **웹뷰로 띄울 페이지만** |
| `apps/mobile` | React Native 0.88 앱 셸. 네이티브 탭 바 + 탭별 웹뷰 |
| `packages/config` | 공유 tsconfig + **디자인 토큰 프리셋** (웹·RN 공용) |
| `packages/bridge` | 웹 ↔ 네이티브 계약 (`/web`, `/native`) |

## 검증

```bash
pnpm type-check                      # 세 워크스페이스 전부
pnpm --filter web exec eslint .      # `pnpm lint` 는 --fix 라 검증용이 아니다
pnpm test
pnpm --filter web build
```

## 알아두면 좋은 것

- **같은 화면이 브라우저와 앱 웹뷰 양쪽에서 뜹니다.** 앱 안에서는 네이티브가 탭 바를 그리므로
  웹은 탭 바를 숨깁니다. 판정은 `apps/web/src/shared/lib/embed.ts` 한 곳에만 있습니다.
- **`primary-500 (#FF6B00)` 위에 글자를 올리지 마세요.** 흰 글자와 2.9:1 로 WCAG 실패입니다.
  채움 버튼은 `brand-strong`(primary-700) 입니다.
- **디자인 토큰 값을 앱 쪽에 복사하지 마세요.** 원본은 `packages/config/tailwind-preset.js` 하나입니다.
- 에이전트용 컨텍스트·규칙은 `.claude/` 에 있습니다.
