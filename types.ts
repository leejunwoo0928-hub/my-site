
export interface FlightData {
  departure_city: string;
  departure_country: string;
  latitude: number;
  longitude: number;
  flight_count: number;
}

export interface Airport {
  code: string;
  name: string;
  lat: number;
  lon: number;
}
