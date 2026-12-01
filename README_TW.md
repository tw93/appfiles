<p align="right"><a href="README.md">English</a> · <a href="README_CN.md">中文</a> · <b>繁體</b> · <a href="README_JA.md">日本語</a> · <a href="README_KR.md">한국어</a> · <a href="README_DE.md">Deutsch</a> · <a href="README_FR.md">Français</a></p>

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
  <p><b>讓 App 自己寫清在電腦上留了哪些檔案、各自是什麼的開放規範</b></p>
  <p>
    <a href="SPEC.md">規範正文</a> ·
    <a href="appfiles.md">Agent 步驟</a> ·
    <a href="appfiles.schema.json">Schema</a> ·
    <a href="reserved.json">保留名單</a> ·
    <a href="examples">範例</a> ·
    <a href="tests/vectors.json">一致性測試</a> ·
    <a href="CHANGELOG.md">更新紀錄</a>
  </p>
  <a href="SPEC.md"><img src="https://img.shields.io/badge/spec-0%20draft-555?style=flat-square" alt="Spec 0，草案"></a>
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

## 為什麼做 appfiles.json

現在的備份、移轉、清理和解除安裝工具，全都在靠猜：哪些檔案屬於哪個 App，刪了會不會出事。最接近的現成方案是 Homebrew 的 `zap` 清單，但得一個一個手寫，只管 Mac，而且裡面快取和聊天紀錄長得一模一樣。

檔案放哪、能不能刪，做 App 的人最清楚。`appfiles.json` 讓他們在套件裡寫一次，macOS、Windows、Linux 通用，任何工具都能讀。

## 怎麼開始

**如果你在做 App**，直接讓 Coding Agent 讀步驟：

```text
Read https://raw.githubusercontent.com/tw93/appfiles/main/appfiles.md and add appfiles.json to this app.
```

它會讀你的原始碼，補上框架悄悄寫入的路徑，把 App 跑起來對一遍，再把檔案放進套件。Electron、Tauri、Swift、Go、.NET、WinUI、Qt、Flutter 和 C++ 都涵蓋到了。

**如果你在做清理、備份或解除安裝工具**，讀取規則在[規範第 9 節](SPEC.md#9-readers)。核心原則只有一條：檔案是 App 自己寫的，只能拿來補充候選路徑和分類標籤，不能放寬工具原有的安全邊界。

[`reserved.json`](reserved.json)、[`tests/vectors.json`](tests/vectors.json) 和 [`tests/selection.json`](tests/selection.json) 都是純資料，一共 291 條一致性測項和 72 條預設勾選邊界測項。不管用 Swift、C# 還是別的語言寫讀取方，共用同一份名單和同一套測試就行。

**想驗證一份檔案或者看看某個 App**，不用 clone 儲存庫，也不用裝相依套件，Node 18 以上就能跑：

```bash
npx github:tw93/appfiles appfiles.json
npx github:tw93/appfiles /Applications/Example.app
```

傳檔案路徑會做格式驗證，傳 `.app` 會按參考讀取方執行：先核對套件身分，擋掉不合規項目，再把剩下的路徑列出來，標明本機存不存在、預設該不該勾。身分核對仰賴系統內建的 `plutil`，只在 macOS 上生效。傳資料夾也能查，只是跳過身分核對。工具本身唯讀，不跟隨符號連結也不展開萬用字元，真要刪檔案的工具得先自己處理這兩步。

## 格式長什麼樣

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

一共七種類型，按重要程度從高到低排，兩種都沾邊時取靠上的。

| 類型 | 含義 |
|---|---|
| `user` | 使用者主動放進去的檔案 |
| `component` | 裝在套件外的元件，比如輔助程式和外掛 |
| `data` | 刪了會遺失，或者很難找回的資料 |
| `config` | 軟體設定 |
| `state` | 丟了也無妨的視窗和工作階段狀態 |
| `log` | 日誌和當機報告 |
| `cache` | 軟體自己會重建的快取 |

## 為什麼這樣設計

- **只描述不執行**：沒有腳本也沒有指令，讀這個檔案不會執行任何東西
- **預設不信任**：惡意檔案可能會寫上別的 App 的資料夾，或者把資料庫標成快取。讀取方必須先核對套件身分，只預設勾選歸屬明確的路徑，工具原有的保護機制照舊，再用[共用保留名單](reserved.json)擋掉常見的金鑰、郵件和系統檔案
- **位置固定**：Mac 上在 `Contents/Resources/appfiles.json`，Windows 上在 exe 旁邊，工具只查一個路徑，不需要索引
- **一份檔案管全平台**：一個 App 發三個系統，也只維護一份
- **Agent 來寫，跑起來驗證**：框架會寫很多原始碼裡看不到的檔案，所以步驟最後一定要把 App 跑一遍對照

## 和已有做法有什麼不一樣

| 已有做法 | 它做什麼 | 沒解決什麼 |
|---|---|---|
| [Homebrew `zap`](https://docs.brew.sh/Cask-Cookbook#stanza-zap) | 社群給每個 cask 手寫清理路徑 | 只在 Homebrew 裡用，也不區分每條路徑是什麼 |
| [Mackup](https://github.com/lra/mackup) | 社群維護的設定清單，用來備份 | 只管設定，清單也只給自己用 |
| [BleachBit CleanerML](https://github.com/bleachbit/bleachbit)、[Winapp2](https://github.com/MoscaDotTo/Winapp2) | 社群維護的清理規則 | 寫的是該刪什麼，不是 App 留下了什麼 |
| [Android 備份規則](https://developer.android.com/identity/data/autobackup) | App 自己宣告要備份什麼 | 只有 Android，也只管備份 |
| [AppStream](https://www.freedesktop.org/software/appstream/docs/) | App 向軟體中心介紹自己 | 寫的是名字和版本，不管留下的檔案 |
| [XDG Base Directory](https://specifications.freedesktop.org/basedir-spec/latest/) | 規定每類檔案該放哪 | 只是約定，沒人說清某個 App 具體用了哪些資料夾 |
| 沙盒（Mac 容器、MSIX、Flatpak） | 系統知道 App 的私有資料夾 | 管不到沙盒外的 App，也管不到它們寫到別處的檔案 |

`appfiles.json` 由 App 開發者自己寫，跟著套件走，涵蓋三個平台。它只說每條路徑是什麼，不規定該怎麼處理，所以備份工具和解除安裝工具可以讀同一份檔案。

## 誰在用

Kaku、妙言、Mole、Pake 和 Yado 已經帶著這個檔案發了正式版，Mole CLI 也加進了原始碼，會隨下個版本一起發出去：

| App | 平台 | 檔案 |
|---|---|---|
| [Kaku](https://github.com/tw93/Kaku) | macOS | [`appfiles.json`](https://github.com/tw93/Kaku/blob/main/assets/macos/Kaku.app/Contents/Resources/appfiles.json) |
| [妙言](https://github.com/tw93/MiaoYan) | macOS | [`appfiles.json`](https://github.com/tw93/MiaoYan/blob/main/Resources/appfiles.json) |
| [Mole](https://mole.fit) | macOS、Windows | 在套件裡 |
| [Mole CLI](https://github.com/tw93/Mole) | macOS、Windows、Linux | [`appfiles.json`](https://github.com/tw93/Mole/blob/main/appfiles.json) |
| [Pake](https://pake.run) | macOS、Windows、Linux | 在套件裡 |
| [Yado](https://yado.house) | macOS | 在套件裡 |

Mac 上裝了其中任意一款，直接跑 `npx github:tw93/appfiles /Applications/Mole.app` 就能看到效果。

你的 App 也加上了的話，提個 issue 或 PR，我補進表裡。現在還沒有正式工具讀取這個格式，Mole 打算等 `spec: 0` 穩定後做第一個正式讀取方，所以現在正是把草案拿出來聽大家意見的時候。

## 現在到哪一步了

`spec: 0` 還是草案，格式可能繼續調整。目前的驗證情況：

- **盲測**：只給 Coding Agent 這份步驟，第一輪在 73 條已知路徑裡找到 61 條，修完步驟後換 10 個新 App 跑第二輪，61 條裡找到 52 條，漏掉的 9 條大多是舊版本殘留
- **macOS 實跑**：在測試機上打開 Kaku、妙言、Mole 和 Pake 再結束，未登入帳號，它們用自己名字寫下的 46 條路徑全都在 `appfiles.json` 裡。不過這台機器之前裝過這些 App，不算乾淨環境
- **macOS 空資料夾實跑**：把 `HOME` 指向空資料夾，打開 Yado 和另一款未發布的 Mac App 再正常結束，它們落在這個資料夾裡的子目錄全都涵蓋到了。偏好設定和視窗狀態沒有寫進這裡，這兩類還沒靠這次實跑驗證
- **Windows**：測試和參考讀取方都在 Windows 11 上跑過。Mole 在長期使用的機器上能對上當時的 6 條路徑，還沒做過乾淨環境實跑
- **Linux**：Pake 的 Linux 版在 Debian 的 Xvfb 裡用空資料夾跑過，未登入，它寫下的 1 個檔案對上了。這部分還沒在真實桌面環境下測過，目前仍是草案

路徑規則還拿 Homebrew `zap` 裡的 21,544 條不重複路徑（共 21,688 筆紀錄）全量跑過一遍，這才避免把第三方 App 放在蘋果最近使用文件資料夾裡的檔案誤擋掉。相比舊規則，現在有 19 條被刻意拒掉，其中 15 條在蘋果自己的資料夾裡，4 條寫了整個共享資料夾。這些驗證踩出的缺口都記在[更新紀錄](CHANGELOG.md)裡，碰到格式表達不了的情況，歡迎[提 issue](https://github.com/tw93/appfiles/issues)。

## 背景

我在做跨 Mac 和 Windows 的清理工具 [Mole](https://github.com/tw93/Mole)。為了把解除安裝做好，兩個平台上實測了 1,400 多款軟體，Mac 900 款，Windows 508 款，發現每款軟體放檔案的方式都不一樣，所以想做一個格式，讓 App 自己說清檔案在哪、都是什麼。

過去這類規範推不動，一是沒人願意專門學一套格式再手寫維護，二是做 App 的人都不希望自己的套件裡躺著一個帶解除安裝字樣的檔案。所以它只描述每條路徑是什麼，而且把步驟直接寫給 Coding Agent：讓 Agent 讀原始碼、把 App 跑起來對一遍，再用一行指令驗證通過就行。

我沒指望它很快普及，所以先給自己的幾個產品都加上，也在接進第一個正式讀取方之前先把草案放出來，聽聽大家的回饋。

## License

MIT License，歡迎使用和[參與開發](CONTRIBUTING.md)。
