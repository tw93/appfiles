<p align="right"><a href="README.md">English</a> · <b>中文</b> · <a href="README_TW.md">繁體</a> · <a href="README_JA.md">日本語</a> · <a href="README_KR.md">한국어</a> · <a href="README_DE.md">Deutsch</a> · <a href="README_FR.md">Français</a></p>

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
  <p><b>让 App 自己写清在电脑上留了哪些文件、各自是什么的开放规范</b></p>
  <p>
    <a href="SPEC.md">规范正文</a> ·
    <a href="appfiles.md">Agent 步骤</a> ·
    <a href="appfiles.schema.json">Schema</a> ·
    <a href="reserved.json">保留名单</a> ·
    <a href="examples">样例</a> ·
    <a href="tests/vectors.json">一致性测试</a> ·
    <a href="CHANGELOG.md">更新记录</a>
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

## 为什么做 appfiles.json

现在的备份、迁移、清理和卸载工具，全在靠猜：哪些文件属于哪个 App，删了会不会出事。最接近的现成方案是 Homebrew 的 `zap` 列表，但得一个一个手写，只管 Mac，而且里面缓存和聊天记录长得一模一样。

文件放哪、能不能删，做 App 的人最清楚。`appfiles.json` 让他们在安装包里写一次，macOS、Windows、Linux 通用，任何工具都能读。

## 怎么开始

**如果你在做 App**，直接让 Coding Agent 读步骤：

```text
Read https://raw.githubusercontent.com/tw93/appfiles/main/appfiles.md and add appfiles.json to this app.
```

它会读你的源码，补上框架悄悄写的路径，把 App 跑起来对一遍，再把文件放进安装包。Electron、Tauri、Swift、Go、.NET、WinUI、Qt、Flutter 和 C++ 都覆盖到了。

**如果你在做清理、备份或卸载工具**，读取规则在[规范第 9 节](SPEC.md#9-readers)。核心原则只有一条：文件是 App 自己写的，只能拿来补充候选路径和分类标签，不能放宽工具原有的安全边界。

[`reserved.json`](reserved.json)、[`tests/vectors.json`](tests/vectors.json) 和 [`tests/selection.json`](tests/selection.json) 都是纯数据，一共 291 条一致性用例和 72 条默认勾选边界用例。不管用 Swift、C# 还是别的语言写读取方，共用同一份名单和同一套测试就行。

**想校验一份文件或者看看某个 App**，不用克隆仓库，也不用装依赖，Node 18 以上就能跑：

```bash
npx github:tw93/appfiles appfiles.json
npx github:tw93/appfiles /Applications/Example.app
```

传文件路径会做格式校验，传 `.app` 会按参考读取方运行：先核对安装包身份，拦掉不合规条目，再把剩下的路径列出来，标明本机存不存在、默认该不该勾。身份核对依赖系统自带的 `plutil`，只在 macOS 上生效。传目录也能查，只是跳过身份核对。工具本身只读，不跟随软链接也不展开通配符，真要删文件的工具得先自己处理这两步。

## 格式长什么样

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

一共七种类型，按重要程度从高到低排，两种都沾边时取靠上的。

| 类型 | 含义 |
|---|---|
| `user` | 用户主动放进去的文件 |
| `component` | 装在安装包外的组件，比如辅助程序和插件 |
| `data` | 删了会丢，或者很难找回的数据 |
| `config` | 软件设置 |
| `state` | 丢了也无妨的窗口和会话状态 |
| `log` | 日志和崩溃报告 |
| `cache` | 软件自己会重建的缓存 |

## 为什么这样设计

- **只描述不执行**：没有脚本也没有命令，读这个文件不会运行任何东西
- **默认不信任**：恶意文件可能会写上别的 App 的目录，或者把数据库标成缓存。读取方必须先核对安装包身份，只默认勾选归属明确的路径，工具原有的保护机制照旧，再用[共用保留名单](reserved.json)挡掉常见的密钥、邮件和系统文件
- **位置固定**：Mac 上在 `Contents/Resources/appfiles.json`，Windows 上在 exe 旁边，工具只查一个路径，不需要索引
- **一份文件管全平台**：一个 App 发三个系统，也只维护一份
- **Agent 来写，跑起来验证**：框架会写很多源码里看不到的文件，所以步骤最后一定要把 App 跑一遍对照

## 和已有做法有啥不一样

| 已有做法 | 它做什么 | 没解决什么 |
|---|---|---|
| [Homebrew `zap`](https://docs.brew.sh/Cask-Cookbook#stanza-zap) | 社区给每个 cask 手写清理路径 | 只在 Homebrew 里用，也不区分每条路径是什么 |
| [Mackup](https://github.com/lra/mackup) | 社区维护的设置清单，用来备份 | 只管设置，清单也只给自己用 |
| [BleachBit CleanerML](https://github.com/bleachbit/bleachbit)、[Winapp2](https://github.com/MoscaDotTo/Winapp2) | 社区维护的清理规则 | 写的是该删什么，不是 App 留下了什么 |
| [Android 备份规则](https://developer.android.com/identity/data/autobackup) | App 自己声明要备份什么 | 只有 Android，也只管备份 |
| [AppStream](https://www.freedesktop.org/software/appstream/docs/) | App 向软件中心介绍自己 | 写的是名字和版本，不管留下的文件 |
| [XDG Base Directory](https://specifications.freedesktop.org/basedir-spec/latest/) | 规定每类文件该放哪 | 只是约定，没人说清某个 App 具体用了哪些目录 |
| 沙盒（Mac 容器、MSIX、Flatpak） | 系统知道 App 的私有目录 | 管不到沙盒外的 App，也管不到它们写到别处的文件 |

`appfiles.json` 由 App 开发者自己写，跟着安装包走，覆盖三个平台。它只说每条路径是什么，不规定该怎么处理，所以备份工具和卸载工具可以读同一份文件。

## 谁在用

Kaku、妙言、Mole、Pake 和 Yado 已经带着这个文件发了正式版，Mole CLI 也加进了源码，会随下个版本一起发出去：

| App | 平台 | 文件 |
|---|---|---|
| [Kaku](https://github.com/tw93/Kaku) | macOS | [`appfiles.json`](https://github.com/tw93/Kaku/blob/main/assets/macos/Kaku.app/Contents/Resources/appfiles.json) |
| [妙言](https://github.com/tw93/MiaoYan) | macOS | [`appfiles.json`](https://github.com/tw93/MiaoYan/blob/main/Resources/appfiles.json) |
| [Mole](https://mole.fit) | macOS、Windows | 在安装包里 |
| [Mole CLI](https://github.com/tw93/Mole) | macOS、Windows、Linux | [`appfiles.json`](https://github.com/tw93/Mole/blob/main/appfiles.json) |
| [Pake](https://pake.run) | macOS、Windows、Linux | 在安装包里 |
| [Yado](https://yado.house) | macOS | 在安装包里 |

Mac 上装了其中任意一款，直接跑 `npx github:tw93/appfiles /Applications/Mole.app` 就能看到效果。

你的 App 也加上了的话，提个 issue 或 PR，我补进表里。现在还没有生产工具读取这个格式，Mole 打算等 `spec: 0` 稳定后做第一个正式读取方，所以现在正是把草案拿出来听大家意见的时候。

## 现在到哪一步了

`spec: 0` 还是草案，格式可能继续调整。目前的验证情况：

- **盲测**：只给 Coding Agent 这份步骤，第一轮在 73 条已知路径里找到 61 条，修完步骤后换 10 个新 App 跑第二轮，61 条里找到 52 条，漏掉的 9 条大多是老版本残留
- **macOS 实跑**：在测试机上打开 Kaku、妙言、Mole 和 Pake 再退出，未登录账号，它们用自己名字写下的 46 条路径全都在 `appfiles.json` 里。不过这台机器之前装过这些 App，不算干净环境
- **macOS 空目录实跑**：把 `HOME` 指向空目录，打开 Yado 和另一款未发布的 Mac App 再正常退出，它们落在这个目录里的文件夹全都覆盖到了。偏好设置和窗口状态没有写进这里，这两类还没靠这次实跑验证
- **Windows**：测试和参考读取方都在 Windows 11 上跑过。Mole 在长期使用的机器上能对上当时的 6 条路径，还没做过干净环境实跑
- **Linux**：Pake 的 Linux 版在 Debian 的 Xvfb 里用空目录跑过，未登录，它写下的 1 个文件对上了。这部分还没在真实桌面上测过，目前仍是草案

路径规则还拿 Homebrew `zap` 里的 21,544 条不重复路径（共 21,688 条记录）全量跑过一遍，这才避免把第三方 App 放在苹果最近文稿目录里的文件误拦掉。相比旧规则，现在有 19 条被刻意拒掉，其中 15 条在苹果自己的目录里，4 条写了整个共享目录。这些验证踩出的缺口都记在[更新记录](CHANGELOG.md)里，碰到格式表达不了的情况，欢迎[提 issue](https://github.com/tw93/appfiles/issues)。

## 背景

我在做跨 Mac 和 Windows 的清理工具 [Mole](https://github.com/tw93/Mole)。为了把卸载做好，两个平台上实测了 1,400 多款软件，Mac 900 款，Windows 508 款，发现每款软件放文件的方式都不一样，所以想做一个格式，让 App 自己说清文件在哪、都是什么。

过去这类规范推不动，一是没人愿意专门学一套格式再手写维护，二是做 App 的人都不希望自己的安装包里躺着一个带卸载字样的文件。所以它只描述每条路径是什么，而且把步骤直接写给 Coding Agent：让 Agent 读源码、把 App 跑起来对一遍，再用一行命令校验通过就行。

我没指望它很快普及，所以先给自己的几个产品都加上，也在接进第一个正式读取方之前先把草案放出来，听听大家的反馈。

## License

MIT License，欢迎使用和[参与开发](CONTRIBUTING.md)。
