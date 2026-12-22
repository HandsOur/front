---
name: linear-issue
description: Linear 이슈 생성 skill이다. "이슈 만들어줘", "이슈 생성해줘", "이 작업 이슈로 남겨줘", "HAN 이슈 하나 파줘" 라고 하면 이 skill이 활성화된다.
allowed-tools: Read, Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git branch:*), mcp__linear-server__list_issues, mcp__linear-server__list_issue_labels, mcp__linear-server__get_issue, mcp__linear-server__save_issue
argument-hint: [작업 내용]
---

# Linear Issue Skill — 이슈 생성 가이드

> 이슈는 **Linear**(팀 `Hands-our`, 키 `HAN`)에서만 만든다. GitHub Issues 는 쓰지 않는다.
> 코드·브랜치·PR 은 GitHub 이고, 둘은 이슈 키(`HAN-12`)로 이어진다.

Linear MCP(`linear-server`)가 연결돼 있지 않으면 만들지 말고 사용자에게 `/mcp` 로 연결해 달라고 한다.

---

## 생성 순서

1. **작업 파악** — `$ARGUMENTS`, 대화, 필요하면 `git status` / `git diff` 로 무엇을 하는 이슈인지 정한다.
2. **중복 확인** — `list_issues(team: "HAN", query: <핵심 단어>)` 로 같은 이슈가 있는지 본다.
   있으면 새로 만들지 않고 그 이슈를 알려 준다.
3. **초안 제시** — 아래 `필드` 를 채운 초안을 보여 주고 **승인을 받는다.** 승인 없이 만들지 않는다.
4. **생성** — `save_issue` 를 `id` 없이 호출한다 (`id` 가 있으면 수정이 된다).
5. **보고** — 이슈 키, 링크, 그리고 브랜치 이름 제안을 돌려준다 (아래 `브랜치`).

---

## 필드

| 필드 | 값 |
| --- | --- |
| `team` | `HAN` |
| `title` | 한국어 한 줄. 무엇을 하는지가 보이게 (`CI push 트리거를 main·develop 으로 좁히기`) |
| `labels` | **Repo 1개 + Type 1개** (아래 표). 그룹이 단일 선택이라 같은 그룹에서 둘을 고르면 실패한다 |
| `assignee` | `me` (사용자가 다른 사람을 말하면 그 사람) |
| `state` | 지금 바로 작업할 거면 `In Progress`, 나중이면 생략 (Backlog) |
| `project` | **마감이 있는 목표**에 속할 때만. 영역(front/back/spec) 구분은 라벨로 한다 |
| `description` | 아래 `본문` |

### 라벨

| 그룹 | 값 |
| --- | --- |
| Repo | `Front-end` · `Back-end` · `Spec` |
| Type | `Feature` · `Fix` · `Chore` · `Docs` · `Test` · `CI` · `Release` · `Hotfix` |

- 이 저장소(front) 작업이면 Repo 는 `Front-end` 다.
- 라벨 이름이 기억과 다르면 `list_issue_labels(team: "HAN")` 로 확인한다. 짐작으로 새 라벨을 만들지 않는다.
- Type 라벨이 브랜치 접두어를 정한다: `Feature`→`feat` · `Fix`→`fix` · `Chore`→`chore` · `Docs`→`docs` ·
  `Test`→`test` · `CI`→`ci` · `Release`→`release` · `Hotfix`→`hotfix`.

---

## 본문

사람이 읽는 글로 쓴다. 문장은 짧게, 같은 개념엔 같은 단어를 쓴다. "~해요" 체.

```markdown
<한두 줄 요약>

## 왜
- <배경 / 문제>

## 바꾸는 것
- <변경 범위>

## 완료 조건
- <확인할 수 있는 결과>

>>> Agent notes

<파일 목록, 구현 계획 등 에이전트용 세부 내용. 없으면 이 블록을 뺀다>

>>>
```

- 접는 블록은 `>>> 제목` 으로 열고 `>>>` 한 줄로 닫는다.
- 본문에 `\n` 같은 이스케이프를 쓰지 않는다. 실제 줄바꿈을 넣는다.
- 스펙이 "미정"인 것(`open-questions.md`)을 완료 조건으로 정하지 않는다. 미정이면 그렇다고 적는다.

---

## 브랜치

생성 결과의 `gitBranchName` 은 `<type>/han-<번호>` 다. 실제 브랜치는 뒤에 작업명을 붙인다.

```
<type>/han-<번호>-<작업명>      예: feat/han-12-search-bar
```

- 작업명은 **영어 kebab-case**. 한글 제목을 그대로 넣지 않는다.
- 작업명은 **제안만 하고 사용자 확인을 받는다.** 브랜치를 임의로 만들지 않는다.
- 작업 브랜치는 `develop` 에서 따고, PR 은 `develop` 으로 보낸다.
- 브랜치 이름에 키가 있으면 PR 이 이슈에 연결되고, 머지되면 이슈가 Done 이 된다.
  이슈를 일부만 처리하는 PR 이면 그 키를 브랜치에 넣지 말고 PR 본문에 `Part of HAN-n` 을 쓴다.

> 커밋과 PR 은 [commit](../commit/SKILL.md) 이 이어받는다.
