---
name: run-emulator
description: 에뮬레이터/시뮬레이터 기동 skill이다. "에뮬레이터 띄워줘", "시뮬레이터 켜줘", "안드로이드에서 봐줘", "iOS로 실측하자", "앱 띄워줘" 라고 하면 이 skill이 활성화된다. 플랫폼과 기종을 먼저 물어보고 띄운다.
allowed-tools: Read, Bash, AskUserQuestion
model: sonnet
---

# 에뮬레이터 기동

RN 실측용 기기를 띄운다. **묻지 않고 임의로 띄우지 않는다** — 기종이 다르면
safe-area·화면비·폰트 스케일이 달라져서 실측 결과가 달라지기 때문이다.

---

## 순서 (건너뛰기 금지)

```
1. 지금 떠 있는 것을 먼저 확인한다   → 이미 원하는 게 떠 있으면 다시 안 띄운다
2. 플랫폼을 묻는다                    → Android / iOS / 둘 다
3. 기종을 묻는다                      → 설치된 것 중 최신 3개를 객관식으로
4. 띄우고 준비될 때까지 기다린다
5. 부수 서비스를 잇는다               → 웹 개발 서버 · Metro · adb reverse
```

---

## 0단계 — 지금 상태 확인

```bash
# Android
~/Library/Android/sdk/platform-tools/adb devices | tail -n +2
# iOS
xcrun simctl list devices booted | grep -v "^==\|^--"
# Metro
lsof -ti:8081 -sTCP:LISTEN >/dev/null && echo "metro up" || echo "metro down"
```

이미 원하는 기기가 떠 있으면 **다시 띄우지 말고** 그 사실을 알린다.

---

## 1단계 — 플랫폼을 묻는다

`AskUserQuestion` 으로 묻는다.

```
질문: 어느 쪽으로 띄울까?
  - Android — adb 로 자동 조작이 되므로 자동 실측의 기본값
  - iOS     — 실제 iOS 렌더링 확인용. 자동 클릭은 창 포커스가 필요하다
  - 둘 다   — 같은 화면을 나란히 대조할 때
```

> **Android 를 기본으로 권한다.** `adb` 는 데몬에 직접 말해서 맥 창 포커스와 무관하게
> 동작하지만, iOS 시뮬레이터는 진짜 macOS 창이라 좌표 클릭에 포커스가 필요하다.
> 맥이 잠기거나 다른 앱으로 넘어가면 자동 조작이 통째로 실패한다.
> (읽기 — `xcrun simctl io booted screenshot` — 는 포커스 없이도 된다. 막히는 건 입력뿐이다.)

---

## 2단계 — 기종을 묻는다

**설치 목록을 먼저 읽고**, 거기서 최신 3개를 골라 객관식으로 낸다.
설치되지 않은 기종을 선택지에 넣지 않는다 — 환각이다.

### iOS

```bash
xcrun simctl list devices available | grep -v "^--\|^==" | grep -v iPad
```

`-- iOS <버전> --` 헤더로 묶여 나온다. **버전이 가장 높은 그룹**에서 iPhone 3개를 고른다.
iPad 는 이 프로젝트 대상이 아니므로 제외한다.

선택지에는 **기종명 + iOS 버전 + 왜 그걸 고를 만한지** 한 줄을 붙인다.
(예: 화면이 가장 커서 긴 목록 확인에 유리 / 새 폼팩터라 safe-area 경계값 확인에 좋다)

### Android

```bash
~/Library/Android/sdk/emulator/emulator -list-avds
# 각 AVD 의 API 레벨과 기종
for d in ~/.android/avd/*.avd; do
  n=$(basename "$d" .avd)
  api=$(grep -m1 "^image.sysdir.1" "$d/config.ini" | grep -o "android-[0-9]*")
  dev=$(grep -m1 "^hw.device.name" "$d/config.ini" | cut -d= -f2)
  echo "$n | $api |$dev"
done
```

**AVD 가 3개 미만이면 있는 것만 낸다.** 없는 AVD 를 지어내지 말고,
새로 만들지도 마라 — 새 AVD 생성은 시스템 이미지 다운로드가 따라와서
사용자가 예상하지 못한 시간과 디스크를 쓴다. 필요하면 **만들지 물어본다.**

---

## 3단계 — 띄운다

### iOS

```bash
UDID=<선택한 기종의 UDID>
xcrun simctl boot "$UDID" 2>&1 | grep -v "current state: Booted" || true
open -a Simulator

# 부팅 대기 — sleep 한 번으로 때우지 말고 조건을 본다
for i in $(seq 1 30); do
  xcrun simctl list devices | grep "$UDID" | grep -q "(Booted)" && { echo "booted"; break; }
  sleep 2
done
```

> 처음 띄우는 기종은 Apple 로고 + 진행바가 한참 간다. `simctl` 이 `Booted` 라고
> 해도 **화면은 아직 부팅 중**일 수 있다. 스크린샷으로 확인한다.
> `xcrun simctl io "$UDID" screenshot <경로>`

### Android

```bash
pkill -9 -f qemu-system            # 유령 프로세스 정리
~/Library/Android/sdk/emulator/emulator -avd <AVD> -gpu swiftshader_indirect -no-snapshot-load &

for i in $(seq 1 60); do
  ~/Library/Android/sdk/platform-tools/adb shell getprop sys.boot_completed 2>/dev/null | grep -q 1 && { echo "booted"; break; }
  sleep 2
done
```

> `-gpu swiftshader_indirect` 없이 띄우면 자꾸 죽는다. 대신 CPU 렌더라
> 스크롤·애니메이션이 실기기보다 확실히 무겁다 — **성능 판단은 실기기 + Release 로** 해야 한다.

> **맥 키보드로 타이핑이 안 되면 `hw.keyboard` 를 본다.**
> AVD 설정이 `hw.keyboard=no` 면 에뮬레이터가 **호스트 물리 키보드 입력을 아예 안 받는다.**
> 화면 안 소프트 키보드로만 칠 수 있다. `adb shell input text` 는 다른 경로라 그건 계속
> 되기 때문에 원인을 찾기 어렵다 — 자동 조작은 되는데 사람이 못 치는 상태가 된다.
>
> ```bash
> C=~/.android/avd/<AVD>.avd/config.ini
> grep -E "^hw.keyboard" "$C"          # no 면 이것이 원인이다
> cp "$C" "$C.bak.$(date +%Y%m%d)"     # 되돌릴 수 있게 백업부터
> sed -i '' 's/^hw.keyboard=no$/hw.keyboard=yes/' "$C"
> ```
>
> **설정은 부팅 시점에만 읽힌다.** 고친 뒤 에뮬레이터를 다시 띄워야 반영된다.
> 확인은 `adb shell dumpsys input | grep -E "BuiltInKeyboardId|ALPHAKEY"` —
> 물리 키보드가 잡히면 `BuiltInKeyboardId` 가 -1 이 아니고 `ALPHAKEY` 클래스가 보인다.

---

## 4단계 — 부수 서비스

> **탭 화면은 네이티브라 Metro 만 있으면 뜬다.** 웹 개발 서버는 웹뷰 페이지를 볼 때만 필요하다.
> 웹뷰는 개발 빌드에서 `http://localhost:3000` 을 연다 (`apps/mobile/src/shared/config/env.ts`).

### 웹 개발 서버 (Vite)

```bash
lsof -ti:3000 -sTCP:LISTEN >/dev/null || (pnpm --filter web dev &)
```

### Metro

```bash
lsof -ti:8081 -sTCP:LISTEN >/dev/null || (pnpm --filter @hands-our/mobile dev &)
```

**Metro 가 어느 트리를 물고 있는지 반드시 확인한다.** 워크트리에서 돌고 있으면
지금 편집 중인 코드가 아니라 다른 코드를 재고 있는 것이다.

```bash
PID=$(lsof -ti:8081 -sTCP:LISTEN | head -1)
lsof -a -p "$PID" -d cwd | tail -1
```

### adb reverse (Android 만)

```bash
adb reverse tcp:8081 tcp:8081   # Metro
adb reverse tcp:3000 tcp:3000   # 웹 개발 서버 — 안 하면 에뮬레이터의 localhost 는 에뮬레이터 자신이라 웹뷰가 못 연다
```

---

## 하지 말 것

```
✗ lsof -ti:8081 | xargs kill -9
    → adb reverse 가 포트를 잡고 있어서 에뮬레이터를 같이 죽인다.
      8081 의 node 프로세스만 골라 죽인다:
      PID=$(lsof -ti:8081 -sTCP:LISTEN | head -1)
      ps -p "$PID" -o comm= | grep -q node && kill "$PID"

✗ 묻지 않고 기종을 정하기
✗ 설치되지 않은 기종을 선택지에 넣기 (환각)
✗ 새 AVD/시뮬레이터를 임의로 만들기 (다운로드가 따라온다 — 먼저 물어본다)
✗ 이미 떠 있는 사용자의 다른 기기를 임의로 종료하기 (물어본다)
✗ 부팅을 sleep 한 번으로 때우기 (조건을 본다)
```

---

## 실측까지 가려면

웹 서버까지 포함해 순서대로 세운다.
→ [references/full-stack.md](./references/full-stack.md)

## 자동 조작 요령

스크린샷·탭·스와이프·한글 입력의 함정
→ [references/automation.md](./references/automation.md)
