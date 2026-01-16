/**
 * Types for the seats.aero API
 */

/** Cabin class types */
export type CabinClass = 'economy' | 'premium' | 'business' | 'first';

/** Mileage program sources supported by seats.aero */
export type MileageSource =
  | 'aeromexico'
  | 'aeroplan'
  | 'alaska'
  | 'american'
  | 'delta'
  | 'emirates'
  | 'etihad'
  | 'eurobonus'
  | 'flyingblue'
  | 'lifemiles'
  | 'qantas'
  | 'smiles'
  | 'united'
  | 'velocity'
  | 'virginatlantic';

/** Geographic regions */
export type Region =
  | 'Africa'
  | 'Asia'
  | 'Atlantic'
  | 'Australia'
  | 'Canada'
  | 'Central America'
  | 'Europe'
  | 'Hawaii'
  | 'India'
  | 'Mexico'
  | 'Middle East'
  | 'North America'
  | 'Pacific'
  | 'South America'
  | 'UK';

/** Route information */
export interface Route {
  ID: string;
  OriginAirport: string;
  OriginRegion: string;
  DestinationAirport: string;
  DestinationRegion: string;
  NumDaysOut: number;
  Distance: number;
  Source: string;
}

/** Availability data from cached search */
export interface AvailabilityData {
  ID: string;
  RouteID: string;
  Route: Route;
  Date: string;
  ParsedDate: string;
  /** Economy availability */
  YAvailable: boolean;
  /** Premium Economy availability */
  WAvailable: boolean;
  /** Business availability */
  JAvailable: boolean;
  /** First availability */
  FAvailable: boolean;
  /** Economy mileage cost (formatted) */
  YMileageCost: string;
  /** Premium Economy mileage cost (formatted) */
  WMileageCost: string;
  /** Business mileage cost (formatted) */
  JMileageCost: string;
  /** First mileage cost (formatted) */
  FMileageCost: string;
  /** Economy mileage cost (raw number) */
  YMileageCostRaw: number;
  /** Premium Economy mileage cost (raw number) */
  WMileageCostRaw: number;
  /** Business mileage cost (raw number) */
  JMileageCostRaw: number;
  /** First mileage cost (raw number) */
  FMileageCostRaw: number;
  /** Taxes currency code */
  TaxesCurrency: string;
  /** Economy total taxes */
  YTotalTaxes: number;
  /** Premium Economy total taxes */
  WTotalTaxes: number;
  /** Business total taxes */
  JTotalTaxes: number;
  /** First total taxes */
  FTotalTaxes: number;
  /** Economy remaining seats */
  YRemainingSeats: number;
  /** Premium Economy remaining seats */
  WRemainingSeats: number;
  /** Business remaining seats */
  JRemainingSeats: number;
  /** First remaining seats */
  FRemainingSeats: number;
  /** Economy airlines */
  YAirlines: string;
  /** Premium Economy airlines */
  WAirlines: string;
  /** Business airlines */
  JAirlines: string;
  /** First airlines */
  FAirlines: string;
  /** Mileage program source */
  Source: string;
  CreatedAt: string;
  UpdatedAt: string;
  AvailabilityTrips: string;
}

/** Response from cached search endpoint */
export interface CachedSearchResponse {
  data: AvailabilityData[];
  count: number;
  hasMore: boolean;
  cursor: string;
}

/** Response from bulk availability endpoint */
export interface BulkAvailabilityResponse {
  data: AvailabilityData[];
  count: number;
  hasMore: boolean;
  cursor: string;
}

/** Coordinates for airport location */
export interface Coordinates {
  Lat: number;
  Lon: number;
}

/** Booking link information */
export interface BookingLink {
  Label: string;
  Link: string;
  Primary: boolean;
}

/** Flight segment information */
export interface AvailabilitySegment {
  ID: string;
  RouteID: string;
  AvailabilityID: string;
  AvailabilityTripID: string;
  FlightNumber: string;
  Distance: number;
  FareClass: string;
  AircraftName: string;
  AircraftCode: string;
  OriginAirport: string;
  DestinationAirport: string;
  DepartsAt: string;
  ArrivesAt: string;
  CreatedAt: string;
  UpdatedAt: string;
  Source: string;
  Cabin: string;
  Order: number;
}

/** Trip availability data */
export interface TripAvailabilityData {
  ID: string;
  RouteID: string;
  AvailabilityID: string;
  AvailabilitySegments: AvailabilitySegment[];
  TotalDuration: number;
  Stops: number;
  Carriers: string;
  RemainingSeats: number;
  MileageCost: number;
  TotalTaxes: number;
  TaxesCurrency: string;
  TaxesCurrencySymbol: string;
  AllianceCost: number;
  TotalSegmentDistance: number;
  FlightNumbers: string;
  DepartsAt: string;
  Cabin: string;
  ArrivesAt: string;
  CreatedAt: string;
  UpdatedAt: string;
  Source: string;
  Filtered: boolean;
}

/** Response from get trips endpoint */
export interface TripResponse {
  data: TripAvailabilityData[];
  originCoordinates: Coordinates;
  destinationCoordinates: Coordinates;
  bookingLinks: BookingLink[];
  revalidationID: string;
}

/** Route data from routes endpoint */
export interface RouteData {
  ID: string;
  OriginAirport: string;
  OriginRegion: string;
  DestinationAirport: string;
  DestinationRegion: string;
  NumDaysOut: number;
  Distance: number;
  Source: string;
}

/** Response from get routes endpoint */
export interface RoutesResponse {
  data: RouteData[];
  count: number;
  hasMore: boolean;
  cursor: string;
}

/** API error response */
export interface ApiError {
  error: string;
  message?: string;
}
