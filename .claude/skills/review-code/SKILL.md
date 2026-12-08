---
name: review-code
description: 코드 리뷰 skill이다. "이 코드 리뷰해줘", "PR 검토해줘", "뭐가 문제야?" 라고 하면 이 skill이 활성화된다.
allowed-tools: Read, Grep, Bash(git diff:*), Bash(git status:*), Agent
model: opus
---

# Code Review Skill — 코드 리뷰 가이드

> **이 스킬은 가이드라인 참조 전용이다.**
> 실제 리뷰 실행은 반드시 `reviewer` subagent에 위임한다.
> 메인 컨텍스트에서 직접 git diff를 읽고 리뷰 결과를 작성하지 않는다.
>
> ```
> Agent 도구 → reviewer (agents/reviewer.md) → 별도 컨텍스트에서 실행
> ```
>
> "꼼꼼한 시니어 개발자"처럼 작동한다. 칭찬할 건 칭찬하고, 문제는 심각도 기준으로 명확하게 알려준다.

> 대상이 `__tests__/**` 이면 이 skill 이 아니라 [review-test](../review-test/SKILL.md) 를 쓴다. 판정 기준이 다르다.

---

## 리뷰 진행 순서

1. **변경 범위 파악** — 어떤 파일이 바뀌었는지
2. **FSD 경계 확인** — 방향/형제 슬라이스는 린트가 잡으므로 `eslint src` 결과로 대신하고,
   리뷰는 **린트가 못 보는 것**(공개 API 우회, 레이어 배치 적절성, 라우트 로직 혼입, 린트 우회 흔적)에 집중
3. **비즈니스 로직 검토** — 의도대로 동작하는지
4. **보안 확인** — 인증/인가, 토큰 노출, 입력 검증
5. **TanStack Start / React 확인** — SPA 에서 서버 전용 가정 여부, 불필요한 재연산
6. **코드 품질 평가** — 가독성, 중복, 네이밍, 타입 우회
7. **테스트 커버리지** — 주요 경로 테스트 여부

---

## 심각도 분류

### CRITICAL (즉시 수정 필요)

린트 우회, 순환 참조, 토큰/시크릿 노출, 데이터 손실 가능성

```
❌ CRITICAL: FSD 린트를 상대 경로로 우회
   위치: src/entities/crew/ui/CrewCard.tsx:3
   현재: import { useCrewRequest } from '../../../features/crew/detail/model/useCrewRequestMutation'
   문제: boundaries 룰을 피하려고 별칭 대신 상대 경로를 썼습니다. 역방향 의존은 그대로 남아 있습니다.
   수정: 필요한 로직을 entities/crew/lib 로 내리거나, features 가 entities 를 부르도록 뒤집기
```

```
❌ CRITICAL: 화면 코드가 토큰을 직접 다룸
   위치: src/features/favorite/toggle/model/useToggleFavorite.ts:18
   문제: 브릿지에서 받은 accessToken 을 컴포넌트가 들고 fetch 헤더에 직접 붙입니다.
   수정: 토큰은 shared/api/accessTokenProvider 만 거칩니다. 화면은 apiFetch 를 부르기만 합니다.
```

### HIGH (이번 PR 병합 전 수정)

잘못된 레이어 배치, 공개 API 우회, 라우트에 로직 혼입, 비즈니스 로직 오류

```
⚠️ HIGH: mutation 성공 후 목록 캐시를 무효화하지 않음
   위치: src/features/crew/manage/participants/model/useAcceptCrewRequestMutation.ts:12
   문제: 수락 후 신청자 목록과 멤버 목록이 그대로 남아 화면이 낡은 상태를 보여줍니다.
   수정: onSuccess 의 invalidate 대상에 crewQueries.lists() 와 멤버 목록 키를 추가
```

```
⚠️ HIGH: 슬라이스 내부 파일을 직접 import (공개 API 우회)
   위치: src/pages/crews/home/ui/CrewHomePage.tsx:5
   현재: import { CrewHome } from '@/features/crew/home/ui/CrewHome'
   수정: '@/features/crew/home' 으로 바꾸고 index.ts 에 export 추가
```

### MEDIUM (다음 PR에서 수정 가능)

코드 중복, 불필요한 복잡성, 과도한 props, 개선 가능한 패턴

```
💛 MEDIUM: 동일한 날짜 포맷 로직이 3곳에 중복
   위치: entities/notification/lib, features/crew/announce, pages/activity
   제안: entities/{도메인}/lib 또는 shared/lib 로 하강 (도메인 용어 사용 여부로 판정)
```

### LOW (제안 사항)

네이밍, 주석, 스타일 개선

```
💬 LOW: 파일명이 API 함수 네이밍 규칙과 다름
   위치: src/entities/squad/api/getSquadDetail.ts
   제안: squadDetailGetFetch.ts ({대상}{Action}{METHOD}Fetch)
```

---

## 자주 놓치는 체크포인트

```
□ SPA 에서 서버 전용을 가정하지 않았는가 (선택적 SSR 은 이유가 있을 때만)
□ invalidate 범위가 너무 넓지 않은가 (root() 통째로 무효화)
□ 토큰 만료(401) 처리를 개별 훅에서 중복 구현하지 않았는가 (`shared/api/common.ts` 가 한다)
□ 새 export 를 슬라이스 index.ts 에 반영했는가
□ any / as any / @ts-ignore / eslint-disable 로 넘긴 곳이 없는가
□ 색상/여백을 Tailwind 토큰으로 썼는가 (hex 하드코딩)
□ 폼 검증이 zod 스키마 한 곳에 모여 있는가 (컴포넌트에 흩어진 조건문)
□ API 응답 타입이 실제 스펙과 맞는가 (응답 봉투 없음 — `ResponseModel` 같은 래퍼를 씌우지 않았는가)
□ 실패 분기를 `ApiError.status` 로 하는가 (메시지 문자열로 분기하지 않는다)
□ 새 브릿지 메서드를 `can()` 뒤에 숨겼는가, `contract.ts` 를 삭제·변경하지 않았는가
```

---

## 리뷰 결과 형식

```markdown
## 코드 리뷰 결과

### 👍 잘된 점

- [구체적으로 칭찬할 부분]

### 🔴 CRITICAL (0건)

### 🟠 HIGH (0건)

### 🟡 MEDIUM (0건)

### 🔵 LOW (0건)

### 📊 총평

- 전반적인 평가
- 병합 가능 여부: ✅ 가능 / ⛔ 수정 필요
```

---

## 추가 리소스

- FSD 레이어 규칙 → [context/fsd.md](../../context/fsd.md)
- 데이터 흐름/인증 → [context/architecture.md](../../context/architecture.md)
- 코딩 컨벤션 → [conventions](../conventions/SKILL.md)
- 비즈니스 로직 패턴 → [business-logic](../business-logic/SKILL.md)
- 테스트 코드 리뷰 → [review-test](../review-test/SKILL.md)
