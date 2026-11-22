# 실측용 로컬 환경

탭 화면은 네이티브라 Metro 만 있으면 뜬다. **웹뷰 페이지를 보려면 웹 개발 서버도 있어야 한다.**
전부 백그라운드로 띄우고, 각각 준비될 때까지 조건을 보며 기다린다.

```bash
# 1) 웹 개발 서버 (Next, 3000)
pnpm --filter web dev

# 2) 에뮬레이터 (SKILL.md 3단계 참조)

# 3) Metro (8081)
pnpm --filter @hands-our/mobile dev

# 4) 앱 설치·실행
pnpm --filter @hands-our/mobile android     # 또는 ios

# 다 뜬 뒤 (Android)
adb reverse tcp:8081 tcp:8081 && adb reverse tcp:3000 tcp:3000
```

Node 26 이어야 한다 (`nvm use`).

## 준비 확인

```bash
curl -s -m 2 -o /dev/null -w "%{http_code}\n" http://localhost:3000/design-system   # 200
lsof -ti:8081 -sTCP:LISTEN >/dev/null && echo "metro up"
adb devices | tail -n +2
```

## 백엔드

백엔드는 별도 저장소에서 개발 중이다. 붙이게 되면:

- 웹의 `NEXT_PUBLIC_API_BASE_URL` 이 어디를 가리키는지 확인한다
- Android 는 그 포트도 `adb reverse` 로 잇는다

## 식별자

| | 값 |
| --- | --- |
| Android `applicationId` | `com.handsour.app` |
| iOS 번들 ID | `com.handsour.app` |
| iOS 스킴 | `HandsOur` |
