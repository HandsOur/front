# 실측용 로컬 환경 4종

에뮬레이터만 띄워서는 화면이 안 나온다. 백엔드까지 세워야 실측이 된다.
**전부 백그라운드로 띄우고, 각각 준비될 때까지 조건을 보며 기다린다.**

```bash
# 1) H2 TCP
java -cp ~/.gradle/caches/modules-2/files-2.1/com.h2database/h2/2.2.224/*/h2-2.2.224.jar \
  org.h2.tools.Server -tcp -tcpAllowOthers -ifNotExists

# 2) 백엔드
cd ~/Desktop/onsquad-back && JAVA_TOOL_OPTIONS="--enable-preview" ./gradlew bootRun

# 3) 에뮬레이터 (SKILL.md 3단계 참조)

# 4) Metro
cd apps/mobile && npx react-native start

# 다 뜬 뒤 (Android)
adb reverse tcp:8081 tcp:8081 && adb reverse tcp:8080 tcp:8080
```

## 준비 확인

```bash
lsof -ti:9092 >/dev/null && echo "H2 up"
curl -s -m 2 -o /dev/null -w "%{http_code}\n" http://localhost:8080/actuator/health   # 200
lsof -ti:8081 -sTCP:LISTEN >/dev/null && echo "metro up"
adb devices | tail -n +2
```

## 시드 계정

- 크루 1~4 크루장: `andong@fuck.com` (닉네임1)
- 크루 20 크루장: `yoonji@fuck.com` (닉네임5)
- 6명 전부 같은 비밀번호를 쓴다

**평문 비밀번호는 저장소에도 이 문서에도 없다. 사용자에게 물어본다.**

> **앱이 로그인된 상태에서 같은 계정으로 `curl` 로그인하지 마라.**
> 백엔드는 계정당 리프레시 토큰을 **하나만** 들고 있다. 두 번째 로그인이
> 앱의 세션을 조용히 무효화한다(실측: `T005 리프레시 토큰을 찾을 수 없습니다`).

## DB 를 직접 볼 때

```bash
JAR=$(ls ~/.gradle/caches/modules-2/files-2.1/com.h2database/h2/2.2.224/*/h2-2.2.224.jar | head -1)
java -cp "$JAR" org.h2.tools.Shell \
  -url "jdbc:h2:tcp://localhost/~/onsquad;MODE=MySQL" -user sa -password "" \
  -sql "SELECT id, name FROM crew;"
```

**실측용 데이터가 필요하면 기존 시드를 고치지 말고 새로 만들어라.**
큰 id(예: 9001~)를 써서 내가 만든 것과 시드를 구분하고, 끝나면 통째로 지운다.
지운 뒤 시드 개수가 원래대로인지 확인한다.

한글 이름을 쓰면 `adb shell input text` 로 검색할 수 없다.
**실측용 레코드 이름은 ASCII 로** 짓는다(예: `ZZTEST`).

## 함정

- 백엔드 점검 시간 `00:00~00:05` 에는 `C009`/503 이 온다. 코드 버그가 아니다.
- 서버 페이징은 **1-based** 다 (`JpaConfig` 의 `setOneIndexedParameters(true)`).
  `page=0` 과 `page=1` 이 같은 첫 페이지를 반환한다.
