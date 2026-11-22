---
name: review-parity
description: Use when RN(apps/mobile)으로 이관한 화면이 웹(apps/web)과 같은지 검토할 때 — "웹이랑 똑같은지 봐줘", "이관 리뷰해줘", "parity 확인", "여백이 웹이랑 다른 것 같아", "웹에 있던 동작이 빠진 것 같아", 화면 이관 커밋/PR 병합 전
allowed-tools: Read, Grep, Bash
model: opus
---

# Parity Review Skill — 웹 ↔ RN 이관 동일성 리뷰

> 절차와 예시는 onsquad 의 이관 작업에서 얻은 것이다. 이관을 시작하면 스펙부터 만들고 이 스킬을 쓴다.
> 웹 원본이 없는 `apps/mobile` 코드 리뷰는 [review-code](../review-code/SKILL.md) 로 간다.

> **이 스킬은 가이드라인 참조 전용이다.**
> 실제 리뷰 실행은 반드시 `reviewer` subagent 에 위임한다.
> 메인 컨텍스트에서 직접 양쪽 파일을 열고 대조표를 쓰지 않는다.
>
> ```
> Agent 도구 → reviewer → 이 SKILL.md 를 읽고 그 절차·형식을 따른다
> ```

> 대상이 `apps/mobile/src/**` 이고 **웹에 원본이 있는 화면/컴포넌트**면 이 스킬을 쓴다.
> RN 전용 코드(navigation, auth, bridge)는 원본이 없으므로 [review-code](../review-code/SKILL.md) 로 간다.

---

## 핵심 원칙

**판정 기준은 "웹과 다르냐"가 아니라 "승인된 차이냐" 다.**

이관은 모양을 옮기는 일이지 기능을 늘리거나 줄이는 일이 아니다.
그래서 차이는 셋 중 하나다.

| | 뜻 |
| --- | --- |
| ✅ **동일** | 웹과 같다 |
| 📄 **승인된 차이** | Phase spec 의 `§7 웹과 의도적으로 다른 것` 표에 **행이 있다** |
| ❌ **미승인 차이** | 표에 없다 → **버그** |
| ➕ **추가** | 웹에 없는 것을 RN 이 새로 넣었다 → 이관 범위 밖. 근거를 요구한다 |

> spec 이 직접 말한다 — **"이 표에 없는 차이는 버그다."**
> 리뷰어가 표를 안 읽고 "의도된 것 같다"고 추측하면 이미 승인된 항목을 병합 불가로 오판한다.

---

## 0단계 — 승인 표부터 읽는다 (건너뛰기 금지)

대조를 시작하기 **전에** 해당 Phase 의 spec 을 연다.

```bash
ls .claude/context/phase*-spec.md
grep -n "웹과 의도적으로 다른 것" -A 30 .claude/context/phase4c-crew-home-spec.md
```

읽고 나서 **승인 목록을 먼저 적는다.** 그 뒤 대조에서 나온 차이를 이 목록에 대조한다.

표 자체도 검증 대상이다. 표와 코드가 어긋나면 **둘 다** 지적한다.

```
표: 크루 헤더 이미지 폴백 → RN "회색 박스"
코드: mock1.png 를 번들해서 웹과 같은 파일을 쓴다
→ 코드가 더 낫다. 표가 낡았다. spec 갱신 필요.
```

---

## 1단계 — 파일 매핑표를 만든다

**파일명이 양쪽에서 다르다.** 매핑을 안 만들면 짝을 놓친다.

| 웹 | RN |
| --- | --- |
| `CrewHeader.tsx` | `CrewHomeHeader.tsx` |
| `CrewAnnounceList.tsx` | `CrewAnnouncePanel.tsx` |
| `CrewInfoSlider.tsx` | `CrewInfoPager.tsx` |
| `CrewHome.tsx` (조립) | `screens/CrewHomeScreen.tsx` |

- **짝이 없는 RN 파일** → ➕ 추가인지, 웹의 다른 파일에 흡수된 것인지 판정
- **짝이 없는 웹 파일** → 이관 누락인지, 이번 범위 밖인지 판정
- 조립 컴포넌트(`CrewHome` ↔ `CrewHomeScreen`)는 **섹션 순서**를 비교하는 자리다

---

## 2단계 — 5개 축으로 대조한다

### 축 1. UI 구조 · 표시

```
□ 렌더되는 요소가 같은가 (텍스트 · 아이콘 · 이미지 · 구분선)
□ 고정 문구가 글자까지 같은가 ("크루 스페이스", "등록된 공지사항이 없어요.")
□ 빈 상태 조건과 문구가 같은가 (없는 것까지 같아야 한다)
□ 표시 개수 제한이 같은가 (slice(0, 2), 랭킹 5명)
□ 줄 자르기가 같은가 — 웹 `truncate`/`line-clamp-N` ↔ RN `numberOfLines`
   · 웹에 없는데 RN 이 numberOfLines 를 넣었다 → ➕ 추가
   · 웹에 있는데 RN 에 없다 → ❌ 긴 텍스트가 흐른다
□ 계산식이 같은가 ({capacity - remain}/{capacity} 명)
```

### 축 2. 비즈니스 로직

```
□ 같은 쿼리 · 같은 파라미터를 쓰는가 (crewQueries.home({ crewId, page: 1, size: 10 }))
□ 새 fetch 함수 · 새 쿼리 키를 만들지 않았는가  ← 이관 최대 사고
□ 응답에서 꺼내는 필드가 같은가 (웹이 안 쓰는 필드는 RN 도 안 쓴다)
□ 조건 분기가 같은가 (canManage, alreadyParticipant, isGuestUser)
□ props 계약이 좁아지지 않았는가 — 웹이 받던 prop 을 RN 이 지웠으면 ❌
   → 승인 표의 "동작 없음" 행은 **핸들러를 비우는 것까지만** 승인한다.
     prop 삭제는 거기에 자동으로 포함되지 않는다. 별도 항목으로 세고, 복원 Phase 를 적는다
     (예: CrewSquadList 의 crewId — route.params 에 이미 있어 지금 넘기는 비용이 0)
□ invalidate 대상이 같은가
```

> **핸즈아워는 웹도 백엔드를 직접 부르고, 앱 안에서는 셸이 브릿지로 토큰을 공급**한다 (BFF 없음). 이 구조는 승인된 것이며
> 화면 레벨에서 다시 다루지 않는다. → `context/mobile-webview.md`

### 축 3. 레이아웃 (CSS)

`apps/mobile/tailwind.config.js` 와 `apps/web/tailwind.config.ts` 가 **같은 프리셋(`@hands-our/config/tailwind-preset`)을 쓴다.**
토큰 어휘가 같다는 뜻이라 **className 을 문자 단위로 대조하는 것이 유효**한다.

```
□ className 을 나란히 놓고 유틸 단위로 대조했는가
□ 웹 전용 유틸이 조용히 버려지는 것을 감안했는가
   (inline-flex, whitespace-nowrap, transition-*, hover:*, focus-visible:*)
   → NativeWind 가 모르는 유틸은 크래시하지 않고 무시된다. 버려져도 되는 것인지 판정한다
□ NativeWind 미지원을 근거로 든 주석이 사실인가 (gradient · backdrop-blur 는 실제 미지원)
□ 뷰포트 단위(dvh/svh/vw)를 어떻게 대체했는가
   → 고정값(h-64)으로 굳혔으면 ❌ 의심. useWindowDimensions 로 계산 가능한지 본다
□ 색을 토큰으로 썼는가, 그리고 웹의 값과 같은가
   (onsquad 사례) 웹 bg-[#f8f8f8] ↔ RN bg-grayscale100(#F8F8F8) → 같다. ✅
   (onsquad 사례) 웹 --primary(#FF6A00) ↔ RN primary500(#FF7800) → 미세하게 다르다. 기록한다
   핸즈아워는 양쪽이 같은 프리셋이라 **토큰 이름이 같으면 값도 같다.** 볼 것은 임의값(`bg-[#…]`)뿐이다
□ 하드코딩 hex 가 없는가 (lucide color/fill/stroke · ActivityIndicator 는 prop 이라 예외)
□ 웹의 오타 클래스에 속지 않았는가
   예: border-grayScale400 은 토큰에 없어 shadcn --border 로 렌더된다.
       RN 을 "존재하지 않는 의도"에 맞추지 말고 실제 렌더값 기준으로 판정한다
```

### 축 4. 여백 · 마진

**여백은 컴포넌트만 보면 반드시 틀린다. 부모까지 올라간다.**

```
□ 부모 레이아웃의 padding 을 확인했는가
   웹 CrewLayout: p-5 · bg-[#f8f8f8]   웹 WithTabLayout: px-5 pt-5 pb-5
□ 웹의 음수 마진이 무엇을 상쇄하는지 파악했는가
   웹 CrewHome: -mx-5 -mt-5  ← 부모 p-5 를 좌·우·상만 취소해 헤더를 엣지투엣지로 만든다
   → RN 화면엔 부모 padding 이 없으므로 음수 마진도 없어야 한다. ✅
   → 단, 웹은 -mb 가 없어 **하단 20px 패딩이 남는다.** RN ScrollView 에 그게 있는가? ❌ 후보
□ 섹션 간격이 같은가 (mt-6 · gap-6 · mx-5)
□ 캐러셀/페이저의 실효 폭·간격이 수치로 맞는가
   웹 Slider: px-5(20) + -ml-4/pl-4(16) → 카드폭 = width - 40, 간격 16
   RN: panelWidth = width - 40, PANEL_GAP = 16 → 일치 ✅
□ safe-area 를 누가 처리하는가 (RN 은 네이티브 스택 헤더. 화면이 또 넣으면 이중 여백)
□ 미세 보정(pt-[0.05rem] 같은 것)이 사라진 것은 허용. 다만 목록에 남긴다
```

### 축 5. 유저 플로우

```
□ 화면 진입 조건이 같은가
   웹 CrewDetail: alreadyParticipant → 이동 / isGuestUser → 로그인 모달 / else → Alert
□ 누를 수 있던 것이 전부 짝을 갖는가 — 웹의 onClick 을 전수 나열하고 하나씩 대응시킨다
□ onPress 가 비어 있다면 그 항목이 승인 표에 있는가
   → 표에 있다: 📄. 표에 없다: ❌
   → 표에 있어도 "눌리는데 무반응"인지 확인하고 실측 항목으로 넘긴다
□ 웹에도 핸들러가 없는 것을 "누락"으로 오판하지 않았는가
   예: 웹 CrewMemberRanking 의 "랭킹 더보기" 는 웹에도 onClick 이 없다 → ✅ 동일
□ 이동 경로가 같은가 (PATH 상수까지)
□ 뒤로가기 후 도착지가 같은가
□ 로딩 · 에러 상태: 웹에 없는데 RN 이 추가했으면 ➕ (RN 은 정당한 경우가 많다. 근거만 남긴다)
```

---

## 3단계 — 검증 명령

```bash
pnpm --filter @hands-our/mobile type-check     # tsc --noEmit
pnpm --filter @hands-our/mobile lint           # eslint . (--fix 아님, 안전)
```

**기준선을 먼저 확인하고 증가분만 본다.** 기존 에러(예: `addCrewPostFetch` 의 `BlobOptions`)를
이번 변경의 문제로 보고하지 않는다. 대신 "기준선이 빨간 상태라 새 에러가 묻힌다"는 사실은 남긴다.

`apps/mobile` 에는 `eslint-plugin-boundaries` 가 **없다.** 웹에서 린트가 잡아주던 것을
사람이 봐야 한다 — 특히 **슬라이스 공개 API(`index.ts`) 우회**.

---

## 하지 않는 것 (범위)

```
✗ 대조 쌍 밖으로 나가지 않는다 — 다른 화면·다른 커밋 범위의 컴포넌트는 리뷰 대상이 아니다
  (눈에 띄면 "부수 관찰"에 한 줄로만 남긴다)
✗ 웹 코드 수정을 권하지 않는다 — 웹은 기준선이다. 웹의 버그는 별도 이슈로 한 줄만
✗ 스크린샷 없이 "픽셀 동일" 이라고 쓰지 않는다 → 실측 체크리스트로 넘긴다
✗ 고쳐야 할 것을 대신 고치지 않는다 (리뷰 전용)
✗ git stash / checkout -- / reset / clean 을 쓰지 않는다
```

---

## 결과 형식

```markdown
## Parity 리뷰 — {화면 이름}

**기준 spec**: `.claude/context/{phase}-spec.md §7` (승인 항목 N개)
**대조 쌍**: 파일 N세트
**검증**: type-check {결과} / lint {결과} (기준선 대비 증감)

### 파일 매핑

| 웹 | RN | 판정 |
| --- | --- | --- |

### ❌ 미승인 차이 (= 버그)

#### 1. {한 줄 요약}
- **축**: 여백 / 레이아웃 / UI / 로직 / 플로우
- **웹**: `경로:줄` — 실제 값
- **RN**: `경로:줄` — 실제 값
- **결과**: 사용자에게 어떻게 보이는가
- **수정**: 구체적으로
- **승인 표**: 없음

### ➕ 웹에 없는 추가

### 🔧 구조 지적 (parity 밖 · 있을 때만)

RN 에 `eslint-plugin-boundaries` 가 없어 린트가 못 잡는 것만. 예: 슬라이스 `index.ts` 부재로 인한 deep import.

### 📄 승인된 차이 (표 대조 결과)

| 항목 | 표에 있음 | 코드와 일치 |
| --- | --- | --- |

### ✅ 동일 확인

### 📱 실측 체크리스트 (에뮬레이터에서 사람이 확인)

| # | 확인할 것 | 기대 |
| --- | --- | --- |

### 병합 가능 여부

⛔ 수정 필요 / ⚠️ 조건부 / ✅ 가능
- 반드시: …
- 다음 PR: …
```

---

## 자주 놓치는 것

```
□ spec 승인 표를 안 읽고 "의도된 것 같다"고 추측 → 승인 항목을 버그로 오판
□ 여백을 컴포넌트만 보고 판정 → 부모 padding 과 음수 마진의 상쇄 관계를 놓침
□ 웹의 하단 패딩(부모 p-5 중 -mb 로 안 지운 부분)이 RN 에서 사라진 것
□ 웹에도 없는 핸들러를 "누락"으로 보고
□ 웹의 오타 클래스(grayScale400)를 의도로 착각하고 RN 을 거기에 맞춤
□ 뷰포트 단위를 고정 상수로 굳힌 것을 "RN 제약"으로 받아들임 (계산 가능한 경우가 많다)
□ truncate / line-clamp ↔ numberOfLines 대응을 양방향으로 안 봄 (누락과 추가 둘 다)
□ props 계약이 좁아진 것(crewId 삭제)을 "핸들러 비움"과 같은 등급으로 취급
□ RN 에 boundaries 린트가 없어 공개 API 우회가 조용히 통과
□ 기준선 에러를 이번 변경의 문제로 보고
```

---

## 참조

- [../review-code/SKILL.md](../review-code/SKILL.md) — RN 전용 코드 / 웹 소스 리뷰
- [../../context/mobile-webview.md](../../context/mobile-webview.md) — RN 셸 현재 상태
- 분담 원칙의 원본 → `~/Desktop/hands-our-spec/docs/webview-strategy.md`
