---
name: skill-hub
description: 사용 가능한 모든 skill의 허브다. 작업 유형에 맞는 skill 파일로 안내한다.
---

# Skills 허브

> 상세 내용은 각 파일을 참조한다. 이 파일은 링크만 유지한다.

## 코드 작성

- [testing](./testing/SKILL.md) — 테스트 **원칙** (층 배치 · 모킹 경계 · 격리 · 자가검증)
- [generate-test-strategy](./generate-test-strategy/SKILL.md) — 테스트 케이스 선정 (코드 작성 전 단계)
- [msw-mock](./msw-mock/SKILL.md) — MSW mock 핸들러 & 통합테스트
- [component-gen](./component-gen/SKILL.md) — UI 컴포넌트 (shadcn/ui + overlay-kit)

## 코드 이해 & 품질

- [explain-code](./explain-code/SKILL.md) — 코드 설명
- [review-code](./review-code/SKILL.md) — 코드 리뷰 (CRITICAL/HIGH/MEDIUM/LOW)
- [review-test](./review-test/SKILL.md) — 테스트 코드 리뷰 (모킹 경계 / 실효성)
- [review-parity](./review-parity/SKILL.md) — 웹 ↔ RN 이관 동일성 리뷰 (UI / 로직 / 여백 / 유저플로우)
- [conventions](./conventions/SKILL.md) — 프로젝트 컨벤션
- [business-logic](./business-logic/SKILL.md) — 비즈니스 로직 구조 설계

## 협업 & Commit

- [commit](./commit/SKILL.md) — 커밋 (푸시는 사용자가 직접 실행)
- [linear-issue](./linear-issue/SKILL.md) — Linear 이슈 생성 (라벨 · 본문 · 브랜치 이름 제안)

## 기기

- [run-emulator](./run-emulator/SKILL.md) — 에뮬레이터 / 시뮬레이터 기동

## 문서 작성

- [humanizer](./humanizer/SKILL.md) — AI 티 나는 문장 다듬기 (프로젝트 문서/PR 본문)

> 이슈 생성은 `/linear-issue`. 이슈 조회는 별도 skill 없이 Linear MCP 를 쓴다 (`HAN-<번호>`). PR 조회는 `gh pr view`.

## Context (읽기 전용 참조)

- [../context/fsd.md](../context/fsd.md) — **FSD 레이어 규칙** (배치 판정, 린트 위반 처방)
- [../context/architecture.md](../context/architecture.md) — 데이터 흐름 / 인증 / 임베드 / 브릿지
- [../context/mobile-webview.md](../context/mobile-webview.md) — RN 앱 현재 상태
- [../context/pipeline.md](../context/pipeline.md) — 여러 agent 를 엮을 때 누구를 언제 부르는가

## Rules

- [../rules/behavior.md](../rules/behavior.md) — **AI 행동 원칙**
- [../rules/conventions.md](../rules/conventions.md) — 코딩 컨벤션 원본
- [../rules/contract.md](../rules/contract.md) — 답변 방식 (ELI5)
- [../rules/skill-routing.md](../rules/skill-routing.md) — 자동 라우팅
- [../rules/testing.md](../rules/testing.md) — **테스트 저장소 규칙** (경로 · 환경 · 실행 명령)
- [../rules/subagent-routing.md](../rules/subagent-routing.md) — 대형 작업 subagent 분리
