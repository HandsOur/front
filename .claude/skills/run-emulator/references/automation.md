# 에뮬레이터 자동 조작

## 플랫폼 차이 — 이게 제일 중요하다

| | Android | iOS |
| --- | --- | --- |
| 입력 | `adb` 가 데몬에 직접 말한다. **창 포커스와 무관** | 진짜 macOS 창이라 **포커스가 필요**하다 |
| 읽기 | 언제나 된다 | 언제나 된다 (`simctl io ... screenshot`) |

맥이 잠기거나 다른 앱으로 넘어가면 iOS 좌표 클릭은 전부 실패한다.
```
coordinate click aborted ... current: no focused window
```
**자동 실측은 Android 를 기본으로 잡는다.** iOS 는 사용자가 창을 한 번 눌러
포커스를 준 뒤에만 조작할 수 있다.

## 스크린샷

```bash
# Android
adb shell screencap -p /sdcard/s.png && adb pull /sdcard/s.png <경로>
# iOS
xcrun simctl io booted screenshot <경로>
```

찍은 뒤 **Read 로 열어서 눈으로 확인한다.** 파일이 생겼다는 것만으로
화면이 맞다고 하지 마라.

## 탭 좌표

`adb shell wm size` 로 실제 해상도를 먼저 본다(예: `1080x2400`).
Read 로 본 이미지가 축소돼 있으면 **배율을 곱해야** 원본 좌표가 된다.
이미지 아래 안내에 배율이 적혀 있다.

**같은 화면이라도 진입 경로에 따라 요소 위치가 달라진다.** 탭이 빗나갔으면
좌표를 짐작해서 다시 찍지 말고, 스크린샷을 다시 보고 위치를 읽어라.

## 한글 입력

`adb shell input text` 는 ASCII 만 확실하다. 한글은 URL 인코딩을 시도해도
잘리거나 그대로 찍히는 경우가 있다.
→ **검색 대상 이름을 ASCII 로 바꾸는 편이 빠르다.**

## 변경 반영

```bash
adb shell am force-stop com.handsour.app
adb shell am start -n com.handsour.app/.MainActivity
```

`--reset-cache` 로 Metro 를 새로 띄웠다면 번들 재생성에 1~2분 걸린다.
화면의 `Bundling N%` 배너는 **갱신이 늦다** — Metro 로그를 봐라.

## 캐시 때문에 화면이 안 바뀔 때

TanStack Query 가 이전 결과를 들고 있으면 데이터를 고쳐도 화면이 그대로다.
캐시는 **웹뷰 안**(웹 쪽 QueryClient)에 있다. 앱을 재시작하면 웹뷰가 새로 떠서 비워진다.

## 첫 로딩 깜빡임 잡기

로컬 백엔드는 너무 빨라서 로딩 프레임을 놓치기 쉽다.
연속으로 여러 장 찍어두고 나중에 훑는다.

```bash
for i in 1 2 3 4 5 6; do adb shell screencap -p /sdcard/m$i.png; done
for i in 1 2 3 4 5 6; do adb pull /sdcard/m$i.png <경로>/f$i.png; done
```

그래도 못 잡으면 **코드로 판정하고 그렇게 보고한다.** 못 본 것을 봤다고 하지 마라.


## 에뮬레이터가 자꾸 혼자 죽을 때

에이전트가 백그라운드로 띄운 에뮬레이터·Metro 는 **세션 정리와 함께 끊길 수 있다**(실측).
두 번 이상 같은 식으로 죽으면 붙잡고 재시도하지 말고 **사용자에게 넘긴다** —
사용자가 자기 터미널에서 띄우면 세션과 무관하게 살아 있다.

```
! ~/Library/Android/sdk/emulator/emulator -avd <AVD> -gpu swiftshader_indirect -no-snapshot-load &
! pnpm --filter @hands-our/mobile dev
```

띄운 뒤 포트 잇는 것(`adb reverse`)은 에이전트가 해도 된다 — 그건 한 번 실행하고 끝나는 명령이다.
