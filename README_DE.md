<p align="right"><a href="README.md">English</a> · <a href="README_CN.md">中文</a> · <a href="README_TW.md">繁體</a> · <a href="README_JA.md">日本語</a> · <a href="README_KR.md">한국어</a> · <b>Deutsch</b> · <a href="README_FR.md">Français</a></p>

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
  <p><b>Eine offene Spezifikation dafür, welche Dateien eine App auf deinem Rechner hinterlässt und was jede davon ist.</b></p>
  <p>
    <a href="SPEC.md">Spezifikation</a> ·
    <a href="appfiles.md">Agent-Schritte</a> ·
    <a href="appfiles.schema.json">Schema</a> ·
    <a href="reserved.json">Reservierte Namen</a> ·
    <a href="examples">Beispiele</a> ·
    <a href="tests/vectors.json">Konformitätstests</a> ·
    <a href="CHANGELOG.md">Changelog</a>
  </p>
  <a href="SPEC.md"><img src="https://img.shields.io/badge/spec-0%20draft-555?style=flat-square" alt="Spec 0, Entwurf"></a>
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

## Warum

Jedes Backup-, Migrations-, Bereinigungs- und Deinstallations-Tool rät heute, welche Dateien zu einer App gehören und ob ihr Verlust wehtut. Am nächsten kommt noch Homebrews `zap`-Liste, handgeschrieben App für App, nur für macOS, und darin sehen Cache und Chatverlauf identisch aus.

Die Antwort kennen die Leute, die die App entwickelt haben. Mit `appfiles.json` schreiben sie es einmal direkt ins Paket, für macOS, Windows und Linux, und jedes Tool kann es lesen.

## Loslegen

**Wenn du eine App entwickelst**, sag deinem Coding Agent einfach:

```text
Read https://raw.githubusercontent.com/tw93/appfiles/main/appfiles.md and add appfiles.json to this app.
```

Er liest deinen Quellcode, ergänzt Pfade, die dein Framework von selbst anlegt, startet die App zum Abgleich und packt die Datei ins Paket. Electron, Tauri, Swift, Go, .NET, WinUI, Qt, Flutter und C++ sind abgedeckt.

**Wenn du ein Tool baust, das Apps liest**, stehen die Regeln in [Abschnitt 9 der Spezifikation](SPEC.md#9-readers). Die erste Regel: Die Datei stammt von der App selbst. Sie darf Kandidaten und Labels ergänzen, aber niemals erweitern, was dein Tool anfassen darf.

[`reserved.json`](reserved.json), [`tests/vectors.json`](tests/vectors.json) (291 Konformitätsfälle) und [`tests/selection.json`](tests/selection.json) (72 Standardauswahl-Fälle) sind reine Daten, sodass ein Reader in Swift, C# oder jeder anderen Sprache dieselbe Liste nutzt und dieselben Tests besteht.

**Wenn du einfach eine Datei prüfen oder eine App inspizieren willst**, brauchst du weder Clone noch Abhängigkeiten, nur Node 18 oder neuer:

```bash
npx github:tw93/appfiles appfiles.json
npx github:tw93/appfiles /Applications/Example.app
```

Mit einer Datei validiert es das Format. Mit einer App läuft es als Referenz-Reader: Es prüft die Identität gegen das Paket, lehnt ungültige Einträge ab und listet den Rest mit Status auf diesem Rechner. Die Identitätsprüfung braucht macOS (`plutil`). Mit einem Ordner läuft derselbe Check ohne Identitätsprüfung. Das Tool ist strikt lesend, folgt keinen Symlinks und expandiert keine Wildcards. Ein Tool, das löscht, muss beides vorher selbst prüfen.

## Das Format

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

Sieben Arten, geordnet von unersetzlich bis automatisch neu erstellt. Wenn zwei passen, gewinnt die weiter oben stehende.

| Art | Bedeutung |
|---|---|
| `user` | Dateien, die der Nutzer bewusst dort abgelegt hat |
| `component` | Code außerhalb des Pakets, etwa Helfer und Plug-ins |
| `data` | Verloren oder schwer wiederherzustellen, wenn gelöscht |
| `config` | Einstellungen |
| `state` | Fenster- und Sitzungszustand |
| `log` | Protokolle und Absturzberichte |
| `cache` | Wird automatisch neu aufgebaut |

## Design

- **Nur beschreibend**: Keine Skripte und keine Befehle, das Lesen führt niemals etwas aus
- **Standardmäßig nicht vertrauenswürdig**: Eine bösartige Datei könnte den Ordner einer anderen App nennen oder eine Datenbank als Cache ausgeben. Reader prüfen deshalb die Paketidentität, wählen standardmäßig nur eindeutig zugeordnete Pfade vor, behalten ihre eigenen Schutzregeln und blockieren über [die gemeinsame Liste](reserved.json) Schlüssel, Mails und Systemdateien
- **Ein fester Ort**: `Contents/Resources/appfiles.json` auf dem Mac, neben der `.exe` unter Windows. Ein Tool prüft genau einen Pfad ohne zentralen Index
- **Eine Datei für alle Plattformen**: Eine App für drei Systeme pflegt genau eine Quelle
- **Von Agents geschrieben, im Lauf geprüft**: Frameworks schreiben Dateien, die im Quellcode nie vorkommen, daher enden die Schritte mit einem echten Testlauf und Vergleich

## Unterschied zu bestehenden Ansätzen

| Bestehend | Was es macht | Was offen bleibt |
|---|---|---|
| [Homebrew `zap`](https://docs.brew.sh/Cask-Cookbook#stanza-zap) | Von anderen gepflegte Löschlisten pro Cask | Nur Homebrew, und ohne Angabe, was jeder Pfad ist |
| [Mackup](https://github.com/lra/mackup) | Community-Liste von Konfigurationsdateien fürs Backup | Nur Einstellungen, und jedes Tool pflegt seine eigene Liste |
| [BleachBit CleanerML](https://github.com/bleachbit/bleachbit), [Winapp2](https://github.com/MoscaDotTo/Winapp2) | Community-Bereinigungsregeln pro App | Beschreibt, was gelöscht werden soll, nicht was die App ablegt |
| [Android Backup Rules](https://developer.android.com/identity/data/autobackup) | Die App beschreibt, was gesichert wird | Nur Android und nur für Backups |
| [AppStream](https://www.freedesktop.org/software/appstream/docs/) | Die App beschreibt sich für Software-Center | Namen und Releases, nicht die hinterlassenen Dateien |
| [XDG Base Directory](https://specifications.freedesktop.org/basedir-spec/latest/) | Konvention, wohin welcher Dateityp gehört | Keine Auskunft, welche konkreten Ordner eine App nutzt |
| Sandboxes (Mac-Container, MSIX, Flatpak) | Das System kennt den privaten Ordner der App | Nichts für Apps außerhalb oder für Dateien an anderen Orten |

`appfiles.json` wird vom Hersteller selbst geschrieben, liegt im Paket, deckt drei Plattformen ab und beschreibt, was jeder Pfad ist, statt was damit zu tun ist. So lesen Backup-Tool und Uninstaller dieselbe Datei.

## Wer es ausliefert

Kaku, MiaoYan, Mole, Pake und Yado liefern die Datei bereits in ihren veröffentlichten Paketen aus, und die Mole CLI enthält sie im Quellcode für den nächsten Build:

| App | Plattformen | Datei |
|---|---|---|
| [Kaku](https://github.com/tw93/Kaku) | macOS | [`appfiles.json`](https://github.com/tw93/Kaku/blob/main/assets/macos/Kaku.app/Contents/Resources/appfiles.json) |
| [MiaoYan](https://github.com/tw93/MiaoYan) | macOS | [`appfiles.json`](https://github.com/tw93/MiaoYan/blob/main/Resources/appfiles.json) |
| [Mole](https://mole.fit) | macOS, Windows | Im App-Paket |
| [Mole CLI](https://github.com/tw93/Mole) | macOS, Windows, Linux | [`appfiles.json`](https://github.com/tw93/Mole/blob/main/appfiles.json) |
| [Pake](https://pake.run) | macOS, Windows, Linux | Im App-Paket |
| [Yado](https://yado.house) | macOS | Im App-Paket |

Wenn eine dieser Mac-Apps bei dir installiert ist, kannst du sie direkt mit `npx github:tw93/appfiles /Applications/Mole.app` prüfen.

In deiner App ergänzt? Öffne ein Issue oder einen PR, dann nehme ich sie in die Tabelle auf. Noch liest kein Tool das Format produktiv; Mole soll der erste Reader werden, sobald `spec: 0` steht. Jetzt ist der beste Zeitpunkt, fehlende Fälle zu melden.

## Status

`spec: 0` ist ein Entwurf und kann sich noch ändern. Bisherige Prüfungen:

- **Blindtests**: Coding Agents fanden nur mit den Schritten 61 von 73 bekannten Pfaden in Runde 1 und nach Korrekturen 52 von 61 bei zehn neuen Apps in Runde 2. Die neun fehlenden Einträge wirken wie Altlasten älterer Versionen
- **Echte Läufe unter macOS**: Kaku, MiaoYan, Mole und Pake wurden auf einem Test-Mac ohne Anmeldung geöffnet und beendet; alle 46 unter eigenem Namen geschriebenen Pfade waren abgedeckt (kein sauberes Profil)
- **Frisches Home-Verzeichnis unter macOS**: Yado und eine unveröffentlichte Mac-App liefen mit leerem `HOME` ohne Anmeldung und wurden regulär beendet; alle dort angelegten Ordner waren abgedeckt. Einstellungen und Fensterzustand wurden dort nicht geschrieben
- **Windows**: Tests und Referenz-Reader liefen unter Windows 11. Alle damals sechs Pfade von Mole passten auf einer lange genutzten Installation, ein sauberer Testlauf steht noch aus
- **Linux**: Der Linux-Build von Pake lief unter Debian mit Xvfb und leerem Home-Verzeichnis; die eine erzeugte Datei war abgedeckt. Auf einem echten Desktop noch ungeprüft, daher bleibt dieser Teil Entwurf

Die Pfadregeln liefen zudem gegen alle 21.544 eindeutigen Pfade (21.688 Einträge) in Homebrews `zap`-Listen und verhinderten so, dass Drittanbieter-Dateien in Apples Ordner für zuletzt benutzte Dokumente abgelehnt wurden. 19 zuvor akzeptierte Pfade werden nun bewusst abgelehnt (15 in Apple-eigenen Ordnern, 4 ganze geteilte Ordner). Alle Befunde stehen im [Changelog](CHANGELOG.md). Kann das Format etwas nicht ausdrücken? Bitte [ein Issue öffnen](https://github.com/tw93/appfiles/issues).

## Hintergrund

Ich entwickle [Mole](https://github.com/tw93/Mole), ein Bereinigungstool für Mac und Windows. Um den Uninstaller sauber hinzubekommen, habe ich über 1.400 Apps auf macOS und Windows getestet (900 auf dem Mac, 508 unter Windows). Jede legt ihre Dateien anders ab, also wollte ich ein Format, mit dem Apps selbst sagen können, wo ihre Dateien liegen und was sie sind.

Solche Formate scheitern meistens daran, dass niemand eine weitere Spezifikation lernen und von Hand pflegen will und niemand das Wort Deinstallation in seiner App stehen haben möchte. Deshalb beschreibt die Datei nur, was jeder Pfad ist, und die Anleitung richtet sich direkt an Coding Agents: Quellcode lesen, App zum Vergleich laufen lassen, mit einem Befehl validieren.

Ich rechne nicht mit schneller Verbreitung, also habe ich bei meinen eigenen Apps angefangen und den Entwurf vor dem ersten produktiven Reader geöffnet.

## License

MIT-Lizenz. Nutzung und [Beiträge](CONTRIBUTING.md) sind willkommen.
