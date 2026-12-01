<p align="right"><a href="README.md">English</a> · <a href="README_CN.md">中文</a> · <a href="README_TW.md">繁體</a> · <a href="README_JA.md">日本語</a> · <b>한국어</b> · <a href="README_DE.md">Deutsch</a> · <a href="README_FR.md">Français</a></p>

<div align="center">
  <h1>
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset="assets/logo.svg">
      <img src="assets/logo.svg" alt="appfiles.json" width="84">
    </picture>
    <br/>
    appfiles.json
  </h1>
  <p><b>앱이 컴퓨터에 남기는 파일과 그 성격을 선언하는 오픈 스펙</b></p>
  <p>
    <a href="SPEC.md">스펙 문서</a> ·
    <a href="appfiles.md">Agent 절차</a> ·
    <a href="appfiles.schema.json">Schema</a> ·
    <a href="reserved.json">예약 목록</a> ·
    <a href="examples">예제</a> ·
    <a href="tests/vectors.json">적합성 테스트</a> ·
    <a href="CHANGELOG.md">변경 기록</a>
  </p>
  <a href="SPEC.md"><img src="https://img.shields.io/badge/spec-0%20draft-555?style=flat-square" alt="Spec 0, draft"></a>
  <a href="https://github.com/tw93/appfiles/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/tw93/appfiles/test.yml?branch=main&style=flat-square&label=tests" alt="Tests"></a>
  <a href="https://github.com/tw93/appfiles/stargazers"><img src="https://img.shields.io/github/stars/tw93/appfiles?style=flat-square" alt="Stars"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="License"></a>
  <a href="https://x.com/HiTw93"><img src="https://img.shields.io/badge/follow-Tw93-red?style=flat-square&logo=x" alt="Twitter"></a>
</div>

<br/>

```jsonc
// Notes.app/Contents/Resources/appfiles.json
{
  "spec": 0,
  "name": "Notes",
  "macos": {
    "id": "com.notes.app",
    "paths": [
      { "kind": "user",      "path": "~/Documents/Notes" },
      { "kind": "component", "path": "~/Library/LaunchAgents/com.notes.app.plist" },
      { "kind": "data",      "path": "~/Library/Application Support/Notes" },
      { "kind": "config",    "path": "~/Library/Preferences/com.notes.app.plist" },
      { "kind": "state",     "path": "~/Library/Saved Application State/com.notes.app.savedState" },
      { "kind": "log",       "path": "~/Library/Logs/Notes" },
      { "kind": "cache",     "path": "~/Library/Caches/com.notes.app" }
    ]
  }
}
```

## 왜 만들었는가

백업, 마이그레이션, 정리, 앱 제거 도구는 모두 어떤 파일이 어떤 앱의 것인지, 지워도 괜찮은지를 추측에 의존합니다. 현재 가장 가까운 대안은 Homebrew의 `zap` 목록이지만 macOS 전용이고 앱마다 손으로 적어야 하며, 캐시와 채팅 기록의 구분도 없습니다.

정확한 답을 아는 사람은 앱을 만든 개발자입니다. `appfiles.json`은 패키지 안에 한 번만 적어두면 macOS, Windows, Linux를 모두 포괄하고 어떤 도구든 읽을 수 있게 합니다.

## 시작하기

**앱을 만들고 있다면** Coding Agent에게 이렇게 지시하면 됩니다:

```text
Read https://raw.githubusercontent.com/tw93/appfiles/main/appfiles.md and add appfiles.json to this app.
```

Agent가 소스를 읽고, 프레임워크가 자동으로 만드는 경로를 보충한 뒤, 앱을 실행해 실제 생성 파일과 대조하고 패키지에 포함합니다. Electron, Tauri, Swift, Go, .NET, WinUI, Qt, Flutter, C++를 모두 다룹니다.

**앱을 읽는 도구를 만들고 있다면** [스펙 9절](SPEC.md#9-readers)을 참고하세요. 첫 번째 원칙은 단순합니다. 이 파일은 해당 앱이 스스로 작성한 것이므로 후보 경로와 라벨을 보태는 용도로만 쓰고, 도구가 가진 기존 보호 경계를 넓혀서는 안 됩니다.

[`reserved.json`](reserved.json), [`tests/vectors.json`](tests/vectors.json)(적합성 테스트 291건), [`tests/selection.json`](tests/selection.json)(기본 선택 경계 72건)은 모두 순수 데이터입니다. Swift, C# 등 어떤 언어로 리더를 짜더라도 같은 예약 목록과 같은 테스트를 쓸 수 있습니다.

**파일을 검증하거나 설치된 앱을 살펴보려면** 저장소 클론이나 의존성 설치 없이 Node 18 이상만 있으면 됩니다:

```bash
npx github:tw93/appfiles appfiles.json
npx github:tw93/appfiles /Applications/Example.app
```

파일을 넘기면 형식을 검증하고, `.app`을 넘기면 레퍼런스 리더로 동작합니다. 패키지 식별자와 대조해 규칙에 어긋나는 항목을 걸러내고, 남은 경로가 이 기기에 존재하는지, 기본 선택에서 빼야 하는지 표시합니다. 식별자 확인에는 macOS의 `plutil`을 사용하며, 폴더를 넘기면 식별자 확인만 건너뛰고 동일하게 검사합니다. 읽기 전용이라 심볼릭 링크를 따라가거나 와일드카드를 확장하지 않으므로, 실제 삭제를 수행하는 도구는 두 단계를 먼저 처리해야 합니다.

## 형식

```json
{
  "spec": 0,
  "name": "Example Notes",
  "macos": {
    "id": "com.example.notes",
    "paths": [
      { "path": "~/Library/Application Support/Example Notes", "kind": "data" },
      { "path": "~/Library/Caches/com.example.notes", "kind": "cache" },
      { "path": "~/Library/Preferences/com.example.notes.plist", "kind": "config" },
      { "path": "~/Documents/Example Notes", "kind": "user" }
    ]
  },
  "windows": {
    "id": "ExampleNotes",
    "paths": [
      { "path": "%APPDATA%\\Example Notes", "kind": "data" }
    ],
    "registrations": [
      { "type": "registry", "id": "HKCU\\Software\\Example\\Notes" }
    ]
  }
}
```

종류는 7가지이며, 절대 잃어서는 안 되는 것부터 자동으로 다시 만들어지는 것 순으로 정렬합니다. 둘 다 해당하면 더 높은 쪽을 택합니다.

| 종류 | 의미 |
|---|---|
| `user` | 사용자가 의도적으로 넣어 둔 파일 |
| `component` | 패키지 바깥에 설치된 코드(헬퍼, 플러그인 등) |
| `data` | 지우면 잃거나 복구하기 어려운 데이터 |
| `config` | 설정 |
| `state` | 사라져도 문제없는 창 및 세션 상태 |
| `log` | 로그와 크래시 리포트 |
| `cache` | 앱이 자동으로 다시 만드는 캐시 |

## 설계 원칙

- **기술만 하고 실행하지 않음**: 스크립트나 명령어가 없어 파일을 읽는 것만으로 아무것도 실행되지 않습니다
- **기본 불신**: 악의적인 파일이 다른 앱의 폴더를 적거나 데이터베이스를 캐시로 속일 수 있습니다. 리더는 패키지 식별자를 대조하고 앱에 연결된 경로만 기본 선택하며, 자체 보호 규칙을 유지합니다. [공용 예약 목록](reserved.json)으로 키, 메일, 시스템 파일도 차단합니다
- **고정된 위치**: macOS는 `Contents/Resources/appfiles.json`, Windows는 exe 옆에 둡니다. 도구는 한 곳만 확인하면 되고 별도 인덱스가 필요 없습니다
- **한 파일로 모든 플랫폼 관리**: 3개 OS에 배포하는 앱도 하나의 파일만 유지합니다
- **Agent가 작성하고 실행으로 검증**: 프레임워크가 소스에 없는 파일을 만드는 경우가 많아, 마지막에 반드시 앱을 띄워 실제 파일과 비교합니다

## 기존 방식과의 차이

| 기존 방식 | 하는 일 | 해결하지 못한 점 |
|---|---|---|
| [Homebrew `zap`](https://docs.brew.sh/Cask-Cookbook#stanza-zap) | 제3자가 cask마다 삭제 경로를 수동 작성 | Homebrew 전용이며 각 경로의 성격을 구분하지 않음 |
| [Mackup](https://github.com/lra/mackup) | 백업용 앱별 설정 파일 목록을 커뮤니티가 관리 | 설정만 다루고 도구마다 목록이 따로 돎 |
| [BleachBit CleanerML](https://github.com/bleachbit/bleachbit), [Winapp2](https://github.com/MoscaDotTo/Winapp2) | 앱별 정리 규칙을 커뮤니티가 관리 | 앱이 무엇을 남기는지가 아니라 무엇을 지울지만 적음 |
| [Android 백업 규칙](https://developer.android.com/identity/data/autobackup) | 앱이 백업 대상을 직접 선언 | Android 전용이며 백업 용도로만 쓰임 |
| [AppStream](https://www.freedesktop.org/software/appstream/docs/) | 소프트웨어 센터에 앱 정보를 제공 | 이름과 릴리스 정보만 다루고 남기는 파일은 없음 |
| [XDG Base Directory](https://specifications.freedesktop.org/basedir-spec/latest/) | 유형별 파일 저장 위치를 권장 | 관례일 뿐 특정 앱이 실제 쓰는 폴더는 알 수 없음 |
| 샌드박스(Mac 컨테이너, MSIX, Flatpak) | OS가 앱 전용 폴더를 파악 | 샌드박스 밖 앱이나 외부 경로에 쓴 파일은 파악 불가 |

`appfiles.json`은 앱 제작자가 직접 적어 패키지에 함께 배포하고 3개 플랫폼을 아우릅니다. 파일을 어떻게 처리할지가 아니라 각 경로가 무엇인지를 적기 때문에, 백업 도구와 제거 도구가 같은 파일을 읽을 수 있습니다.

## 적용된 앱

Kaku, MiaoYan, Mole, Pake, Yado는 이미 정식 배포 패키지에 포함되어 있으며, Mole CLI도 소스에 추가되어 다음 빌드에 반영됩니다:

| 앱 | 플랫폼 | 파일 |
|---|---|---|
| [Kaku](https://github.com/tw93/Kaku) | macOS | [`appfiles.json`](https://github.com/tw93/Kaku/blob/main/assets/macos/Kaku.app/Contents/Resources/appfiles.json) |
| [MiaoYan](https://github.com/tw93/MiaoYan) | macOS | [`appfiles.json`](https://github.com/tw93/MiaoYan/blob/main/Resources/appfiles.json) |
| [Mole](https://mole.fit) | macOS, Windows | 앱 패키지에 포함 |
| [Mole CLI](https://github.com/tw93/Mole) | macOS, Windows, Linux | [`appfiles.json`](https://github.com/tw93/Mole/blob/main/appfiles.json) |
| [Pake](https://pake.run) | macOS, Windows, Linux | 앱 패키지에 포함 |
| [Yado](https://yado.house) | macOS | 앱 패키지에 포함 |

이 중 Mac 앱이 설치되어 있다면 `npx github:tw93/appfiles /Applications/Mole.app`으로 바로 확인해 볼 수 있습니다.

만드는 앱에 추가했다면 issue나 PR을 남겨 주세요. 표에 바로 올려 드리겠습니다. 아직 프로덕션 리더는 없으며, `spec: 0`가 자리 잡으면 Mole이 첫 번째 리더가 될 예정입니다. 이 형식으로 표현하기 어려운 사례가 있다면 지금 알려주시면 가장 좋습니다.

## 현재 진행 상황

`spec: 0`는 초안이며 아직 바뀔 수 있습니다. 지금까지의 검증 내역:

- **블라인드 테스트**: 절차 문서만 넘긴 Coding Agent가 1차에서 알려진 73개 경로 중 61개, 절차를 보완한 2차(새 앱 10종)에서 61개 중 52개를 찾았습니다. 2차에서 빠진 9개는 구버전 잔여물로 보입니다
- **macOS 실실행**: 테스트 Mac에서 Kaku, MiaoYan, Mole, Pake를 로그인 없이 열고 닫아 앱 이름으로 기록된 46개 경로가 모두 포함됨을 확인했습니다(기존 사용 환경 기준)
- **macOS 빈 홈 폴더**: `HOME`을 빈 폴더로 지정해 Yado와 미출시 Mac 앱 1종을 정상 실행·종료했고, 생성된 폴더가 모두 일치했습니다. 환경설정과 창 상태는 이 폴더에 쓰이지 않아 검증 범위에서 제외됩니다
- **Windows**: Windows 11에서 테스트와 레퍼런스 리더를 실행했고, 장기 사용 환경의 Mole 당시 6개 경로가 모두 일치했습니다(클린 환경 미검증)
- **Linux**: Debian Xvfb 환경에서 빈 홈 폴더로 Pake Linux 빌드를 실행해 생성된 파일 1건이 일치했습니다. 실제 데스크톱 검증은 아직이라 Linux 섹션은 초안 상태입니다

경로 규칙은 Homebrew `zap` 목록의 중복 제거 21,544개 경로(전체 21,688건)로도 전부 돌려 Apple 최근 문서 폴더 안의 서드파티 파일이 오탐 거부되는 문제를 잡았습니다. 이전 규칙이 허용하던 경로 중 19개(Apple 전용 폴더 15개, 공용 폴더 전체 4개)는 의도적으로 거부합니다. 검증에서 드러난 보완점은 [변경 기록](CHANGELOG.md)에 정리했고, 표현할 수 없는 사례는 [issue](https://github.com/tw93/appfiles/issues)로 제보해 주세요.

## 배경

macOS와 Windows용 정리 도구 [Mole](https://github.com/tw93/Mole)을 만들면서 제거 기능을 제대로 구현하기 위해 macOS 900개, Windows 508개 등 총 1,400개 이상의 앱을 직접 테스트했습니다. 앱마다 파일을 두는 방식이 제각각이어서, 앱 스스로 파일 위치와 성격을 밝힐 수 있는 형식이 필요하다고 느꼈습니다.

이런 스펙이 잘 퍼지지 않는 이유는 두 가지입니다. 새 포맷을 따로 배워 수동으로 관리하려는 개발자가 없고, 자기 앱 안에 "제거"라는 단어가 들어간 파일을 넣고 싶어 하지도 않습니다. 그래서 각 경로가 무엇인지만 중립적으로 기술하고, 작성 절차를 Coding Agent용으로 만들었습니다. Agent가 소스를 읽고 실행 대조까지 마친 뒤 명령어 한 줄로 검증합니다.

단숨에 퍼지리라 기대하지는 않기에, 먼저 제 앱들부터 적용하고 첫 리더를 붙이기 전에 초안을 공개해 의견을 듣고 있습니다.

## License

MIT License. 자유롭게 사용하고 [기여](CONTRIBUTING.md)해 주세요.
