export const DEFAULT_LANG = 'en_US'
const dict = {
  'Web Interface': 0,
  'The web interface is ready': 1,
  'The web interface is not ready': 2,
  'Configure download cleanup rules.': 3,
  Connected: 4,
  'Check the local service and its API key.': 5,
  'Install or update the local service and start it first.': 6,
  'A conflicting connection already exists. Review it in the web interface.': 8,
  'Could not save the connection. Check the application logs.': 9,
  'Connect Radarr': 10,
  'Connect Sonarr': 11,
  'Connect qBittorrent': 12,
  'Test the local connection and add a disabled entry in Cleanuparr.': 13,
  'Enable local connection': 14,
  'Switch off to block access and keep the entry. Changes restart the service.': 15,
  'Connection tested. Review the entry in Cleanuparr before enabling it.': 16,
  'Local access disabled.': 17,
  'Provides access to the download queue.': 18,
  'Provides download client access.': 19,
  Username: 22,
  Password: 23,
  'Could not verify the local administrator account.': 28,
  'Could not create the account. Check the service logs.': 29,
  'Set Admin Password': 30,
  'Reset Admin Password': 31,
  'This replaces the current password and signs out existing sessions. The username and API keys stay unchanged.': 32,
  'This development build logs generated passwords. Use only for testing.': 33,
  'Generate a random password for the local administrator.': 34,
  'An account already exists. Run Reset Admin Password to continue.': 35,
  'Login Credentials': 36,
  'Save these credentials now. Start the service and sign in.': 37,
  'Set the admin password before starting the service.': 38,
} as const

export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
