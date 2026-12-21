# Pipeline 상세 참조

> **이 파일은 자동 로드되지 않는다.** `.claude/context/` 는 필요할 때 직접 읽는 영역이다.
> 대부분의 작업은 [rules/subagent-routing.md](../rules/subagent-routing.md) 의 Routing Matrix 로 충분하다.
> 여기까지 오는 경우 — 여러 agent 를 엮는 대형 작업에서 **누구를 언제 부를지** 판단해야 할 때.

---

## 단일 출처 원칙

| 알고 싶은 것 | 유일한 출처 |
| --- | --- |
| agent 가 쓰는 도구 · 모델 | `agents/{name}.md` **프론트매터** |
| agent 의 입력 / 출력 JSON 계약 | `agents/{name}.md` **본문** |
| agent 내부 처리 규칙 | `agents/{name}.md` **본문** |
| Task Type ↔ agent 매핑 | [rules/subagent-routing.md](../rules/subagent-routing.md) |
| 이 저장소의 실행 명령 | [CLAUDE.md](../CLAUDE.md) · [rules/testing.md](../rules/testing.md) |
| **언제 부르고 언제 생략하는가** | **이 문서** |

**여기에 도구·모델·입출력 스펙을 다시 적지 않는다.** 같은 사실이 두 곳에 있으면 한쪽만
고쳐지고, 어긋나도 아무 신호가 없다. agent 파일은 "어떻게 일하는가", 이 문서는 "언제 부르는가".

---

## 공통 전제

- 저장소는 **pnpm 모노레포**다. 작업 대부분은 `apps/web` 이고 구조는 **FSD** 다.
- **위임 프롬프트마다 FSD 좌표(레이어/슬라이스/세그먼트)를 다시 적는다.** 서브에이전트는
  메인 컨텍스트를 볼 수 없다 — 안 적으면 모른다.
- subagent 는 `git stash` / `checkout --` / `reset` / `clean` 을 쓰지 않는다
  → [subagent-routing](../rules/subagent-routing.md) 의 `작업 트리 보호 규칙`
- **에이전트 frontmatter 의 도구 제한 키는 `tools:` 다.** `allowed-tools:` 는 skill 전용이라
  `agents/*.md` 에 쓰면 **조용히 무시되고 전체 도구가 열린다.** 또 `tools:` 는 `Bash(git diff*)` 같은
  세부 스코프를 지원하지 않는다 — 명령 단위 제한은 `settings.json` / `settings.local.json` 의 permissions 로 건다.

---

## 언제 부르는가

### scanner → [정의](../agents/scanner.md)

| 조건 | 직접 탐색 | scanner 위임 |
| --- | --- | --- |
| 파일 경로 명확하고 3개 이하 | ✅ | |
| import 문으로 의존성 바로 추적 | ✅ | |
| 어떤 파일을 읽어야 할지 모름 | | ✅ |
| 탐색 대상 5개 이상 | | ✅ |
| FSD 의존 방향 위반 전수 조사 | | ✅ |
| 슬라이스 전체 구조 파악 | | ✅ |

### analyzer → [정의](../agents/analyzer.md)

| 조건 | 생략 가능 | 필수 |
| --- | --- | --- |
| 수정 위치와 원인이 이미 명확 | ✅ | |
| 단순 버그 수정 (1~2개 파일) | ✅ | |
| 원인 불명확, 여러 슬라이스에 걸침 | | ✅ |
| 어느 레이어에 둬야 할지 판단 필요 | | ✅ |
| 변경 영향 범위 파악 필요 | | ✅ |

> **opus 로 띄울지는 여기서, 호출 시점에 정한다.** agent 본문의 "자동 전환" 은 실행되지 않는다
> → [subagent-routing](../rules/subagent-routing.md) 의 `Orchestrator 책임` 6번

### coder → [정의](../agents/coder.md)

IMPLEMENT task 의 기본 실행자. 별도 판단 기준 없음.
`status: "partial"` / `"blocked"` 로 돌아오면 → migrator 트리거를 본다.

### migrator → [정의](../agents/migrator.md)

- **사후 트리거**: coder `status: "partial"` 또는 `"blocked"` 2회 연속 / 동일 파일 편집 3회 이상
  (둘 다 오케스트레이터가 셀 수 있다)
- **사전 트리거**: "폴더 구조 변경"·"파일 이동" 명시 요청 / analyzer 가 `layer_misplacements` 반환 /
  architect 가 `slice_boundaries` 변경 제안 / 5개 이상 파일 일괄 이동

**호출은 반드시 2번으로 쪼갠다.** 서브에이전트는 실행 중 사용자에게 승인을 물을 수 없다.
1차로 `mode: "plan_only"` 를 보내 계획만 받고, 사용자 승인을 받은 뒤
`mode: "execute"` + 1차 계획 JSON 으로 2차 호출한다.

### test-agent → [정의](../agents/test.md)

원칙 [skills/testing/SKILL.md](../skills/testing/SKILL.md) · 저장소 규칙 [rules/testing.md](../rules/testing.md)

Orchestrator 가 **위임 전** 직접 수행 (subagent-routing 의 사전 수집 표를 이 agent 에 한해 보강):

- 대상 훅/컴포넌트 소스 코드 읽기
- 의존 유틸/API 코드 읽기
- 기존 테스트 패턴 파악 (`rules/testing.md` 가 지정한 레퍼런스 파일을 열어 본다)
- 테스트 파일이 놓일 `__tests__/` 경로를 **확정해서** 전달
- 탐색 대상 5개 이상이면 → scanner 먼저 실행 후 결과를 prompt 에 포함

### reviewer → [정의](../agents/reviewer.md)

| 조건 | 필수 | 생략 가능 |
| --- | --- | --- |
| 3개 이상 파일 수정 | ✅ | |
| 사용자가 `/review-code` 명시 | ✅ | |
| 신규 기능 추가 | ✅ | |
| 레이어 간 파일 이동 발생 | ✅ | |
| 단순 오타/스타일 수정 | | ✅ |
| 1개 파일 단순 버그 수정 | | ✅ |

> 대상이 `apps/web/__tests__/**` 면 [review-test](../skills/review-test/SKILL.md) 로,
> 대상이 `apps/mobile/src/**` 이고 웹에 원본이 있으면 [review-parity](../skills/review-parity/SKILL.md) 로 전환한다.

### architect → [정의](../agents/architect.md)

- analyzer 가 `arch_change_needed: true` 반환
- 새 도메인(entities 슬라이스) 추가 · 기술 스택 변경
- 여러 슬라이스에 걸친 공통 로직의 하강 위치 결정

> **FSD 자체는 확정 전제다.** 아키텍처를 다시 고르는 질문은 architect 에게 보내지 않는다.

---

## Task 실행 규칙

### 의존성 있는 경우 → 순차 실행

```
Linear 이슈 조회 (HAN-{번호})
  ↓
[Orchestrator 판단 — 어느 레이어/슬라이스 작업인가]
  ↓
scanner    → file_map + boundary_violations
  ↓
analyzer   → issues[] + layer_misplacements[] + arch_change_needed
  ↓
architect  — arch_change_needed: true 일 때만
  ↓ slice_boundaries
migrator   — 구조 변경 필요 시 → 계획 → 승인 → 실행 (호출 2회)
  ↓
coder      → diff
  ↓
test-agent
  ↓
reviewer
  ↓
/commit
```

각 단계의 모델은 해당 `agents/*.md` 프론트매터가 정한다 — 여기 적지 않는다.

### 독립적인 경우 → 병렬 실행

**같은 산출물을 두고 경합하지 않을 때만** 병렬로 묶는다.
scanner 여러 건처럼 읽기만 하는 Task 가 대표적이다.

```
Task A: scanner (features/search) ──┐
Task B: scanner (entities/sign)   ──┤→ file_map 병합 → analyzer
Task C: scanner (widgets)         ──┘
```

**진짜 컨텍스트 격리가 필요하면 배치마다 scanner 를 따로 호출한다.** 서브에이전트가 이미
읽은 것을 자기 컨텍스트에서 지우는 수단은 없다 — 격리는 호출을 나누는 쪽이 만든다.

coder 와 test-agent 는 **병렬로 묶지 않는다.** test-agent 의 완료 조건이
`pnpm --filter web test` 전체 스위트 통과인데, coder 가 동시에 소스를 고치면 그 판정이 무의미해진다.

---

## Task 생성 템플릿

```markdown
## Task: [작업명]

**Task Type**: [SCAN / ANALYZE / IMPLEMENT / MIGRATION / TEST / REVIEW / ARCH]

**FSD 좌표**

- 레이어: [features]
- 슬라이스: [search]
- 허용 import: [features/search/**, entities/**, shared/**]

**작업 범위**

- 수정할 파일/디렉토리: [목록]
- 영향 받는 슬라이스: [슬라이스명]

**완료 조건**

- [ ] 기능 동작 확인
- [ ] `pnpm --filter web test` 전체 스위트 통과 (대상 파일만 통과한 것은 완료가 아니다)
- [ ] `pnpm --filter web exec tsc --noEmit` 통과
- [ ] `pnpm --filter web exec eslint <대상 파일>` 통과

**의존성**

- 선행 Task: [없음 / Task명]
```

---

## 설계 원칙

1. 사고는 분리한다.
2. 파일 원문은 격리한다 — 격리는 **호출을 나누는 쪽**이 만든다.
3. 모델은 계층화한다 — Opus 는 최종 판단용으로만.
4. Orchestrator 는 항상 얇게 유지한다.
5. **FSD 좌표를 잃지 않는다** — 위임 프롬프트마다 레이어/슬라이스를 다시 적는다.
