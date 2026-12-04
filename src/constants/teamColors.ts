/**
 * Paddock's own colour palette for constructors, keyed by Jolpica constructorId.
 * These are UI accents chosen for this app, not official brand assets.
 */
const TEAM_COLORS: Record<string, string> = {
  mercedes: '#27F4D2',
  ferrari: '#E8002D',
  red_bull: '#3671C6',
  mclaren: '#FF8000',
  aston_martin: '#229971',
  alpine: '#0093CC',
  williams: '#64C4FF',
  rb: '#6692FF',
  sauber: '#52E252',
  audi: '#D4D4D8',
  haas: '#B6BABD',
  cadillac: '#C9A54C',
  alphatauri: '#5E8FAA',
  toro_rosso: '#469BFF',
  alfa: '#C92D4B',
  racing_point: '#F596C8',
  force_india: '#F596C8',
  renault: '#FFD800',
  lotus_f1: '#B8963C',
  manor: '#EF3E36',
  marussia: '#6E0000',
  virgin: '#CC0000',
  caterham: '#0B6E3B',
  hrt: '#B2945E',
  brawn: '#D7F205',
  toyota: '#CC1E1E',
  honda: '#E6E6E6',
  bmw_sauber: '#2F6FB5',
  super_aguri: '#B52025',
  spyker: '#F37021',
  midland: '#C8102E',
  jordan: '#F9D71C',
  jaguar: '#00563F',
  bar: '#C0C0C0',
  minardi: '#5C5C5C',
  prost: '#2B4EB5',
  stewart: '#E8E8E8',
  arrows: '#F28C28',
  benetton: '#00A651',
  tyrrell: '#1E3A8A',
  ligier: '#0055A4',
  lotus_racing: '#FFD200',
  team_lotus: '#FFD200',
  footwork: '#E04040',
  larrousse: '#3F51B5',
  march: '#E87722',
  leyton: '#4DB6AC',
  brabham: '#1B5E20',
  dallara: '#B71C1C',
  lola: '#FFFFFF',
  forti: '#FBC02D',
  pacific: '#283593',
  simtek: '#7B1FA2',
};

export const FALLBACK_TEAM_COLOR = '#8E8E99';

export function getTeamColor(constructorId: string | null | undefined): string {
  if (!constructorId) return FALLBACK_TEAM_COLOR;
  return TEAM_COLORS[constructorId] ?? FALLBACK_TEAM_COLOR;
}
