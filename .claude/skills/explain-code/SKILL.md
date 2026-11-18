---
name: explain-code
description: 코드 설명 skill입니다. "이 코드 설명해줘", "이 함수 이해가 안 가", "왜 이렇게 짰어?" 라고 하면 이 skill이 활성화됩니다. 다이어그램과 유추를 사용해 설명합니다.
allowed-tools: Read, Grep
model: sonnet
---

# Explain Code Skill — 코드 설명 가이드

> 이 skill은 마치 "좋은 선생님"처럼 작동합니다.
> 처음엔 비유와 큰 그림으로, 그 다음엔 상세 코드로 설명합니다.
> 모르는 사람도, 이미 아는 사람도 "아!" 하게 만드는 것이 목표입니다.

---

## 📖 설명 진행 방식

```
1단계: 한 문장 요약 (엘리베이터 피치)
2단계: 유추로 설명 (일상 언어로)
3단계: 다이어그램 (흐름, 구조)
4단계: 코드 라인별 해설
5단계: 왜 이렇게 짰는가? (설계 의도)
```

---

## 🎯 설명 템플릿

### 한 문장 요약

```
이 [함수/모듈/패턴]은 [무엇을] [어떻게] 하는 코드입니다.
```

### 유추 예시들

> 복잡한 것을 설명할 때는 여러 유추를 사용하세요:

- **미들웨어** = 공항 보안 검사대 (들어오는 모든 요청을 검사)
- **옵저버 패턴** = 유튜브 구독 (채널이 업로드하면 구독자에게 알림)
- **캐시** = 냉장고 (마트보다 느리지만 항상 가까이 있음)
- **트랜잭션** = 은행 이체 (전부 성공하거나 전부 취소되거나)
- **의존성 주입** = 소켓 콘센트 (220V 규격만 맞으면 어떤 기기든 꽂을 수 있음)

---

## 🗺️ 다이어그램 형식 (Mermaid)

```mermaid
sequenceDiagram
    participant UI as features/crew/detail (UI)
    participant Q as crewQueries (쿼리 팩토리)
    participant F as crewDetailGetFetch
    participant BFF as /api/bff
    participant API as 백엔드

    UI->>Q: useQuery(crewQueries.detail({ crewId }))
    Q->>F: queryFn 실행
    F->>BFF: GET /crews/:id
    BFF->>API: + Authorization 헤더 주입
    API-->>BFF: 200 { success, data }
    BFF-->>F: 그대로 전달
    F-->>Q: ApiResponse
    Q-->>UI: data (error 있으면 QueryError throw)
```

```mermaid
flowchart TD
    A[요청 수신] --> B{인증 토큰 있음?}
    B -->|Yes| C[토큰 검증]
    B -->|No| D[401 Unauthorized]
    C -->|Valid| E[컨트롤러 실행]
    C -->|Invalid| D
```

---

## 💡 설명 시 주의사항

- "당연히", "그냥", "쉽게" 같은 표현 금지
- 전문 용어 사용 시 반드시 한 줄 설명 추가
- 코드가 길면 핵심 로직만 발췌해서 설명
- 왜 이렇게 짰는지 (설계 의도)까지 설명

---

## 🔗 추가 리소스

- 비즈니스 로직 패턴 → [business-logic](../business-logic/SKILL.md)
- 레이어 구조 → [context/fsd.md](../../context/fsd.md)
- 데이터 흐름 / 인증 / BFF → [context/architecture.md](../../context/architecture.md)
- 아키텍처 설명은 → model: opus 권장

> 설명할 때 그 코드의 **FSD 좌표(레이어/슬라이스/세그먼트)를 먼저 짚어준다.**
> "이건 features/crew/detail 의 model 이야 — 즉 크루 상세 화면에서 사용자가 하는 행위 하나를 담당해"
> 라고 시작하면, 그 코드가 무엇을 알아도 되고 무엇을 몰라야 하는지가 바로 따라온다.
