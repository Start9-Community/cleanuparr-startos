import { sdk } from '../sdk'
import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.11.3:2',
  releaseNotes: {
    en_US:
      'Set Admin Password creates the admin login. Existing credentials are preserved. Connect Radarr, Sonarr or qBittorrent through StartOS without mounting your downloads. New entries start disabled in Cleanuparr. Turn on Dry Run before enabling them and review proposed removals.\n\n[Release notes](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.3)',
    es_ES:
      'Establecer contraseña de administrador crea la cuenta admin y conserva las credenciales existentes al actualizar. Conecta Radarr, Sonarr o qBittorrent desde StartOS sin montar tus descargas. Las nuevas conexiones están desactivadas en Cleanuparr. Activa Dry Run antes de habilitarlas y revisa las eliminaciones propuestas.\n\n[Notas de la versión](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.3)',
    de_DE:
      'Beim ersten Einrichten wird ein Passwort für admin erzeugt. Bestehende Zugangsdaten bleiben erhalten. Verbinde Radarr, Sonarr oder qBittorrent über StartOS, ohne den Download-Ordner einzubinden. Neue Einträge sind in Cleanuparr deaktiviert. Schalte zuerst Dry Run ein, aktiviere dann die Einträge und prüfe die vorgeschlagenen Löschungen.\n\n[Versionshinweise](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.3)',
    pl_PL:
      'Ustawienie hasła administratora tworzy konto admin. Istniejące dane logowania zostają zachowane. Połącz Radarr, Sonarr lub qBittorrent w StartOS bez montowania katalogu pobierania. Nowe wpisy w Cleanuparr są wyłączone. Przed ich włączeniem włącz Dry Run i sprawdź, co aplikacja proponuje usunąć.\n\n[Informacje o wydaniu](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.3)',
    fr_FR:
      'La configuration du mot de passe crée le compte admin. Les identifiants existants sont conservés. Connectez Radarr, Sonarr ou qBittorrent depuis StartOS sans monter le dossier des téléchargements. Les nouvelles entrées sont désactivées dans Cleanuparr. Activez Dry Run avant de les activer, puis vérifiez les suppressions proposées.\n\n[Notes de version](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.3)',
  },
  migrations: {
    up: async ({ effects }) => {
      await sdk.action.clearTask(
        effects,
        'cleanuparr:create-administrator-account',
        'cleanuparr:reset-administrator-password',
      )
    },
    down: IMPOSSIBLE,
  },
})
