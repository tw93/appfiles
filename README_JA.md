<p align="right"><a href="README.md">English</a> · <a href="README_CN.md">中文</a> · <a href="README_TW.md">繁體</a> · <b>日本語</b> · <a href="README_KR.md">한국어</a> · <a href="README_DE.md">Deutsch</a> · <a href="README_FR.md">Français</a></p>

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
  <p><b>アプリがPC上に残すファイルとその種別を宣言するオープン仕様</b></p>
  <p>
    <a href="SPEC.md">仕様書</a> ·
    <a href="appfiles.md">Agent手順</a> ·
    <a href="appfiles.schema.json">Schema</a> ·
    <a href="reserved.json">予約リスト</a> ·
    <a href="examples">サンプル</a> ·
    <a href="tests/vectors.json">適合テスト</a> ·
    <a href="CHANGELOG.md">変更履歴</a>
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

## なぜappfiles.jsonを作ったか

バックアップ、移行、クリーンアップ、アンインストールのどのツールも、どのファイルがどのアプリのものか、消して問題ないかを推測に頼っています。現状で最も近い仕組みはHomebrewの`zap`リストですが、macOS専用で1アプリずつ手書きされており、キャッシュもチャット履歴も同じ扱いです。

正解を知っているのはアプリを作った本人です。`appfiles.json`を使えば、開発者がパッケージ内に1度書くだけで、macOS、Windows、Linuxに対応し、あらゆるツールが同じ情報を読めます。

## 使い方

**アプリを開発している場合**、Coding Agentに次の指示を出すだけです：

```text
Read https://raw.githubusercontent.com/tw93/appfiles/main/appfiles.md and add appfiles.json to this app.
```

Agentがソースコードを読み、フレームワークが自動生成するパスを補い、実際にアプリを起動して差分を確認したうえでパッケージに同梱します。Electron、Tauri、Swift、Go、.NET、WinUI、Qt、Flutter、C++をカバーしています。

**アプリを読み取るツールを作っている場合**、[仕様書 第9節](SPEC.md#9-readers)にルールがあります。最初の原則は明確です。このファイルは対象アプリ自身が書いたものなので、候補パスやラベルの追加には使えますが、ツール側の安全制限を緩めることは一切できません。

[`reserved.json`](reserved.json)、[`tests/vectors.json`](tests/vectors.json)（291件の適合テスト）、[`tests/selection.json`](tests/selection.json)（72件のデフォルト選択ケース）はいずれも純粋なデータです。SwiftやC#などどの言語でリーダーを実装しても、同じ予約リストと同じテストを通せます。

**ファイルの検証やアプリの確認をしたい場合**、クローンも依存パッケージのインストールも不要です（Node 18以上）：

```bash
npx github:tw93/appfiles appfiles.json
npx github:tw93/appfiles /Applications/Example.app
```

ファイルを渡すと構文とルールを検証します。`.app`を渡すとリファレンスリーダーとして動作し、パッケージの識別子と照合して不正な項目を除外したうえで、残りのパスが存在するか、デフォルトで未選択にすべきかを表示します。識別子の確認にはmacOSの`plutil`を使います。フォルダを渡した場合は識別子チェックを省いて同様に表示します。読み取り専用のためシンボリックリンクの追跡やワイルドカード展開は行いません。実際に削除を行うツールは、先にその2つを処理する必要があります。

## フォーマット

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

種別は7つあり、失ってはいけないものから自動再生成されるものまで順に並んでいます。2つに当てはまる場合は上位を選びます。

| 種別 | 意味 |
|---|---|
| `user` | ユーザーが意図して置いたファイル |
| `component` | パッケージ外に配置されるコード（ヘルパーやプラグインなど） |
| `data` | 消すと失われる、または復元が難しいデータ |
| `config` | 設定 |
| `state` | 消えても支障ないウィンドウやセッション状態 |
| `log` | ログとクラッシュレポート |
| `cache` | アプリが自動で再生成するキャッシュ |

## 設計方針

- **記述のみ、実行しない**：スクリプトもコマンドも持たないため、読むだけで何かが実行されることはありません
- **デフォルトで信用しない**：悪意あるファイルが別アプリのフォルダを指定したり、データベースをキャッシュと偽ったりする前提で設計しています。リーダーはパッケージ識別子を照合し、アプリに紐づくパスだけをデフォルト選択の対象にし、独自の保護を維持します。さらに[共通の予約リスト](reserved.json)で鍵、メール、システムファイルを拒否します
- **配置場所を固定**：macOSは`Contents/Resources/appfiles.json`、Windowsはexeと同じ場所。ツールは1か所だけ確認すればよく、外部インデックスは不要です
- **1ファイルで全プラットフォーム対応**：3つのOS向けに配布するアプリでも管理は1ファイルで済みます
- **Agentが書き、実起動で検証する**：ソースに現れないファイルをフレームワークが作ることが多いため、最後に必ず実起動して差分を確認します

## 既存の仕組みとの違い

| 既存の仕組み | 何をするか | 残る課題 |
|---|---|---|
| [Homebrew `zap`](https://docs.brew.sh/Cask-Cookbook#stanza-zap) | 第三者がcaskごとに削除パスを手書き | Homebrew専用で、各パスが何なのか分からない |
| [Mackup](https://github.com/lra/mackup) | バックアップ用の設定ファイル一覧をコミュニティで管理 | 設定のみ対象で、ツールごとに別管理 |
| [BleachBit CleanerML](https://github.com/bleachbit/bleachbit)、[Winapp2](https://github.com/MoscaDotTo/Winapp2) | アプリごとのクリーニングルールをコミュニティで管理 | 「何を消すか」の記述であり、「何を残すか」の宣言ではない |
| [Androidバックアップルール](https://developer.android.com/identity/data/autobackup) | アプリ自身がバックアップ対象を宣言 | Android専用かつバックアップ用途のみ |
| [AppStream](https://www.freedesktop.org/software/appstream/docs/) | ソフトウェアセンター向けにアプリ情報を記述 | 名前やリリース情報のみで、生成ファイルは扱わない |
| [XDG Base Directory](https://specifications.freedesktop.org/basedir-spec/latest/) | 種別ごとの配置ルールを規定 | 規約にとどまり、個別アプリの実際のパスは分からない |
| サンドボックス（Macコンテナ、MSIX、Flatpak） | OSがアプリの専用領域を把握 | サンドボックス外や他所への書き込みは把握できない |

`appfiles.json`はアプリ開発者自身が書き、パッケージに同梱して3つのOSに対応します。処置ではなく「そのパスが何か」を記述するため、バックアップツールとアンインストーラーが同じファイルを利用できます。

## 導入アプリ

Kaku、MiaoYan、Mole、Pake、Yadoはすでにリリース版パッケージに同梱しています。Mole CLIもソースに追加済みで、次回ビルドから含まれます：

| アプリ | プラットフォーム | ファイル |
|---|---|---|
| [Kaku](https://github.com/tw93/Kaku) | macOS | [`appfiles.json`](https://github.com/tw93/Kaku/blob/main/assets/macos/Kaku.app/Contents/Resources/appfiles.json) |
| [MiaoYan](https://github.com/tw93/MiaoYan) | macOS | [`appfiles.json`](https://github.com/tw93/MiaoYan/blob/main/Resources/appfiles.json) |
| [Mole](https://mole.fit) | macOS、Windows | パッケージ内に同梱 |
| [Mole CLI](https://github.com/tw93/Mole) | macOS、Windows、Linux | [`appfiles.json`](https://github.com/tw93/Mole/blob/main/appfiles.json) |
| [Pake](https://pake.run) | macOS、Windows、Linux | パッケージ内に同梱 |
| [Yado](https://yado.house) | macOS | パッケージ内に同梱 |

これらのMacアプリをインストール済みであれば、`npx github:tw93/appfiles /Applications/Mole.app`でそのまま結果を確認できます。

自分のアプリにも追加したら、issueやPRで知らせていただければこの表に追加します。本番リーダーはまだありません。`spec: 0`が落ち着いた段階でMoleが最初の実装になる予定なので、表現できないケースがあれば今のうちに共有してもらえると助かります。

## 現在の検証状況

`spec: 0`はドラフトであり、仕様はまだ変わる可能性があります。これまでの検証結果：

- **ブラインドテスト**：手順書だけを渡したCoding Agentが第1回で既知73パス中61件、手順修正後の第2回（新規10アプリ）で61パス中52件を検出しました。第2回の未検出9件はいずれも旧バージョンの残骸とみられます
- **macOS実起動**：テスト機でKaku、MiaoYan、Mole、Pakeを未ログインで起動・終了し、自社名で作成された46パスすべてがカバーされていることを確認しました（既存の環境でありクリーンプロファイルではありません）
- **macOS空のホームディレクトリ**：`HOME`を空フォルダに向けてYadoと未公開のMacアプリ1本を起動・正常終了し、作成されたフォルダすべてが一致しました。環境設定とウィンドウ状態はここには書き出されないため、この2種別は未検証です
- **Windows**：Windows 11でテストとリファレンスリーダーを実行。長期利用環境でMoleの当時の6パスすべてを確認済みですが、クリーン環境での検証は未実施です
- **Linux**：Debian上のXvfbで空のホームを使ってPake Linux版を実行し、生成された1ファイルが一致しました。実デスクトップでの確認はまだのため、Linuxセクションはドラフト扱いです

また、Homebrew `zap`リストの全21,544ユニークパス（計21,688エントリ）に対してパスルールを実行し、Appleの最近使った項目フォルダ内にあるサードパーティファイルを誤って拒否する問題を発見・修正しました。旧ルールで許容されていたうち19件（Apple専用フォルダ15件、共有フォルダ全体4件）は意図的に拒否しています。見つかった課題は[変更履歴](CHANGELOG.md)に記録しています。表現できないケースがあれば[issue](https://github.com/tw93/appfiles/issues)を立ててください。

## 背景

私はmacOS・Windows向けクリーナーの[Mole](https://github.com/tw93/Mole)を開発しています。アンインストール機能を仕上げるためにmacOSで900本、Windowsで508本、合計1,400本以上のアプリを実機検証しました。どのアプリもファイルの置き方がばらばらで、アプリ自身が場所と種別を明示できる形式が欲しいと考えたのがきっかけです。

こうした仕様が広まりにくい理由は2つあります。新しい形式を学んで手で保守したい開発者はいないこと、そして自分のアプリの中に「アンインストール」という言葉を置きたくないことです。そこで、各パスの性質だけを書く中立な設計にし、作成手順もCoding Agent向けに書きました。Agentがソースを読み、起動して照合し、1コマンドで検証できます。

すぐ広まるとは思っていないので、まず自分のアプリから入れ始め、最初のリーダーを実装する前にドラフトとして公開しました。

## License

MIT License。利用も[コントリビュート](CONTRIBUTING.md)も歓迎します。
