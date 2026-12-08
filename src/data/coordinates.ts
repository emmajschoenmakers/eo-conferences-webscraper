// Map coordinates for the cities in data/conferences.yml, looked up once via
// OpenStreetMap Nominatim. Regenerate with `python3 scripts/refresh-coordinates.py`
// when the conference list gains a city that is not in here yet.

export interface Coords {
  lat: number;
  lng: number;
}

export const CITY_COORDS: Record<string, Coords> = {
  "abuja, nigeria": { lat: 9.0643, lng: 7.4893 },
  "amsterdam, netherlands": { lat: 52.3731, lng: 4.8925 },
  "beijing, china": { lat: 39.9057, lng: 116.3913 },
  "dakar, senegal": { lat: 14.6934, lng: -17.4479 },
  "darmstadt, germany": { lat: 49.8728, lng: 8.6512 },
  "denver, united states": { lat: 39.7392, lng: -104.9849 },
  "dublin, ireland": { lat: 53.3494, lng: -6.2606 },
  "edinburgh, united kingdom": { lat: 55.9533, lng: -3.1884 },
  "frascati, italy": { lat: 41.8082, lng: 12.6804 },
  "geneva, switzerland": { lat: 46.2018, lng: 6.1466 },
  "guatemala city, guatemala": { lat: 14.6416, lng: -90.5133 },
  "hiroshima, japan": { lat: 34.3917, lng: 132.4518 },
  "hyderabad, india": { lat: 17.3606, lng: 78.4741 },
  "hyytiälä, finland": { lat: 63.2114, lng: 23.6358 },
  "jena, germany": { lat: 50.9282, lng: 11.5879 },
  "leiden, the netherlands": { lat: 52.1595, lng: 4.4909 },
  "lisbon, portugal": { lat: 38.7078, lng: -9.1366 },
  "new delhi, india": { lat: 28.6139, lng: 77.209 },
  "noordwijk, netherlands": { lat: 52.2695, lng: 4.4797 },
  "paris, france": { lat: 48.8589, lng: 2.32 },
  "reading, united kingdom": { lat: 51.4564, lng: -0.9701 },
  "reykjavík, iceland": { lat: 64.146, lng: -21.9422 },
  "san francisco, usa": { lat: 37.7879, lng: -122.4075 },
  "sydney, australia": { lat: -33.8698, lng: 151.2083 },
  "texas, united states": { lat: 31.2639, lng: -98.5456 },
  "transinne, belgium": { lat: 50.0096, lng: 5.204 },
  "vienna, austria": { lat: 48.2084, lng: 16.3725 },
  "abuja": { lat: 9.0643, lng: 7.4893 },
  "amsterdam": { lat: 52.3731, lng: 4.8925 },
  "beijing": { lat: 39.9057, lng: 116.3913 },
  "dakar": { lat: 14.6934, lng: -17.4479 },
  "darmstadt": { lat: 49.8728, lng: 8.6512 },
  "denver": { lat: 39.7392, lng: -104.9849 },
  "dublin": { lat: 53.3494, lng: -6.2606 },
  "edinburgh": { lat: 55.9533, lng: -3.1884 },
  "frascati": { lat: 41.8082, lng: 12.6804 },
  "geneva": { lat: 46.2018, lng: 6.1466 },
  "guatemala city": { lat: 14.6416, lng: -90.5133 },
  "hiroshima": { lat: 34.3917, lng: 132.4518 },
  "hyderabad": { lat: 17.3606, lng: 78.4741 },
  "hyytiälä": { lat: 63.2114, lng: 23.6358 },
  "jena": { lat: 50.9282, lng: 11.5879 },
  "leiden": { lat: 52.1595, lng: 4.4909 },
  "lisbon": { lat: 38.7078, lng: -9.1366 },
  "new delhi": { lat: 28.6139, lng: 77.209 },
  "noordwijk": { lat: 52.2695, lng: 4.4797 },
  "paris": { lat: 48.8589, lng: 2.32 },
  "reading": { lat: 51.4564, lng: -0.9701 },
  "reykjavík": { lat: 64.146, lng: -21.9422 },
  "san francisco": { lat: 37.7879, lng: -122.4075 },
  "sydney": { lat: -33.8698, lng: 151.2083 },
  "texas": { lat: 31.2639, lng: -98.5456 },
  "transinne": { lat: 50.0096, lng: 5.204 },
  "vienna": { lat: 48.2084, lng: 16.3725 },
};

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/^the\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

const COUNTRY_ALIASES: Record<string, string> = {
  usa: "united states",
  "united states of america": "united states",
  uk: "united kingdom",
};

/** Find coordinates for a city/country pair from the conference list. */
export function lookupCoords(city: string, country: string): Coords | null {
  const c = normalize(city);
  const rawCountry = normalize(country);
  const k = COUNTRY_ALIASES[rawCountry] ?? rawCountry;
  return (
    CITY_COORDS[`${c}, ${k}`] ??
    CITY_COORDS[`${c}, ${rawCountry}`] ??
    CITY_COORDS[c] ??
    null
  );
}
