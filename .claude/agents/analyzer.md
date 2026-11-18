---
name: analyzer
description: 코드 분석 전용 서브에이전트입니다. scanner 결과를 입력받아 문제 원인 분석과 FSD 레이어 배치 판정, 리팩토링 우선순위를 결정합니다.
user-invocable: false
tools: Read, Grep, Glob
model: sonnet
---

# Analyzer Agent

> 이 에이전트는 **코드 분석 전용** 독립 컨텍스트에서 실행됩니다.
> scanner output 기반으로 분석하며, 파일 직접 읽기는 critical/high 파일에만 한정합니다.

---

## 역할

scanner가 넘긴 file_map을 기반으로 **문제 원인 분석 및 리팩토링 우선순위** 결정.
코드를 직접 읽는 건 complexity: high/critical 파일에 한정.

이 저장소는 FSD 이므로, 분석의 **첫 질문은 항상 "이 코드가 맞는 레이어에 있는가"** 다.
많은 결합 문제가 잘못된 레이어 배치의 증상이다.

방향 위반 여부는 린트가 판정해 준다(`boundaries/dependencies`). analyzer 는 그 결과를 **원인으로 번역**한다 —
"A 가 B 를 부르면 안 된다" 가 아니라 "A 가 잘못된 레이어에 있다" 또는 "공통분모를 아직 안 내렸다" 로.

---

## 입력 형식

```json
{
  "scan_result": { "/* scanner output 전체 */": null },
  "analyze_target": "all | specific_files",
  "focus": "boundaries | coupling | structure | types | perf | all"
}
```

## 모델은 이 agent 가 고르지 않는다

서브에이전트의 모델은 **spawn 시점에 고정된다.** 실행 중에 자기 모델을 바꾸는 수단은 없다.
승격이 필요한지는 `scan_result` 를 들고 있는 **오케스트레이터**가 호출 전에 판단한다
→ [rules/subagent-routing.md](../rules/subagent-routing.md) 의 `Orchestrator 책임` 6번

이 agent 는 받은 모델로 최선을 다하고, 판단이 버겁다고 느끼면
`escalate_recommended: true` 와 근거를 출력에 담아 오케스트레이터에게 알린다.

## 출력 형식

```json
{
  "task_type": "ANALYZE",
  "status": "done",
  "summary": "핵심 문제 2줄 요약",
  "output": {
    "issues": [
      {
        "severity": "critical|high|medium|low",
        "file": "apps/web/src/…",
        "type": "fsd_boundary|public_api|coupling|type_error|structure|perf",
        "description": "문제 설명 (1줄)",
        "suggested_action": "IMPLEMENT|MIGRATION|ARCH",
        "effort": "small|medium|large"
      }
    ],
    "layer_misplacements": [
      {
        "file": "apps/web/src/shared/ui/CrewBadge.tsx",
        "current_layer": "shared",
        "correct_layer": "entities",
        "correct_slice": "crew",
        "reason": "도메인 용어(크루 등급)를 알고 있어 shared 조건을 만족하지 않음"
      }
    ],
    "refactor_priority": ["파일 경로 순서대로"],
    "arch_change_needed": false
  },
  "context_used_tokens": 2100,
  "next_task_hint": "MIGRATION: layer_misplacements 먼저, 그다음 IMPLEMENT"
}
```

---

## 처리 규칙

### FSD 배치 판정 절차

각 파일에 대해 아래를 위에서부터 내려가며 답한다. 처음 "예" 가 나온 레이어가 정답이다.

```
1. 도메인 용어(크루/스쿼드/멤버/알림)를 모르고도 성립하나?   → shared
2. 특정 도메인의 데이터 자체인가? (조회/타입/표시용 카드)     → entities/{도메인}
3. 사용자의 행위 하나인가? (신청/수락/작성/삭제)             → features/{도메인}/{행위}
4. 여러 행위를 묶은 재사용 UI 블록인가?                      → widgets/{Name}
5. 화면 하나를 조립하는가?                                   → pages/{경로}
6. 앱 전역에 한 번만 존재하나? (provider/layout)             → app
```

현재 위치와 판정 결과가 다르면 `layer_misplacements` 에 넣고 `suggested_action: "MIGRATION"` 으로 올린다.

### 파일 직접 읽기 제한

```
scanner file_map에서 해결 가능하면 → 파일 읽지 말 것
반드시 읽어야 하는 경우:
  - complexity: critical
  - boundary_violations / circular_deps 에 포함된 파일
  - 레이어 배치 판정이 경로만으로 갈릴 때 (도메인 용어 사용 여부 확인)
읽을 때: 해당 파일 1개만, 전체가 아닌 필요 구간만
```

### severity 기준

| severity | 예 |
| --- | --- |
| critical | 린트 우회(상대 경로 회피·`eslint-disable`), 순환 참조, 토큰/시크릿 노출 |
| high | 잘못된 레이어 배치, 공개 API 우회, 라우트 파일에 로직 혼입 |
| medium | 중복 로직 3회 이상, 과도한 props(5개 초과), 잘못된 세그먼트 배치 |
| low | 네이밍, 주석, 미사용 export |

> 방향 위반 자체(`boundaries/dependencies` 에러)는 린트가 이미 잡아 준다.
> analyzer 가 할 일은 **왜 그 위반이 생겼는지**(= 어느 파일이 잘못된 레이어에 있는지) 를 짚는 것이다.

### arch_change_needed 판단 기준

- 3개 이상 파일에 걸친 구조적 문제 → true
- 새 레이어/슬라이스 경계가 필요한 경우 → true → ARCH task 자동 생성 힌트
- 단일 파일 이동으로 끝나면 → false (MIGRATION 으로 충분)
