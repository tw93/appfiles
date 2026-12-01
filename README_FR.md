<p align="right"><a href="README.md">English</a> · <a href="README_CN.md">中文</a> · <a href="README_TW.md">繁體</a> · <a href="README_JA.md">日本語</a> · <a href="README_KR.md">한국어</a> · <a href="README_DE.md">Deutsch</a> · <b>Français</b></p>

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
  <p><b>Une spécification ouverte pour décrire les fichiers qu'une app laisse sur votre machine, et la nature de chacun.</b></p>
  <p>
    <a href="SPEC.md">Spécification</a> ·
    <a href="appfiles.md">Étapes Agent</a> ·
    <a href="appfiles.schema.json">Schéma</a> ·
    <a href="reserved.json">Noms réservés</a> ·
    <a href="examples">Exemples</a> ·
    <a href="tests/vectors.json">Tests de conformité</a> ·
    <a href="CHANGELOG.md">Changelog</a>
  </p>
  <a href="SPEC.md"><img src="https://img.shields.io/badge/spec-0%20draft-555?style=flat-square" alt="Spec 0, brouillon"></a>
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

## Pourquoi

Chaque outil de sauvegarde, de migration, de nettoyage et de désinstallation devine quels fichiers appartiennent à quelle app, et s'il est grave de les perdre. Ce qui s'en rapproche le plus aujourd'hui, ce sont les listes `zap` de Homebrew, écrites à la main une app à la fois, uniquement sur Mac, où un cache et un historique de discussion se ressemblent trait pour trait.

Ceux qui connaissent la réponse sont les créateurs de l'app. `appfiles.json` leur permet de l'écrire une seule fois dans le paquet, pour macOS, Windows et Linux, afin que n'importe quel outil puisse le lire.

## Démarrer

**Si vous développez une app**, demandez simplement à votre coding agent :

```text
Read https://raw.githubusercontent.com/tw93/appfiles/main/appfiles.md and add appfiles.json to this app.
```

Il lit vos sources, ajoute les chemins écrits par votre framework, lance l'app pour comparer et place le fichier dans votre paquet. Electron, Tauri, Swift, Go, .NET, WinUI, Qt, Flutter et C++ sont couverts.

**Si vous développez un outil qui lit des apps**, les règles sont dans la [section 9 de la spécification](SPEC.md#9-readers). Première règle : le fichier vient de l'app qu'il décrit, il peut donc enrichir les candidats et les étiquettes, mais jamais élargir ce que votre outil a le droit de toucher.

[`reserved.json`](reserved.json), [`tests/vectors.json`](tests/vectors.json) (291 cas de conformité) et [`tests/selection.json`](tests/selection.json) (72 cas de sélection par défaut) sont des données brutes. Un lecteur écrit en Swift, C# ou tout autre langage utilise la même liste et passe les mêmes tests.

**Si vous voulez simplement vérifier un fichier ou inspecter une app**, inutile de cloner le dépôt ni d'installer de dépendances (Node 18 ou plus) :

```bash
npx github:tw93/appfiles appfiles.json
npx github:tw93/appfiles /Applications/Example.app
```

Donnez-lui un fichier pour le valider. Donnez-lui une app pour exécuter le lecteur de référence : il compare l'identité au paquet, rejette les entrées invalides et liste le reste en indiquant ce qui existe sur la machine. La vérification d'identité requiert macOS (`plutil`). Sur un dossier, la même vérification tourne sans contrôle d'identité. L'outil est en lecture seule, ne suit pas les liens symboliques et n'étend pas les jokers ; un outil qui supprime doit d'abord faire les deux.

## Le format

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

Sept types, classés de ce qu'il ne faut jamais perdre à ce qui se reconstruit tout seul. Quand deux conviennent, le plus haut l'emporte.

| Type | Signification |
|---|---|
| `user` | Fichiers placés là volontairement par l'utilisateur |
| `component` | Code installé hors du paquet, comme des helpers ou des plug-ins |
| `data` | Perdu ou difficile à récupérer si supprimé |
| `config` | Paramètres |
| `state` | État des fenêtres et des sessions |
| `log` | Journaux et rapports de plantage |
| `cache` | Reconstruit automatiquement |

## Principes de conception

- **Décrit sans exécuter** : aucun script, aucune commande, lire le fichier n'exécute jamais rien
- **Non fiable par défaut** : un fichier malveillant pourrait citer le dossier d'une autre app ou qualifier une base de données de cache. Les lecteurs vérifient donc son identité face au paquet, ne présélectionnent que ce qui est lié à l'app, conservent leurs propres protections et refusent clés, courriels et fichiers système via [une liste partagée](reserved.json)
- **Un emplacement fixe** : `Contents/Resources/appfiles.json` sur Mac, à côté de l'exe sur Windows. Un outil vérifie un seul chemin sans index central
- **Un fichier pour toutes les plateformes** : une app distribuée sur trois systèmes ne maintient qu'une source
- **Écrit par des agents, vérifié à l'exécution** : les frameworks créent des fichiers absents du code source, les étapes finissent donc par lancer l'app et comparer ce qu'elle a écrit

## Ce qui change par rapport à l'existant

| Existant | Ce qu'il fait | Ce qui reste ouvert |
|---|---|---|
| [Homebrew `zap`](https://docs.brew.sh/Cask-Cookbook#stanza-zap) | Listes de chemins à supprimer par cask, écrites par des tiers | Homebrew uniquement, sans préciser la nature de chaque chemin |
| [Mackup](https://github.com/lra/mackup) | Liste communautaire des réglages par app pour la sauvegarde | Réglages seulement, et chaque outil garde sa propre liste |
| [BleachBit CleanerML](https://github.com/bleachbit/bleachbit), [Winapp2](https://github.com/MoscaDotTo/Winapp2) | Règles communautaires de nettoyage par app | Décrit quoi supprimer, pas ce que l'app conserve |
| [Règles de sauvegarde Android](https://developer.android.com/identity/data/autobackup) | L'app indique quoi sauvegarder | Android uniquement, et seulement pour la sauvegarde |
| [AppStream](https://www.freedesktop.org/software/appstream/docs/) | L'app se décrit aux logithèques | Noms et versions, pas les fichiers créés |
| [XDG Base Directory](https://specifications.freedesktop.org/basedir-spec/latest/) | Convention sur l'emplacement de chaque type de fichier | Aucune indication des dossiers précis d'une app donnée |
| Bacs à sable (conteneurs Mac, MSIX, Flatpak) | Le système connaît le dossier privé de l'app | Rien pour les apps hors bac à sable ni pour ce qu'elles écrivent ailleurs |

`appfiles.json` est écrit par l'auteur de l'app, livré dans le paquet, couvre trois plateformes et dit ce qu'est chaque chemin plutôt que quoi en faire, afin qu'un outil de sauvegarde et un désinstalleur lisent le même fichier.

## Qui l'embarque

Kaku, MiaoYan, Mole, Pake et Yado livrent déjà le fichier dans leurs paquets publiés, et Mole CLI l'intègre dans ses sources pour sa prochaine version :

| App | Plateformes | Fichier |
|---|---|---|
| [Kaku](https://github.com/tw93/Kaku) | macOS | [`appfiles.json`](https://github.com/tw93/Kaku/blob/main/assets/macos/Kaku.app/Contents/Resources/appfiles.json) |
| [MiaoYan](https://github.com/tw93/MiaoYan) | macOS | [`appfiles.json`](https://github.com/tw93/MiaoYan/blob/main/Resources/appfiles.json) |
| [Mole](https://mole.fit) | macOS, Windows | Dans le paquet de l'app |
| [Mole CLI](https://github.com/tw93/Mole) | macOS, Windows, Linux | [`appfiles.json`](https://github.com/tw93/Mole/blob/main/appfiles.json) |
| [Pake](https://pake.run) | macOS, Windows, Linux | Dans le paquet de l'app |
| [Yado](https://yado.house) | macOS | Dans le paquet de l'app |

Si l'une de ces apps Mac est installée chez vous, vous pouvez l'inspecter directement avec `npx github:tw93/appfiles /Applications/Mole.app`.

Vous l'avez ajouté à votre app ? Ouvrez une issue ou une PR et je l'ajouterai au tableau. Aucun outil ne lit encore le format en production ; Mole doit devenir le premier lecteur une fois `spec: 0` stabilisé, c'est donc le bon moment pour signaler tout ce que le format ne sait pas encore exprimer.

## État actuel

`spec: 0` est un brouillon qui peut encore évoluer. Vérifications menées jusqu'ici :

- **Tests à l'aveugle** : des coding agents munis uniquement des étapes ont trouvé 61 des 73 chemins connus au premier tour, puis 52 sur 61 sur dix nouvelles apps au second après ajustement. Les neuf manquants semblent être des restes d'anciennes versions
- **Exécutions réelles sur macOS** : Kaku, MiaoYan, Mole et Pake ont été ouverts puis quittés sans connexion sur un Mac de test ; les 46 chemins écrits sous leur nom étaient tous couverts (profil déjà utilisé)
- **Dossier personnel vide sur macOS** : Yado et une app Mac non publiée ont été lancés avec `HOME` pointant vers un dossier vide puis quittés normalement ; tous les dossiers créés y figuraient. Préférences et état des fenêtres n'y sont pas écrits
- **Windows** : tests et lecteur de référence exécutés sur Windows 11. Les six chemins alors déclarés par Mole correspondaient sur une installation ancienne, sans essai sur profil vierge
- **Linux** : le build Linux de Pake a tourné sous Xvfb sur Debian avec un dossier vide ; le fichier créé était couvert. Pas encore vérifié sur un vrai bureau, cette section reste à l'état de brouillon

Les règles de chemins ont aussi été passées sur les 21 544 chemins uniques (21 688 entrées) des listes `zap` de Homebrew, ce qui a évité de bloquer les fichiers tiers dans le dossier des documents récents d'Apple. 19 chemins acceptés auparavant sont désormais volontairement refusés (15 dans les dossiers propres d'Apple, 4 dossiers partagés entiers). Les écarts trouvés figurent dans le [changelog](CHANGELOG.md). Un cas impossible à décrire ? Merci d'[ouvrir une issue](https://github.com/tw93/appfiles/issues).

## Contexte

Je développe [Mole](https://github.com/tw93/Mole), un outil de nettoyage pour Mac et Windows. Pour rendre sa désinstallation fiable, j'ai testé plus de 1 400 apps sur macOS et Windows (900 sur Mac, 508 sur Windows). Chacune range ses fichiers différemment, j'ai donc voulu un format permettant à l'app de déclarer elle-même où sont ses fichiers et ce qu'ils sont.

Ce genre de spécification s'enlise souvent parce que personne ne veut apprendre un format de plus et le maintenir à la main, ni voir le mot désinstallation dans son app. Le fichier se contente donc de décrire la nature de chaque chemin, et les étapes s'adressent aux coding agents : l'agent lit le code, lance l'app pour comparer et valide le résultat en une commande.

Je ne m'attends pas à une adoption immédiate, j'ai donc commencé par mes propres apps et ouvert le brouillon avant de brancher le premier lecteur.

## License

Licence MIT. N'hésitez pas à l'utiliser et à [contribuer](CONTRIBUTING.md).
