# seats-aero-mcp

A Model Context Protocol (MCP) server for interacting with the [seats.aero](https://seats.aero) API. Search for award flight availability across multiple mileage programs including Alaska, American, United, Delta, and more.

## Requirements

- Node.js 18+
- A [seats.aero Pro membership](https://seats.aero) with API access
- Your API key from the seats.aero settings page

## Installation

```bash
npm install
npm run build
```

## Configuration

### Environment Variable

Set your seats.aero API key:

```bash
export SEATS_API_KEY="your-api-key-here"
```

### Claude Desktop Configuration

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "seats-aero": {
      "command": "node",
      "args": ["/path/to/seats-aero-mcp/dist/index.js"],
      "env": {
        "SEATS_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

## Available Tools

### search_flights

Search for cached award flight availability between specific airports. Returns availability across all mileage programs.

**Parameters:**
- `origin` (required): Origin airport code(s), comma-separated for multiple (e.g., "JFK" or "JFK,EWR,LGA")
- `destination` (required): Destination airport code(s), comma-separated for multiple (e.g., "LHR" or "LHR,CDG,FRA")
- `cabin` (optional): Cabin class filter - "economy", "premium", "business", or "first"
- `startDate` (optional): Start date in YYYY-MM-DD format
- `endDate` (optional): End date in YYYY-MM-DD format
- `skip` (optional): Number of results to skip for pagination
- `cursor` (optional): Pagination cursor from previous response
- `take` (optional): Maximum number of results to return (max 1000)

**Example:**
```
Search for business class flights from NYC area to London in March 2025
```

### bulk_availability

Get bulk award flight availability for a specific mileage program. Use this for broad regional searches.

**Parameters:**
- `source` (required): Mileage program source - aeromexico, aeroplan, alaska, american, delta, emirates, etihad, eurobonus, flyingblue, lifemiles, qantas, smiles, united, velocity, virginatlantic
- `originRegion` (optional): Filter by origin region
- `destinationRegion` (optional): Filter by destination region
- `cabin` (optional): Cabin class filter
- `startDate` (optional): Start date in YYYY-MM-DD format
- `endDate` (optional): End date in YYYY-MM-DD format
- `skip` (optional): Number of results to skip for pagination
- `cursor` (optional): Pagination cursor from previous response
- `take` (optional): Maximum number of results to return (max 1000)

**Regions:** Africa, Asia, Atlantic, Australia, Canada, Central America, Europe, Hawaii, India, Mexico, Middle East, North America, Pacific, South America, UK

**Example:**
```
Find all Delta SkyMiles business class availability from North America to Europe
```

### get_trip_details

Get detailed flight-level information for a specific availability. Use the availability ID from search results.

**Parameters:**
- `availabilityId` (required): The availability ID from a search result

**Example:**
```
Get trip details for availability ID abc123
```

### get_routes

Get all routes tracked for a specific mileage program.

**Parameters:**
- `source` (required): Mileage program source
- `skip` (optional): Number of results to skip for pagination
- `cursor` (optional): Pagination cursor from previous response
- `take` (optional): Maximum number of results to return (max 1000)

**Example:**
```
What routes does seats.aero track for Alaska Mileage Plan?
```

## Usage Examples

### Finding Award Flights

"Find business class award flights from JFK to Tokyo in April 2025"

"Search for first class availability from LAX to London Heathrow next month"

"Are there any premium economy awards from SFO to Paris in June?"

### Bulk Program Searches

"Show me all Emirates availability from the US to Europe"

"Find Alaska Mileage Plan awards from North America to Asia"

### Getting Flight Details

"Get the full itinerary details for availability ID xyz789"

"Show me the flight segments and booking link for this availability"

## API Limits

- Pro users: 1,000 API calls per day
- Calls reset daily
- Each search counts as one call

## Data Freshness

seats.aero caches availability data. Results show when data was last updated. For real-time availability, use the seats.aero website's live search feature.

## License

MIT

## Disclaimer

This is an unofficial MCP server and is not affiliated with seats.aero. Use of the seats.aero API is subject to their [terms of service](https://seats.aero/terms).
