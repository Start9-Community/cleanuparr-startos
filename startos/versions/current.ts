import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.11.5:0',
  releaseNotes: {
    en_US: `Initial release for StartOS. Connect Radarr, Sonarr and qBittorrent from StartOS. New connections start disabled in Cleanuparr. Turn on Dry Run before enabling them and review the proposed removals.

Cleanuparr now supports email and webhook notifications. This update fixes high CPU usage with long job histories and closes an authentication bypass behind a proxy.

[Release notes for 2.11.4](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.4) · [2.11.5](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.5)`,
    es_ES: `Versión inicial para StartOS. Conecta Radarr, Sonarr y qBittorrent desde StartOS. Las conexiones nuevas están desactivadas en Cleanuparr. Activa Dry Run antes de habilitarlas y revisa las eliminaciones propuestas.

Cleanuparr ahora permite enviar notificaciones por correo electrónico y webhook. Esta actualización corrige el consumo excesivo de CPU cuando el historial de tareas es extenso e impide que se eluda la autenticación detrás de un proxy.

[Notas de la versión 2.11.4](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.4) · [2.11.5](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.5)`,
    de_DE: `Erstveröffentlichung für StartOS. Verbinde Radarr, Sonarr und qBittorrent über StartOS. Neue Verbindungen sind in Cleanuparr zunächst deaktiviert. Schalte vor dem Aktivieren Dry Run ein und prüfe die vorgeschlagenen Löschungen.

Cleanuparr kann jetzt Benachrichtigungen per E-Mail und Webhook senden. Das Update behebt die hohe CPU-Auslastung bei langen Aufgabenverläufen und verhindert, dass die Anmeldung hinter einem Proxy umgangen werden kann.

[Versionshinweise zu 2.11.4](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.4) · [2.11.5](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.5)`,
    pl_PL: `Pierwsze wydanie dla StartOS. Połącz Radarr, Sonarr i qBittorrent w StartOS. Nowe połączenia są początkowo wyłączone w Cleanuparr. Zanim je włączysz, włącz Dry Run i sprawdź proponowane usunięcia.

Cleanuparr może teraz wysyłać powiadomienia przez e-mail i webhooki. Aktualizacja usuwa przyczynę dużego obciążenia procesora przy długiej historii zadań i zapobiega obchodzeniu uwierzytelniania za serwerem proxy.

[Informacje o wydaniu 2.11.4](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.4) · [2.11.5](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.5)`,
    fr_FR: `Première version pour StartOS. Connectez Radarr, Sonarr et qBittorrent depuis StartOS. Les nouvelles connexions sont désactivées par défaut dans Cleanuparr. Activez Dry Run avant de les activer et vérifiez les suppressions proposées.

Cleanuparr peut désormais envoyer des notifications par e-mail et par webhook. Cette mise à jour corrige la surconsommation de processeur lorsque l’historique des tâches est volumineux et empêche le contournement de l’authentification derrière un proxy.

[Notes de version 2.11.4](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.4) · [2.11.5](https://github.com/Cleanuparr/Cleanuparr/releases/tag/v2.11.5)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
