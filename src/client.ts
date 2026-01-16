/**
 * seats.aero API Client
 */

import type {
  CachedSearchResponse,
  BulkAvailabilityResponse,
  TripResponse,
  RoutesResponse,
  CabinClass,
  MileageSource,
  Region,
} from './types.js';

const API_BASE_URL = 'https://seats.aero/partnerapi';

export interface CachedSearchParams {
  /** Origin airport code(s) - comma-separated for multiple (e.g., "JFK" or "JFK,EWR,LGA") */
  origin: string;
  /** Destination airport code(s) - comma-separated for multiple (e.g., "LHR" or "LHR,CDG,FRA") */
  destination: string;
  /** Cabin class filter */
  cabin?: CabinClass;
  /** Start date in YYYY-MM-DD format */
  startDate?: string;
  /** End date in YYYY-MM-DD format */
  endDate?: string;
  /** Number of results to skip (for pagination) */
  skip?: number;
  /** Cursor from previous response (for pagination) */
  cursor?: string;
  /** Maximum number of results to return */
  take?: number;
}

export interface BulkAvailabilityParams {
  /** Mileage program source (required) */
  source: MileageSource;
  /** Origin region filter */
  originRegion?: Region;
  /** Destination region filter */
  destinationRegion?: Region;
  /** Cabin class filter */
  cabin?: CabinClass;
  /** Start date in YYYY-MM-DD format */
  startDate?: string;
  /** End date in YYYY-MM-DD format */
  endDate?: string;
  /** Number of results to skip (for pagination) */
  skip?: number;
  /** Cursor from previous response (for pagination) */
  cursor?: string;
  /** Maximum number of results to return */
  take?: number;
}

export interface GetRoutesParams {
  /** Mileage program source (required) */
  source: MileageSource;
  /** Number of results to skip (for pagination) */
  skip?: number;
  /** Cursor from previous response (for pagination) */
  cursor?: string;
  /** Maximum number of results to return */
  take?: number;
}

export class SeatsAeroClient {
  private apiKey: string;

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error('API key is required');
    }
    this.apiKey = apiKey;
  }

  private async request<T>(endpoint: string, params?: Record<string, string | number | undefined>): Promise<T> {
    const url = new URL(`${API_BASE_URL}${endpoint}`);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.append(key, String(value));
        }
      });
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Partner-Authorization': this.apiKey,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    return response.json() as Promise<T>;
  }

  /**
   * Search for cached award availability between specific airports
   *
   * Use this endpoint when you have specific airports and dates in mind.
   * Returns availability across all mileage programs.
   */
  async cachedSearch(params: CachedSearchParams): Promise<CachedSearchResponse> {
    const queryParams: Record<string, string | number | undefined> = {
      origin_airport: params.origin,
      destination_airport: params.destination,
    };

    if (params.cabin) {
      queryParams.cabin = params.cabin;
    }
    if (params.startDate) {
      queryParams.start_date = params.startDate;
    }
    if (params.endDate) {
      queryParams.end_date = params.endDate;
    }
    if (params.skip !== undefined) {
      queryParams.skip = params.skip;
    }
    if (params.cursor) {
      queryParams.cursor = params.cursor;
    }
    if (params.take !== undefined) {
      queryParams.take = params.take;
    }

    return this.request<CachedSearchResponse>('/search', queryParams);
  }

  /**
   * Get bulk availability for a specific mileage program
   *
   * Use this endpoint for broad availability searches across regions.
   * Returns many results from one specific mileage program.
   */
  async bulkAvailability(params: BulkAvailabilityParams): Promise<BulkAvailabilityResponse> {
    const queryParams: Record<string, string | number | undefined> = {
      source: params.source,
    };

    if (params.originRegion) {
      queryParams.origin_region = params.originRegion;
    }
    if (params.destinationRegion) {
      queryParams.destination_region = params.destinationRegion;
    }
    if (params.cabin) {
      queryParams.cabin = params.cabin;
    }
    if (params.startDate) {
      queryParams.start_date = params.startDate;
    }
    if (params.endDate) {
      queryParams.end_date = params.endDate;
    }
    if (params.skip !== undefined) {
      queryParams.skip = params.skip;
    }
    if (params.cursor) {
      queryParams.cursor = params.cursor;
    }
    if (params.take !== undefined) {
      queryParams.take = params.take;
    }

    return this.request<BulkAvailabilityResponse>('/availability', queryParams);
  }

  /**
   * Get detailed flight-level information for a specific availability
   *
   * Use this endpoint to get flight-level information from high-level
   * availability objects returned by Cached Search or Bulk Availability.
   *
   * @param availabilityId The ID from an availability object
   */
  async getTrips(availabilityId: string): Promise<TripResponse> {
    return this.request<TripResponse>(`/trips/${encodeURIComponent(availabilityId)}`);
  }

  /**
   * Get routes for a specific mileage program
   *
   * Returns a list of routes that are tracked for the given mileage program.
   */
  async getRoutes(params: GetRoutesParams): Promise<RoutesResponse> {
    const queryParams: Record<string, string | number | undefined> = {
      source: params.source,
    };

    if (params.skip !== undefined) {
      queryParams.skip = params.skip;
    }
    if (params.cursor) {
      queryParams.cursor = params.cursor;
    }
    if (params.take !== undefined) {
      queryParams.take = params.take;
    }

    return this.request<RoutesResponse>('/routes', queryParams);
  }
}
