/**
 * Zod schemas for MCP tool input validation
 */

import { z } from 'zod';

/** Valid cabin classes */
export const CabinSchema = z.enum(['economy', 'premium', 'business', 'first']);

/** Valid mileage program sources */
export const SourceSchema = z.enum([
  'aeromexico',
  'aeroplan',
  'alaska',
  'american',
  'delta',
  'emirates',
  'etihad',
  'eurobonus',
  'flyingblue',
  'lifemiles',
  'qantas',
  'smiles',
  'united',
  'velocity',
  'virginatlantic',
]);

/** Valid regions */
export const RegionSchema = z.enum([
  'Africa',
  'Asia',
  'Atlantic',
  'Australia',
  'Canada',
  'Central America',
  'Europe',
  'Hawaii',
  'India',
  'Mexico',
  'Middle East',
  'North America',
  'Pacific',
  'South America',
  'UK',
]);

/** Date format regex (YYYY-MM-DD) */
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

/** Airport code regex (3 letter IATA code, can be comma-separated) */
const airportRegex = /^[A-Z]{3}(,[A-Z]{3})*$/;

/** Schema for cached search tool */
export const CachedSearchSchema = z.object({
  origin: z
    .string()
    .regex(airportRegex, 'Must be valid 3-letter airport code(s), comma-separated if multiple (e.g., "JFK" or "JFK,EWR,LGA")')
    .describe('Origin airport code(s) - use comma-separated codes for multiple airports (e.g., "JFK" or "JFK,EWR,LGA")'),
  destination: z
    .string()
    .regex(airportRegex, 'Must be valid 3-letter airport code(s), comma-separated if multiple (e.g., "LHR" or "LHR,CDG,FRA")')
    .describe('Destination airport code(s) - use comma-separated codes for multiple airports (e.g., "LHR" or "LHR,CDG,FRA")'),
  cabin: CabinSchema.optional().describe('Cabin class filter (economy, premium, business, first)'),
  startDate: z
    .string()
    .regex(dateRegex, 'Must be in YYYY-MM-DD format')
    .optional()
    .describe('Start date for search in YYYY-MM-DD format'),
  endDate: z
    .string()
    .regex(dateRegex, 'Must be in YYYY-MM-DD format')
    .optional()
    .describe('End date for search in YYYY-MM-DD format'),
  skip: z.number().int().min(0).optional().describe('Number of results to skip for pagination'),
  cursor: z.string().optional().describe('Pagination cursor from previous response'),
  take: z.number().int().min(1).max(1000).optional().describe('Maximum number of results to return (max 1000)'),
});

/** Schema for bulk availability tool */
export const BulkAvailabilitySchema = z.object({
  source: SourceSchema.describe(
    'Mileage program source (required). Options: aeromexico, aeroplan, alaska, american, delta, emirates, etihad, eurobonus, flyingblue, lifemiles, qantas, smiles, united, velocity, virginatlantic'
  ),
  originRegion: RegionSchema.optional().describe(
    'Filter by origin region (e.g., "North America", "Europe", "Asia")'
  ),
  destinationRegion: RegionSchema.optional().describe(
    'Filter by destination region (e.g., "North America", "Europe", "Asia")'
  ),
  cabin: CabinSchema.optional().describe('Cabin class filter (economy, premium, business, first)'),
  startDate: z
    .string()
    .regex(dateRegex, 'Must be in YYYY-MM-DD format')
    .optional()
    .describe('Start date for search in YYYY-MM-DD format'),
  endDate: z
    .string()
    .regex(dateRegex, 'Must be in YYYY-MM-DD format')
    .optional()
    .describe('End date for search in YYYY-MM-DD format'),
  skip: z.number().int().min(0).optional().describe('Number of results to skip for pagination'),
  cursor: z.string().optional().describe('Pagination cursor from previous response'),
  take: z.number().int().min(1).max(1000).optional().describe('Maximum number of results to return (max 1000)'),
});

/** Schema for get trips tool */
export const GetTripsSchema = z.object({
  availabilityId: z
    .string()
    .min(1)
    .describe('The availability ID from a cached search or bulk availability result'),
});

/** Schema for get routes tool */
export const GetRoutesSchema = z.object({
  source: SourceSchema.describe(
    'Mileage program source (required). Options: aeromexico, aeroplan, alaska, american, delta, emirates, etihad, eurobonus, flyingblue, lifemiles, qantas, smiles, united, velocity, virginatlantic'
  ),
  skip: z.number().int().min(0).optional().describe('Number of results to skip for pagination'),
  cursor: z.string().optional().describe('Pagination cursor from previous response'),
  take: z.number().int().min(1).max(1000).optional().describe('Maximum number of results to return (max 1000)'),
});

export type CachedSearchInput = z.infer<typeof CachedSearchSchema>;
export type BulkAvailabilityInput = z.infer<typeof BulkAvailabilitySchema>;
export type GetTripsInput = z.infer<typeof GetTripsSchema>;
export type GetRoutesInput = z.infer<typeof GetRoutesSchema>;
