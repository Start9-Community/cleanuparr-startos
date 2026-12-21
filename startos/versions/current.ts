import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.11.3:0',
  releaseNotes: {
    en_US:
      'Initial release for StartOS. Connect Radarr, Sonarr and qBittorrent from StartOS. New connections start disabled in Cleanuparr: turn on Dry Run before you enable them, and review the proposed removals.\n\n[Release notes](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.3)',
    es_ES:
      'Versión inicial para StartOS. Conecta Radarr, Sonarr y qBittorrent desde StartOS. Las conexiones nuevas empiezan desactivadas en Cleanuparr: activa Dry Run antes de habilitarlas y revisa las eliminaciones propuestas.\n\n[Notas de la versión](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.3)',
    de_DE:
      'Erstveröffentlichung für StartOS. Verbinde Radarr, Sonarr und qBittorrent über StartOS. Neue Verbindungen sind in Cleanuparr zunächst deaktiviert: Schalte Dry Run ein, bevor du sie aktivierst, und prüfe die vorgeschlagenen Löschungen.\n\n[Versionshinweise](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.3)',
    pl_PL:
      'Pierwsze wydanie dla StartOS. Połącz Radarr, Sonarr i qBittorrent w StartOS. Nowe połączenia są początkowo wyłączone w Cleanuparr: włącz Dry Run, zanim je aktywujesz, i sprawdź proponowane usunięcia.\n\n[Informacje o wydaniu](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.3)',
    fr_FR:
      'Version initiale pour StartOS. Connectez Radarr, Sonarr et qBittorrent depuis StartOS. Les nouvelles connexions sont désactivées au départ dans Cleanuparr : activez Dry Run avant de les activer et vérifiez les suppressions proposées.\n\n[Notes de version](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.3)',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
