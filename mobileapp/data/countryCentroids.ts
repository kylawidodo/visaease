export interface LatLng {
  latitude: number;
  longitude: number;
}

/**
 * Approximate geographic centroid (decimal degrees) for every destination
 * country, keyed by LOWERCASE ISO code. Longitude is negative for west.
 */
export const COUNTRY_CENTROIDS: Record<string, LatLng> = {
  ad: { latitude: 42.5, longitude: 1.52 }, // Andorra
  af: { latitude: 33.93, longitude: 67.71 }, // Afghanistan
  ai: { latitude: 18.22, longitude: -63.07 }, // Anguilla
  am: { latitude: 40.07, longitude: 45.04 }, // Armenia
  ao: { latitude: -11.2, longitude: 17.87 }, // Angola
  ar: { latitude: -38.42, longitude: -63.62 }, // Argentina
  as: { latitude: -14.27, longitude: -170.13 }, // American Samoa
  at: { latitude: 47.52, longitude: 14.55 }, // Austria
  aw: { latitude: 12.52, longitude: -69.97 }, // Aruba
  az: { latitude: 40.14, longitude: 47.58 }, // Azerbaijan
  ba: { latitude: 43.92, longitude: 17.68 }, // Bosnia and Herzegovina
  bb: { latitude: 13.19, longitude: -59.54 }, // Barbados
  bd: { latitude: 23.68, longitude: 90.36 }, // Bangladesh
  be: { latitude: 50.5, longitude: 4.47 }, // Belgium
  bg: { latitude: 42.73, longitude: 25.49 }, // Bulgaria
  bi: { latitude: -3.37, longitude: 29.92 }, // Burundi
  bn: { latitude: 4.54, longitude: 114.73 }, // Brunei
  bo: { latitude: -16.29, longitude: -63.59 }, // Bolivia
  br: { latitude: -14.24, longitude: -51.93 }, // Brazil
  by: { latitude: 53.71, longitude: 27.95 }, // Belarus
  bz: { latitude: 17.19, longitude: -88.5 }, // Belize
  cd: { latitude: -4.04, longitude: 21.76 }, // DR Congo
  cf: { latitude: 6.61, longitude: 20.94 }, // Central African Republic
  cg: { latitude: -0.66, longitude: 14.98 }, // Congo (Republic)
  cl: { latitude: -35.68, longitude: -71.54 }, // Chile
  cn: { latitude: 35.86, longitude: 104.2 }, // China
  co: { latitude: 4.57, longitude: -74.3 }, // Colombia
  cr: { latitude: 9.75, longitude: -83.75 }, // Costa Rica
  cu: { latitude: 21.52, longitude: -77.78 }, // Cuba
  cv: { latitude: 16.0, longitude: -24.01 }, // Cape Verde
  cw: { latitude: 12.17, longitude: -68.99 }, // Curacao
  cy: { latitude: 35.13, longitude: 33.43 }, // Cyprus
  cz: { latitude: 49.82, longitude: 15.47 }, // Czech Republic
  dk: { latitude: 56.26, longitude: 9.5 }, // Denmark
  dm: { latitude: 15.41, longitude: -61.37 }, // Dominica
  do: { latitude: 18.74, longitude: -70.16 }, // Dominican Republic
  dz: { latitude: 28.03, longitude: 1.66 }, // Algeria
  ec: { latitude: -1.83, longitude: -78.18 }, // Ecuador
  ee: { latitude: 58.6, longitude: 25.01 }, // Estonia
  eg: { latitude: 26.82, longitude: 30.8 }, // Egypt
  er: { latitude: 15.18, longitude: 39.78 }, // Eritrea
  fi: { latitude: 61.92, longitude: 25.75 }, // Finland
  fj: { latitude: -17.71, longitude: 178.07 }, // Fiji
  fk: { latitude: -51.8, longitude: -59.52 }, // Falkland Islands
  fm: { latitude: 6.89, longitude: 158.21 }, // Micronesia
  fo: { latitude: 61.89, longitude: -6.91 }, // Faroe Islands
  fr: { latitude: 46.6, longitude: 2.21 }, // France
  gm: { latitude: 13.44, longitude: -15.31 }, // Gambia
  gy: { latitude: 4.86, longitude: -58.93 }, // Guyana
  hk: { latitude: 22.32, longitude: 114.17 }, // Hong Kong
  hr: { latitude: 45.1, longitude: 15.2 }, // Croatia
  ht: { latitude: 18.97, longitude: -72.29 }, // Haiti
  ir: { latitude: 32.43, longitude: 53.69 }, // Iran
  kh: { latitude: 12.57, longitude: 104.99 }, // Cambodia
  ki: { latitude: 1.42, longitude: 173.0 }, // Kiribati
  km: { latitude: -11.65, longitude: 43.33 }, // Comoros
  kn: { latitude: 17.36, longitude: -62.78 }, // Saint Kitts and Nevis
  ky: { latitude: 19.31, longitude: -81.25 }, // Cayman Islands
  kz: { latitude: 48.02, longitude: 66.92 }, // Kazakhstan
  la: { latitude: 19.86, longitude: 102.5 }, // Laos
  ma: { latitude: 31.79, longitude: -7.09 }, // Morocco
  ml: { latitude: 17.57, longitude: -4.0 }, // Mali
  mm: { latitude: 21.91, longitude: 95.96 }, // Myanmar
  mo: { latitude: 22.2, longitude: 113.55 }, // Macau
  my: { latitude: 4.21, longitude: 108.0 }, // Malaysia
  na: { latitude: -22.96, longitude: 18.49 }, // Namibia
  nl: { latitude: 52.13, longitude: 5.29 }, // Netherlands
  pe: { latitude: -9.19, longitude: -75.02 }, // Peru
  ph: { latitude: 12.88, longitude: 121.77 }, // Philippines
  ps: { latitude: 31.95, longitude: 35.23 }, // Palestine
  rs: { latitude: 44.02, longitude: 21.01 }, // Serbia
  rw: { latitude: -1.94, longitude: 29.87 }, // Rwanda
  sg: { latitude: 1.35, longitude: 103.82 }, // Singapore
  sr: { latitude: 3.92, longitude: -56.03 }, // Suriname
  sz: { latitude: -26.52, longitude: 31.47 }, // Eswatini
  td: { latitude: 15.45, longitude: 18.73 }, // Chad
  th: { latitude: 15.0, longitude: 101.0 }, // Thailand
  tj: { latitude: 38.86, longitude: 71.28 }, // Tajikistan
  tl: { latitude: -8.87, longitude: 125.73 }, // Timor-Leste
  tn: { latitude: 33.89, longitude: 9.54 }, // Tunisia
  tr: { latitude: 38.96, longitude: 35.24 }, // Turkey
  uz: { latitude: 41.38, longitude: 64.59 }, // Uzbekistan
  vc: { latitude: 12.98, longitude: -61.29 }, // Saint Vincent and the Grenadines
  ve: { latitude: 6.42, longitude: -66.59 }, // Venezuela
  vn: { latitude: 14.06, longitude: 108.28 }, // Vietnam
};

/** Look up a centroid by ISO code (case-insensitive). Returns undefined if unknown. */
export function getCentroid(isoCode: string): LatLng | undefined {
  return COUNTRY_CENTROIDS[isoCode?.toLowerCase()];
}
