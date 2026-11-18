---
name: conventions
description: 프로젝트 코딩 컨벤션 참조 skill입니다. "우리 프로젝트 스타일이 뭐야?", "네이밍 규칙이 어떻게 돼?", "어떤 라이브러리 써?", "이 코드 어디에 둬야 해?" 라고 하면 이 파일을 참조합니다.
allowed-tools: Read
model: sonnet
---

# Conventions — 단일 출처는 `rules/conventions.md` 다

**컨벤션 원문은 [rules/conventions.md](../../rules/conventions.md) 하나뿐이다.**
그 파일은 `CLAUDE.md` 를 통해 **매 세션 자동 로드**되므로, 이 skill 이 불릴 때
내용은 **이미 컨텍스트에 들어와 있다.** 따로 Read 할 필요 없이 그대로 답하면 된다.

---

## 왜 여기에 즉답표가 없나

전에는 이 파일이 `rules/conventions.md` 의 요약 사본(즉답표 12행 + 실행 명령)이었다.
**요약본은 원본이 바뀌어도 조용히 그대로 남는다.** 빨간불도 경고도 없다.

그러면 이런 일이 생긴다 — `coder` 는 자동 로드된 `rules/conventions.md` 를 보고 판단하는데,
`reviewer` 는 `/review-code` 경로로 이 파일을 **또** 읽는다. 두 문서가 갈라진 항목에서
**같은 코드를 한쪽은 통과시키고 한쪽은 위반이라고 지적**한다. 한 파이프라인 안에서
상반된 판정이 나오고, 어느 쪽이 맞는지는 아무도 모른다.

> 컨벤션을 고칠 일이 생기면 `rules/conventions.md` **한 곳만** 고친다.
> 여기에 본문을 다시 적으면 같은 사고가 반복된다.

같은 이유로 **실행 명령도 여기 적지 않는다.** 원본은 [CLAUDE.md](../../CLAUDE.md) 의
`빌드 & 테스트 명령어` 절이고, 그것도 자동 로드된다.

---

## 여기 남는 것 — 자동 로드되지 않는 것뿐

아래 판정표의 원본은 [context/fsd.md](../../context/fsd.md) 다. `context/` 는 자동 로드되지
**않으므로**, 자주 쓰이는 이 한 조각만 여기에 둔다.

### "이 코드 어디에 둬야 해?" — 레이어 판정

```
1. 도메인 용어(크루/스쿼드/멤버)를 모르고도 성립하나?   → shared
2. 특정 도메인의 데이터 자체인가?                       → entities/{도메인}
3. 사용자의 행위 하나인가?                              → features/{도메인}/{행위}
4. 여러 행위를 묶은 재사용 UI 블록인가?                  → widgets/{Name}
5. 화면 하나를 조립하는가?                              → pages/{경로}
6. 앱 전역에 한 번만 존재하나?                          → app
```

의존 방향과 형제 슬라이스 금지는 **린트(`boundaries/dependencies`)가 강제**하므로 외울 필요가 없다.
사람이 판단할 건 위 6단계(어느 레이어인가)뿐이다.

```bash
pnpm --filter web exec eslint src   # 위반 확인
```

위반 처방 → [context/fsd.md](../../context/fsd.md) §4

---

## 추가 리소스

- 컨벤션 원본 → [rules/conventions.md](../../rules/conventions.md) *(자동 로드됨)*
- 실행 명령 원본 → [CLAUDE.md](../../CLAUDE.md) *(자동 로드됨)*
- FSD 레이어 규칙 → [context/fsd.md](../../context/fsd.md)
- 데이터 흐름/인증 → [context/architecture.md](../../context/architecture.md)
- 테스트 저장소 규칙 → [rules/testing.md](../../rules/testing.md)
- 컴포넌트 패턴 → [component-gen](../component-gen/SKILL.md)
- 비즈니스 로직 패턴 → [business-logic](../business-logic/SKILL.md)
