---
name: commit
description: 커밋 & GitHub 푸시 skill이다. "커밋해줘", "이거 푸시해줘", "변경사항 올려줘" 라고 하면 이 skill이 활성화된다.
allowed-tools: Read, Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git add:*), Bash(git commit:*), Bash(git branch:*), Bash(gh pr view:*), Bash(gh pr create:*)
argument-hint: [HAN-이슈키]
model: sonnet
---

# Commit Skill — 커밋 가이드

> "꼼꼼한 배포 담당자"처럼 작동한다.
> 변경사항을 확인하고, 의미 있는 커밋 메시지를 만들고, **커밋까지** 한다.
> 푸시는 사용자가 직접 한다 (아래 `푸시` 절).

**`allowed-tools` 를 `Bash(git *)` 통짜로 열지 않는다.** 서브커맨드별로 좁혀야
`git push` / `git reset` / `git clean` 이 실수로 새어 나가지 않는다.

> ⚠️ **자동 커밋 금지**: 사용자가 "커밋해줘" / `/commit` 으로 **명시적으로 지시**했을 때만 커밋한다.
> spec/plan 문서, 소스, 테스트 모두 동일하며, 다른 스킬이 task별 commit step 을 지시해도 그 step 은 skip 한다.

> 이슈는 **Linear**(팀 키 `HAN`)에서 관리한다. GitHub Issues 는 쓰지 않는다.
> 코드·브랜치·PR 은 GitHub 다. 둘은 이슈 키(`HAN-12`)로 연결된다.

---

## 커밋 실행 순서

**이슈 키를 먼저 정한다.** 아래 순서로 찾고, 어디에도 없으면 키 없이 커밋한다.

1. `$ARGUMENTS` 로 넘어온 키 (`HAN-12`)
2. 현재 브랜치 이름 — 브랜치는 `<type>/han-<번호>-<작업명>` 이다 (`git branch --show-current`)

키가 있으면 Linear MCP 로 이슈를 조회해 작업 내용과 커밋이 맞는지 확인한다.
MCP 가 연결돼 있지 않으면 조회는 건너뛴다.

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

**이 skill 은 `git push` 를 실행하지 않는다.** 원격에 올리는 것은 되돌리기 어렵고,
올라간 뒤에는 캐시·색인에 남는다. 그래서 푸시는 사람이 누른다.

그래서 커밋까지 끝낸 뒤 **명령을 만들어 건네고 멈춘다**:

```
커밋 완료. 푸시하려면 아래를 실행하세요:

  ! git push origin <현재 브랜치>
```

`!` 를 앞에 붙이면 그 명령이 이 세션에서 실행되고 결과가 대화에 그대로 들어온다.

> **"푸시했다" 고 보고하지 않는다** — 하지 않았기 때문이다.

---

## 커밋 메시지 컨벤션

### 형식

```
<type>: <한국어 설명>

[본문 - 선택사항]
- 변경 항목 1
- 변경 항목 2

[이슈 키 - 있을 때만]
HAN-12
```

커밋 메시지에 이슈 키가 있으면 Linear 가 그 커밋을 이슈에 연결한다.
이슈를 닫는 일은 커밋이 아니라 **PR 본문의 `Fixes HAN-12`** 가 한다 (아래 `PR 만들 때`).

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
feat: 수어 동작 채첨 기능 추가

# 버그 수정
fix: 토큰 만료 시 중복 로그아웃되던 문제 수정

# 리팩토링
refactor: 프로필 카드 컴포넌트를 entities/member 로 이동

# 여러 항목 + 이슈 연결
feat: 수어 등록 작성 기능

- 공고 작성 폼 (zod 검증)
- 작성 후 목록 invalidate
- 목록 무한스크롤 연결

HAN-12
```

- 이슈 키를 모르면 **붙이지 않는다.** 추측해서 넣지 않는다.
- type 은 Linear 이슈의 Type 라벨과 맞춘다 (`Feature` → `feat`, `Fix` → `fix`, `Docs` → `docs` …).
- **`Co-Authored-By: Claude …` 문구 추가 금지**
- 제목은 50자 내외, 본문은 "무엇을" 보다 "왜" 를 적는다

---

## 브랜치 규칙

- 브랜치는 **임의로 생성하지 않는다.** 필요하면 사용자에게 확인한다.
- 브랜치 이름은 `<type>/han-<번호>-<작업명>` 이다 (예: `feat/han-12-search-bar`).
  - 앞부분 `<type>/han-<번호>` 는 Linear 이슈에서 복사한 것 그대로다. type 은 이슈의 Type 라벨에서 온다.
  - `<작업명>` 은 **영어 kebab-case** 로 짧게 붙인다. 이슈 제목(한글)을 그대로 넣지 않는다 (URL·CI 에서 깨진다).
  - 작업명을 짐작으로 정하지 않는다. 제안하고 사용자 확인을 받는다.
- 작업 브랜치는 **`develop` 에서 따고 `develop` 으로 PR 을 보낸다.** `main` 은 배포할 때 `develop` → `main` PR 로만 들어간다.
- CI(`.github/workflows/test.yml`)는 `develop`/`main` push 와 `develop`/`main` 대상 PR 에서 돈다.
  작업 브랜치는 type 과 상관없이 push 로는 안 돌고 PR 을 열면 돈다. PR 전에 CI 를 보고 싶으면 Draft PR 을 연다.

---

## 커밋 전 체크리스트

- [ ] `git status` 확인 — 의도치 않은 파일 포함 여부
- [ ] `.env`, `.env.local`, 시크릿 파일이 스테이징되지 않았는지 확인
- [ ] 빌드·테스트 산출물이 섞이지 않았는지 확인 (`*.tsbuildinfo`, `coverage/`, `dist/`, `.tanstack/`, `__tests__/fixtures/*.json`)
- [ ] 관련된 파일만 staging area 에 올렸는지 확인
- [ ] 타입/린트/테스트를 돌렸는지

명령은 [CLAUDE.md](../../CLAUDE.md) 의 `빌드 & 테스트 명령어` 를 따른다.

---

## PR 만들 때

```bash
gh pr create --base develop --title "<제목>" --body "<설명>"
gh pr view --web
```

- 본문은 `.github/pull_request_template.md` 형식을 따른다. 첫 줄에 `Fixes HAN-12` 를 넣는다.
  머지되면 Linear 이슈가 Done 으로 넘어간다. 이슈 키가 없으면 그 줄을 지운다.
- CI(`.github/workflows/test.yml`)는 타입 체크 · 린트 · 테스트를 돈다.
