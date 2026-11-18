---
name: commit
description: 커밋 & GitHub 푸시 skill입니다. "커밋해줘", "이거 푸시해줘", "변경사항 올려줘" 라고 하면 이 skill이 활성화됩니다.
allowed-tools: Read, Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git add:*), Bash(git commit:*), Bash(git branch:*), Bash(gh issue view:*), Bash(gh pr view:*), Bash(gh pr create:*)
argument-hint: [issue-number]
model: sonnet
---

# Commit Skill — 커밋 가이드

> "꼼꼼한 배포 담당자"처럼 작동합니다.
> 변경사항을 확인하고, 의미 있는 커밋 메시지를 만들고, **커밋까지** 합니다.
> 푸시는 사용자가 직접 합니다 (아래 `푸시` 절).

**`allowed-tools` 를 `Bash(git *)` 통짜로 열지 않는다.** 서브커맨드별로 좁혀야
`git push` / `git reset` / `git clean` 이 실수로 새어 나가지 않는다.

> ⚠️ **자동 커밋 금지**: 사용자가 "커밋해줘" / `/commit` 으로 **명시적으로 지시**했을 때만 커밋한다.
> spec/plan 문서, 소스, 테스트 모두 동일하며, 다른 스킬이 task별 commit step 을 지시해도 그 step 은 skip 한다.

> 이 프로젝트는 **GitHub** 만 사용한다. 이슈도 GitHub Issues 다. 다른 이슈 트래커를 가정하지 않는다.

---

## 커밋 실행 순서

`$ARGUMENTS` 로 이슈 번호가 넘어오면 먼저 조회해서 작업 내용을 확인한다.

```bash
gh issue view <번호>
```

**커밋 전에 반드시 staging 할 파일 목록을 사용자에게 보여주고 승인을 받는다.**

```bash
# 1. 현재 변경사항 확인
git status
git diff

# 2. 관련 파일만 스테이징 (테스트 코드 포함)
git add <관련 파일들>
git diff --staged

# 3. 커밋
git commit -m "<메시지>"
```

**여기서 끝난다. 4단계 푸시는 이 skill 이 하지 않는다** — 아래를 본다.

---

## 푸시 — 사용자가 직접 실행한다

`settings.local.json` 의 `deny` 에 `Bash(git push *)` 가 있다. **프롬프트도 뜨지 않는 하드 블록**이라
이 skill 이 `git push` 를 시도하면 거기서 멈춘다. 의도된 안전장치다 — 원격에 올리는 것은
되돌리기 어렵고, 올라간 뒤에는 캐시·색인에 남는다.

그래서 커밋까지 끝낸 뒤 **명령을 만들어 건네고 멈춘다**:

```
커밋 완료. 푸시하려면 아래를 실행하세요:

  ! git push origin <현재 브랜치>
```

`!` 를 앞에 붙이면 그 명령이 이 세션에서 실행되고 결과가 대화에 그대로 들어온다.

> 자동 푸시를 원하면 `settings.local.json` 의 `deny` 에서 `Bash(git push *)` 를 뺀다.
> 그 전까지 **"푸시했다" 고 보고하지 않는다** — 하지 않았기 때문이다.

---

## 커밋 메시지 컨벤션

### 형식

```
<type>: <한국어 설명>

[본문 - 선택사항]
- 변경 항목 1
- 변경 항목 2

[이슈 연결 - 있는 경우]
Closes #123
```

### Type 종류

| Type       | 사용 시점                 |
| ---------- | ------------------------- |
| `feat`     | 새 기능 추가              |
| `fix`      | 버그 수정                 |
| `refactor` | 리팩토링 (기능 변화 없음) |
| `test`     | 테스트 추가/수정          |
| `docs`     | 문서 수정                 |
| `chore`    | 빌드, 설정 변경           |
| `ci`       | CI/CD 변경                |

### 실제 예시

```bash
# 기능 추가
feat: 크루 신청 수락/거절 기능 추가

# 버그 수정
fix: 토큰 만료 시 중복 로그아웃되던 문제 수정

# 리팩토링
refactor: 크루 멤버 카드를 entities/member 로 이동

# 여러 항목 + 이슈 연결
feat: 스쿼드 모집 공고 작성 기능

- 공고 작성 폼 (zod 검증)
- 작성 후 모집 목록 invalidate
- 목록 무한스크롤 연결

Closes #123
```

- 이슈 번호를 모르면 **붙이지 않는다.** 추측해서 넣지 않는다.
- **`Co-Authored-By: Claude …` 문구 추가 금지**
- 제목은 50자 내외, 본문은 "무엇을" 보다 "왜" 를 적는다

---

## 브랜치 규칙

- 브랜치는 **임의로 생성하지 않는다.** 필요하면 사용자에게 확인한다.
- 기본 브랜치: `main` / 개발 브랜치: `develop`
- CI(`.github/workflows/test.yml`)는 `develop`, `main`, `feat/**`, `fix/**` push 와
  `develop`/`main` 대상 PR 에서 돈다. 브랜치명이 저 패턴을 벗어나면 push 시 테스트가 돌지 않는다.

---

## 커밋 전 체크리스트

- [ ] `git status` 확인 — 의도치 않은 파일 포함 여부
- [ ] `.env`, `.env.local`, 시크릿 파일이 스테이징되지 않았는지 확인
- [ ] `__tests__/fixtures/user.json`(E2E 로그인 세션) 같은 산출물이 섞이지 않았는지 확인
- [ ] 관련된 파일만 staging area 에 올렸는지 확인
- [ ] 타입/린트/테스트를 돌렸는지 (lint-staged 같은 자동 훅은 **없다** — 직접 돌려야 한다)

```bash
pnpm --filter web exec tsc --noEmit
pnpm --filter web exec eslint apps/web/src
pnpm --filter web test
```

---

## PR 만들 때

```bash
gh pr create --base develop --title "<제목>" --body "<설명>"
gh pr view --web
```

- PR 본문에 `Closes #123` 을 넣으면 머지 시 이슈가 자동으로 닫힌다.
- PR 을 열면 CI 의 E2E job 까지 돈다 (push 만으로는 unit/integration 만 돈다).
