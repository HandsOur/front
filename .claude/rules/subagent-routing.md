# Subagent 라우팅 규칙

> 대형 작업을 독립 컨텍스트로 분리하여 Context Rot을 방지합니다.
> **적용 범위**: 코드 변경이 수반되는 작업에만 적용. 질문/설명/논의는 메인 컨텍스트 직접 처리.

---

## Orchestrator 책임

1. **코드 작업 여부 판단** — 코드 변경 없으면 중단 → 직접 처리
2. Task 분리 여부 결정 (아래 기준 참조)
3. Routing Matrix 기반 Subagent 선택
4. **위임 전 사전 정보 수집** — Subagent 프롬프트에 탐색 지시 포함 금지
5. **FSD 좌표를 프롬프트에 명시** — 어떤 레이어/슬라이스/세그먼트에서 작업하는지 항상 적는다
6. **모델 승격 판단** — 서브에이전트 모델은 **spawn 시점에 고정된다.** 승격이 필요하면
   **호출할 때** `Agent(subagent_type: "analyzer", model: "opus")` 로 띄운다. 기준:
   `scan_result` 에 `complexity: critical` 이 1개라도 있거나 `high` 가 3개를 넘거나
   `boundary_violations` 가 3건을 넘으면 opus.
   agent 본문에 적힌 "자동 전환" 은 실행되지 않는다 — **여기가 유일한 판단 지점이다.**

| Subagent | Orchestrator가 사전 수집할 정보 |
|---|---|
| `coder` | 수정 대상 파일 내용, 변경 명세, 관련 타입, **대상 슬라이스의 레이어와 허용 import 범위** |
| `test-agent` | 소스 코드, 기존 테스트 패턴, 변경 명세, 테스트 파일이 놓일 `__tests__/` 경로 |
| `analyzer` | scanner file_map, 분석 초점 |
| `reviewer` | 변경 파일 목록, 리뷰 초점 |
| `migrator` | 현재 FSD 구조, 이동 대상 및 이유, 이동 후 레이어 |
| `architect` | analyzer/scanner 요약, 설계 질문 |

---

## Task 분리 기준

**분리 필요 (subagent 위임):**
- 어떤 파일을 봐야 할지 모름 → `scanner`
- 버그 원인 불명확하고 여러 슬라이스에 걸침 → `analyzer`
- 레이어 이동 / 슬라이스 재배치 / 대규모 구조 변경 → `migrator`
- 탐색 대상 5개 이상 파일

**분리 불필요 (직접 처리):**
- 수정 파일과 변경 내용이 이미 명확한 경우
- 단순 버그 수정 (원인 명확, 1~2개 파일)
- 타입 추가 / 스타일 수정

---

## Task 유형

| 유형 | 설명 |
|---|---|
| SCAN | 파일 탐색, FSD 구조/의존 방향 파악 |
| ANALYZE | 패턴 분석, 변경 규칙 도출, 레이어 위반 원인 분석 |
| IMPLEMENT | 코드 작성/수정 |
| MIGRATION | 슬라이스/레이어 재배치, 파일 이동 |
| TEST | 테스트 작성 |
| REVIEW | 품질 검증 |
| ARCH | 레이어 경계 / 슬라이스 배치 설계 |

---

## Routing Matrix

| Task Type | Agent | 핵심 규칙 |
|---|---|---|
| SCAN | `scanner` | 요약만 반환. 파일 원본 누적 금지. **레이어별 import 맵 필수** |
| ANALYZE | `analyzer` | scanner 결과 기반. 원인·레이어 배치·우선순위 판정 |
| IMPLEMENT | `coder` | diff만 반환. 레이어 밖 import 금지 |
| MIGRATION | `migrator` | 계획 → 승인 → 실행. **호출을 2번으로 쪼갠다.** 항상 독립 Task |
| TEST | `test-agent` | /testing skill + [rules/testing.md](./testing.md) 기반 |
| REVIEW | `reviewer` | **read-only.** 고쳐주지 않고 결과만 반환. /review-code skill 기반 |
| ARCH | `architect` | 소스 파일 직접 읽기 금지 (설정 파일 예외: package.json / tsconfig.json / *.config.*) |

**모델은 각 `agents/{name}.md` 프론트매터가 정한다.** 여기 적지 않는다 — 같은 사실이 두 곳에
있으면 자동 로드되는 이 파일이 이겨서, 프론트매터를 고쳐도 옛 모델로 spawn 된다.
승격이 필요한 경우만 위 `Orchestrator 책임` 6번을 따른다.

---

## Context 보호 규칙

Subagent는 반드시:
- 원본 파일 전체 반환 금지
- 요약/결과만 반환
- 메인 컨텍스트에 파일 원문 누적 금지

---

## 작업 트리 보호 규칙

**Subagent 에게 `git stash` 를 쓰게 하지 마라.** 위임 프롬프트에 명시적으로 금지한다.

"수정을 되돌렸을 때 테스트가 실패하는가"(가짜 통과 자가검증), "수정 전후 비교" 처럼
**작업 중인 변경을 잠깐 걷어내야 하는 상황**은 아래 방식으로 지시한다.

```bash
# 1. 대상 파일을 스크래치 디렉토리에 복사 — 백업에 실패하면 여기서 멈춘다
#    (2번에서 원본을 덮어쓰므로, 백업 없이 진행하면 되돌릴 방법이 없다)
cp apps/web/src/foo.ts "$SCRATCH/foo.backup.ts" || exit 1
# 2. 커밋된 버전으로 덮어쓰기
git show HEAD:apps/web/src/foo.ts > apps/web/src/foo.ts
# 3. 검증 실행
# 4. 복사본으로 복원 + diff 로 확인
cp "$SCRATCH/foo.backup.ts" apps/web/src/foo.ts && git diff --stat apps/web/src/foo.ts
```

**Why:** stash 는 저장소 전역 스택이다. 서브에이전트가 만든 항목이 사용자의 미완료 작업 위에 얹히면,
`pop` 이 충돌하거나 중간에 컨텍스트가 끊겼을 때 **어느 항목이 누구 것인지 구분할 수 없다.**
사용자의 작업을 통째로 날릴 수 있는 유일한 경로다. 복사–복원 방식은 영향 범위가 파일 하나로 닫힌다.

> 같은 이유로 `git checkout -- <file>`, `git reset`, `git clean` 도 위임 대상에서 제외한다.
> 되돌릴 일이 있으면 **오케스트레이터가 직접** 처리하고, 그 전에 `git status` 로 확인한다.

---

## 명령어 (subagent 프롬프트에 그대로 넣을 것)

이 저장소는 **pnpm 모노레포**다. `yarn`/`npm` 을 쓰면 동작하지 않는다.

```bash
pnpm --filter web test                   # vitest run — 검증은 항상 전체 스위트로
pnpm --filter web exec tsc --noEmit      # 타입 체크 (web 에는 type-check 스크립트가 없다)
pnpm --filter web exec eslint <파일>      # 린트 검증 (`lint` 스크립트는 --fix 라 파일을 고친다)
pnpm --filter web test:e2e               # Playwright — 명시 요청 시에만
```

---

> 언제 어느 agent 를 부르고 언제 생략하는가 → [context/pipeline.md](../context/pipeline.md)
