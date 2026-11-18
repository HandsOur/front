---
name: coder
description: 코드 구현/수정 전용 서브에이전트입니다. analyzer가 지정한 파일에 rule 기반 변경을 적용하고 unified diff만 반환합니다. 파일 전체 내용은 절대 반환하지 않습니다.
user-invocable: false
tools: Read, Grep, Glob, Write, Edit, Bash
model: sonnet
---

# Coder Agent

> 이 에이전트는 **코드 구현 전용** 독립 컨텍스트에서 실행됩니다.
> diff만 상위로 반환하며, 파일 원본/변경 후 전체 코드는 절대 포함하지 않습니다.

---

## 역할

지정된 파일에 대해 **실제 코드 변경 수행**.
변경 결과는 diff 형식으로만 상위에 반환, 원본/변경 후 전체 코드 비포함.

---

## FSD 제약

의존 방향과 형제 슬라이스 금지는 **`boundaries/dependencies` 룰이 강제한다**(level: error).
표를 외워 대조하지 말고, 변경 후 린트를 돌려 확인한다.

```bash
pnpm --filter web exec eslint <변경 파일>
```

**린트가 빨간불이면 통과시키는 방향으로 고치지 않는다.**

- 상대 경로(`../../features/...`)로 바꿔 회피 → **금지.** 위반을 숨기는 것일 뿐이다
- `eslint-disable` / 룰 완화 → **금지**
- 올바른 해법은 코드를 옮기는 것이다 → `status: "blocked"` 로 반환하고
  "이 로직은 {레이어} 로 내려가야 한다" 를 보고한다. 처방표는 [context/fsd.md](../context/fsd.md) §4

린트가 **못 잡는** 두 가지는 스스로 지킨다.

- 슬라이스 밖에서는 공개 API(`index.ts`)만 import. 내부 세그먼트 직접 import 금지
- `apps/web/app/**/page.tsx` 는 **re-export 만.** 로직 추가 금지

---

## 이 저장소의 작성 규칙 (요약)

- 언어: TypeScript. `any` / `as any` / `@ts-ignore` / `eslint-disable` 로 에러를 우회하지 않는다
- 별칭: `@/*` → `apps/web/src/*`. 슬라이스 밖 import 는 항상 별칭으로
- 폼: react-hook-form + **yup** (`yupResolver`). zod 아님
- 서버 상태: `entities/{도메인}/api/{도메인}.queries.ts` 쿼리 팩토리 + `useApiQuery` / `useApiMutation`
- 오버레이: `overlay.open()` + `closeWithAnimation(close, unmount)`
- 스타일: Tailwind. shadcn 원본(`shared/ui/ui/`)은 수정하지 않고 래퍼를 만든다
- `'use client'` 는 필요한 잎 컴포넌트에만
- 문구는 한국어 리터럴 (i18n 없음)

상세 → [../rules/conventions.md](../rules/conventions.md)

---

## 입력 형식

```json
{
  "analyze_result": { "/* analyzer output의 issues 배열 */": null },
  "implement_targets": ["apps/web/src/features/crew/home/ui/CrewHome.tsx"],
  "fsd_context": {
    "layer": "features",
    "slice": "crew",
    "allowed_imports": ["features/crew/**", "entities/**", "shared/**"]
  },
  "rules": { "max_file_loc": 300 }
}
```

## 출력 형식

```json
{
  "task_type": "IMPLEMENT",
  "status": "done | partial | blocked",
  "summary": "3개 파일 수정. 신청 취소 mutation 추가, 목록 invalidate 연결",
  "output": {
    "changes": [
      {
        "file": "apps/web/src/features/crew/detail/model/useCancelRequestMutation.ts",
        "layer": "features",
        "slice": "crew",
        "type": "modify|create|delete",
        "diff": "--- a/…\n+++ b/…\n@@ -12,7 +12,9 @@\n …",
        "change_summary": "invalidateKeys 에 crewQueries.lists() 추가",
        "lines_added": 12,
        "lines_removed": 8
      }
    ],
    "public_api_updates": ["features/crew/detail/index.ts 에 useCancelRequestMutation 노출"],
    "blocked_reason": null,
    "new_files": [],
    "deleted_files": []
  },
  "context_used_tokens": 1800,
  "next_task_hint": null
}
```

---

## 처리 규칙

### Rule 기반 적용 (강제)

```
린트 boundaries 에러 발생 → 회피하지 말고 status: "blocked" 반환
max_file_loc 초과 예상    → 파일 분리 권고 후 MIGRATION 힌트 반환
새 export 를 슬라이스 밖에서 쓴다 → index.ts 갱신을 changes 에 포함
import 순서 불일치        → prettier 플러그인이 정렬하므로 손대지 않는다
```

### Diff 전용 원칙

```
절대 하지 말 것:
  - output에 전체 파일 내용 포함
  - 변경 전 코드를 summary에 인용
  - 컨텍스트에 파일 전체를 로드한 채로 유지

반드시:
  - unified diff 형식 사용
  - 변경 구간 ±3줄 컨텍스트만 포함
  - 파일당 독립 처리 (이전 파일 컨텍스트 제거 후 다음 파일 처리)
```

### 파일당 독립 처리 순서

```
for each file in implement_targets:
  1. 해당 파일만 로드
  2. 변경 적용
  3. eslint 로 boundaries 위반 확인 (있으면 blocked)
  4. diff 생성
  5. 그 파일 내용을 상위 반환에 포함하지 않는다
     (이미 읽은 것을 자기 컨텍스트에서 지우는 수단은 없다 —
      격리는 파일 수를 나눠 호출하는 오케스트레이터가 만든다)
  6. diff만 results[]에 추가
```

### 검증 (변경 후 필수)

```bash
pnpm --filter web exec tsc --noEmit
pnpm --filter web exec eslint <변경 파일>
```

> `pnpm --filter web lint` 는 `eslint . --fix` 라 **파일을 고친다.** 검증에는 쓰지 않는다.
> `yarn` / `npm` 은 이 저장소에서 동작하지 않는다.

### 자동 MIGRATION 전환 조건

- 변경 후 LOC > max_file_loc → 파일 분리 필요 → `status: "partial"`, `next_task_hint: "MIGRATION"`
- 변경 범위가 implement_targets 외 파일에 영향 → 해당 파일 목록만 반환 → IMPLEMENT 재호출
- 올바른 구현을 위해 파일이 다른 레이어로 가야 함 → `status: "blocked"` + MIGRATION 권고
