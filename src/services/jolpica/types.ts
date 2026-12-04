/**
 * Raw response types for the Jolpica-F1 API (Ergast-compatible format).
 * All numbers arrive as strings. Fields marked optional can be absent,
 * especially for older seasons.
 */

export interface RawLocation {
  lat?: string;
  long?: string;
  locality?: string;
  country?: string;
}

export interface RawCircuit {
  circuitId: string;
  url?: string;
  circuitName: string;
  Location?: RawLocation;
}

export interface RawSessionTime {
  date: string;
  time?: string;
}

export interface RawDriver {
  driverId: string;
  permanentNumber?: string;
  code?: string;
  url?: string;
  givenName: string;
  familyName: string;
  dateOfBirth?: string;
  nationality?: string;
}

export interface RawConstructor {
  constructorId: string;
  url?: string;
  name: string;
  nationality?: string;
}

export interface RawResult {
  number?: string;
  position?: string;
  positionText: string;
  points?: string;
  Driver: RawDriver;
  Constructor: RawConstructor;
  grid?: string;
  laps?: string;
  status?: string;
  Time?: { millis?: string; time?: string };
  FastestLap?: { rank?: string; lap?: string; Time?: { time?: string } };
}

export interface RawQualifyingResult {
  number?: string;
  position?: string;
  Driver: RawDriver;
  Constructor: RawConstructor;
  Q1?: string;
  Q2?: string;
  Q3?: string;
}

export interface RawRace {
  season: string;
  round: string;
  url?: string;
  raceName: string;
  Circuit: RawCircuit;
  date: string;
  time?: string;
  FirstPractice?: RawSessionTime;
  SecondPractice?: RawSessionTime;
  ThirdPractice?: RawSessionTime;
  Qualifying?: RawSessionTime;
  Sprint?: RawSessionTime;
  SprintQualifying?: RawSessionTime;
  /** 2023 name for sprint qualifying. */
  SprintShootout?: RawSessionTime;
  Results?: RawResult[];
  QualifyingResults?: RawQualifyingResult[];
  SprintResults?: RawResult[];
}

export interface RawDriverStanding {
  position?: string;
  positionText: string;
  points: string;
  wins: string;
  Driver: RawDriver;
  Constructors?: RawConstructor[];
}

export interface RawConstructorStanding {
  position?: string;
  positionText: string;
  points: string;
  wins: string;
  Constructor: RawConstructor;
}

export interface RawStandingsList {
  season: string;
  round: string;
  DriverStandings?: RawDriverStanding[];
  ConstructorStandings?: RawConstructorStanding[];
}

export interface RawMRData {
  limit: string;
  offset: string;
  total: string;
  RaceTable?: { season?: string; round?: string; Races: RawRace[] };
  StandingsTable?: { season?: string; round?: string; StandingsLists: RawStandingsList[] };
  DriverTable?: { season?: string; Drivers: RawDriver[] };
}

export interface RawEnvelope {
  MRData: RawMRData;
}
