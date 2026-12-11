/**
 * Whether the visitor must be asked before analytics runs: EU, EEA and UK.
 * Guessed from the device time zone, so nothing is sent anywhere to find out.
 */
const EUROPE =
  'Amsterdam Athens Belfast Berlin Bratislava Brussels Bucharest Budapest Busingen Copenhagen Dublin ' +
  'Gibraltar Guernsey Helsinki Isle_of_Man Jersey Lisbon Ljubljana London Luxembourg Madrid Malta ' +
  'Mariehamn Nicosia Oslo Paris Prague Riga Rome Sofia Stockholm Tallinn Vaduz Vienna Vilnius Warsaw Zagreb';

const ZONES = new Set([
  ...EUROPE.split(' ').map((city) => `Europe/${city}`),
  // EU territory outside the Europe/ prefix, plus Iceland and Svalbard.
  'Africa/Ceuta', 'America/Cayenne', 'America/Guadeloupe', 'America/Marigot', 'America/Martinique',
  'Arctic/Longyearbyen', 'Asia/Famagusta', 'Asia/Nicosia', 'Atlantic/Azores', 'Atlantic/Canary',
  'Atlantic/Madeira', 'Atlantic/Reykjavik', 'Indian/Mayotte', 'Indian/Reunion',
]);

export function needsConsent(zone = Intl.DateTimeFormat().resolvedOptions().timeZone): boolean {
  // No usable zone (hidden by privacy settings): ask, to be safe.
  if (!zone || zone === 'UTC' || zone.startsWith('Etc/')) return true;
  return ZONES.has(zone);
}
