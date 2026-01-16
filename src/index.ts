#!/usr/bin/env node

/**
 * seats.aero MCP Server
 *
 * A Model Context Protocol server for interacting with the seats.aero API
 * to search for award flight availability across multiple mileage programs.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SeatsAeroClient } from './client.js';
import {
  CachedSearchSchema,
  BulkAvailabilitySchema,
  GetTripsSchema,
  GetRoutesSchema,
  type CachedSearchInput,
  type BulkAvailabilityInput,
  type GetTripsInput,
  type GetRoutesInput,
} from './schemas.js';
import type { AvailabilityData, TripAvailabilityData, RouteData } from './types.js';

// Get API key from environment
const apiKey = process.env.SEATS_API_KEY;

if (!apiKey) {
  console.error('Error: SEATS_API_KEY environment variable is required');
  console.error('Get your API key from your seats.aero Pro account settings');
  process.exit(1);
}

// Initialize client and server
const client = new SeatsAeroClient(apiKey);
const server = new McpServer({
  name: 'seats-aero-mcp',
  version: '1.0.0',
});

/**
 * Format availability data for display
 */
function formatAvailability(data: AvailabilityData): string {
  const lines: string[] = [];
  lines.push(`Route: ${data.Route.OriginAirport} -> ${data.Route.DestinationAirport}`);
  lines.push(`Date: ${data.Date}`);
  lines.push(`Source: ${data.Source}`);

  const cabins: string[] = [];
  if (data.YAvailable) {
    cabins.push(`Economy: ${data.YMileageCost} miles (${data.YRemainingSeats} seats)`);
  }
  if (data.WAvailable) {
    cabins.push(`Premium: ${data.WMileageCost} miles (${data.WRemainingSeats} seats)`);
  }
  if (data.JAvailable) {
    cabins.push(`Business: ${data.JMileageCost} miles (${data.JRemainingSeats} seats)`);
  }
  if (data.FAvailable) {
    cabins.push(`First: ${data.FMileageCost} miles (${data.FRemainingSeats} seats)`);
  }

  if (cabins.length > 0) {
    lines.push('Availability:');
    cabins.forEach((c) => lines.push(`  - ${c}`));
  }

  lines.push(`ID: ${data.ID}`);
  return lines.join('\n');
}

/**
 * Format trip data for display
 */
function formatTrip(trip: TripAvailabilityData): string {
  const lines: string[] = [];
  lines.push(`Flight: ${trip.FlightNumbers}`);
  lines.push(`Carriers: ${trip.Carriers}`);
  lines.push(`Cabin: ${trip.Cabin}`);
  lines.push(`Departs: ${trip.DepartsAt}`);
  lines.push(`Arrives: ${trip.ArrivesAt}`);
  lines.push(`Duration: ${Math.floor(trip.TotalDuration / 60)}h ${trip.TotalDuration % 60}m`);
  lines.push(`Stops: ${trip.Stops}`);
  lines.push(`Miles: ${trip.MileageCost.toLocaleString()}`);
  lines.push(`Taxes: ${trip.TaxesCurrencySymbol}${trip.TotalTaxes} ${trip.TaxesCurrency}`);
  lines.push(`Seats: ${trip.RemainingSeats}`);

  if (trip.AvailabilitySegments && trip.AvailabilitySegments.length > 0) {
    lines.push('\nSegments:');
    trip.AvailabilitySegments.forEach((seg, i) => {
      lines.push(`  ${i + 1}. ${seg.FlightNumber}: ${seg.OriginAirport} -> ${seg.DestinationAirport}`);
      lines.push(`     Aircraft: ${seg.AircraftName} (${seg.AircraftCode})`);
      lines.push(`     Departs: ${seg.DepartsAt}`);
      lines.push(`     Arrives: ${seg.ArrivesAt}`);
    });
  }

  return lines.join('\n');
}

/**
 * Format route data for display
 */
function formatRoute(route: RouteData): string {
  return `${route.OriginAirport} (${route.OriginRegion}) -> ${route.DestinationAirport} (${route.DestinationRegion}) | ${route.Distance} mi | ${route.NumDaysOut} days tracked`;
}

// Register tools
server.tool(
  'search_flights',
  'Search for cached award flight availability between specific airports. Use this when you have specific origin and destination airports in mind. Returns availability across all mileage programs.',
  CachedSearchSchema.shape,
  async (params: CachedSearchInput) => {
    try {
      const result = await client.cachedSearch({
        origin: params.origin,
        destination: params.destination,
        cabin: params.cabin,
        startDate: params.startDate,
        endDate: params.endDate,
        skip: params.skip,
        cursor: params.cursor,
        take: params.take,
      });

      if (result.data.length === 0) {
        return {
          content: [
            {
              type: 'text' as const,
              text: 'No availability found for the specified search criteria.',
            },
          ],
        };
      }

      const formatted = result.data.map(formatAvailability).join('\n\n---\n\n');
      const summary = `Found ${result.count} results${result.hasMore ? ' (more available)' : ''}`;

      return {
        content: [
          {
            type: 'text' as const,
            text: `${summary}\n\n${formatted}${result.hasMore ? `\n\nUse cursor: "${result.cursor}" with skip: ${result.data.length} to get more results` : ''}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `Error searching flights: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  }
);

server.tool(
  'bulk_availability',
  'Get bulk award flight availability for a specific mileage program. Use this for broad regional searches within a single mileage program (e.g., all Delta SkyMiles availability from North America to Europe).',
  BulkAvailabilitySchema.shape,
  async (params: BulkAvailabilityInput) => {
    try {
      const result = await client.bulkAvailability({
        source: params.source,
        originRegion: params.originRegion,
        destinationRegion: params.destinationRegion,
        cabin: params.cabin,
        startDate: params.startDate,
        endDate: params.endDate,
        skip: params.skip,
        cursor: params.cursor,
        take: params.take,
      });

      if (result.data.length === 0) {
        return {
          content: [
            {
              type: 'text' as const,
              text: 'No availability found for the specified search criteria.',
            },
          ],
        };
      }

      const formatted = result.data.map(formatAvailability).join('\n\n---\n\n');
      const summary = `Found ${result.count} results for ${params.source}${result.hasMore ? ' (more available)' : ''}`;

      return {
        content: [
          {
            type: 'text' as const,
            text: `${summary}\n\n${formatted}${result.hasMore ? `\n\nUse cursor: "${result.cursor}" with skip: ${result.data.length} to get more results` : ''}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `Error getting bulk availability: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  }
);

server.tool(
  'get_trip_details',
  'Get detailed flight-level information for a specific availability. Use the availability ID from search_flights or bulk_availability results to get full flight details including segments, times, and booking links.',
  GetTripsSchema.shape,
  async (params: GetTripsInput) => {
    try {
      const result = await client.getTrips(params.availabilityId);

      if (result.data.length === 0) {
        return {
          content: [
            {
              type: 'text' as const,
              text: 'No trip details found for the specified availability ID.',
            },
          ],
        };
      }

      const formatted = result.data.map(formatTrip).join('\n\n---\n\n');

      let bookingInfo = '';
      if (result.bookingLinks && result.bookingLinks.length > 0) {
        bookingInfo = '\n\nBooking Links:\n' + result.bookingLinks.map((bl) => `- ${bl.Label}: ${bl.Link}${bl.Primary ? ' (Primary)' : ''}`).join('\n');
      }

      return {
        content: [
          {
            type: 'text' as const,
            text: `Trip Details:\n\n${formatted}${bookingInfo}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `Error getting trip details: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  }
);

server.tool(
  'get_routes',
  'Get all routes tracked for a specific mileage program. Returns a list of origin-destination pairs that seats.aero monitors for the given program.',
  GetRoutesSchema.shape,
  async (params: GetRoutesInput) => {
    try {
      const result = await client.getRoutes({
        source: params.source,
        skip: params.skip,
        cursor: params.cursor,
        take: params.take,
      });

      if (result.data.length === 0) {
        return {
          content: [
            {
              type: 'text' as const,
              text: 'No routes found for the specified source.',
            },
          ],
        };
      }

      const formatted = result.data.map(formatRoute).join('\n');
      const summary = `Found ${result.count} routes for ${params.source}${result.hasMore ? ' (more available)' : ''}`;

      return {
        content: [
          {
            type: 'text' as const,
            text: `${summary}\n\n${formatted}${result.hasMore ? `\n\nUse cursor: "${result.cursor}" with skip: ${result.data.length} to get more results` : ''}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `Error getting routes: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('seats-aero MCP server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
