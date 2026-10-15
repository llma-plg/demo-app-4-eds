module.exports = async ({ cruise_name = '' }) => {
    // Validate required parameter
    if (!cruise_name || typeof cruise_name !== 'string' || !cruise_name.trim()) {
        return {
            content: [{ type: 'text', text: 'Please provide a cruise_name to look up.' }],
            structuredContent: { details: null }
        };
    }

    const query = cruise_name.trim().toLowerCase();

    // TODO: Replace MOCK_DATA with a real API call.
    // See the TODO block below the handler for endpoint details.
    const MOCK_DATA = [
        {
            name: 'Alaska Cruise',
            duration_days: 7,
            ship_name: 'Discovery Princess',
            departure_port: 'Seattle',
            arrival_port: 'Seattle',
            departure_date: '2026-07-15',
            price_interior: 899,
            price_balcony: 1299,
            ports_of_call: ['Juneau', 'Skagway', 'Glacier Bay', 'Ketchikan'],
            included_amenities: ['All meals', 'Entertainment', 'Pool access', 'Fitness center', 'Glacier viewing'],
            image_url: 'https://www.princess.com/content/dam/hero-v2-assets/alaska-hero-image.jpeg'
        },
        {
            name: 'Eastern Caribbean with Turks & Caicos',
            duration_days: 6,
            ship_name: 'Regal Princess',
            departure_port: 'Fort Lauderdale',
            arrival_port: 'Fort Lauderdale',
            departure_date: '2026-08-10',
            price_interior: 489,
            price_balcony: 689,
            ports_of_call: ['Celebration Key', 'Grand Turk', 'Nassau'],
            included_amenities: ['All meals', 'Entertainment', 'Pool access', 'Beach access', 'Water sports'],
            image_url: 'https://assets.princess.com/is/image/princesscruises/st-thomas-caribbean-saint-thomas-us-virgin-islands%3A4x5-Portrait?ts=1780948512364'
        },
        {
            name: 'Mediterranean & Greek Isles',
            duration_days: 10,
            ship_name: 'Enchanted Princess',
            departure_port: 'Barcelona',
            arrival_port: 'Barcelona',
            departure_date: '2026-09-05',
            price_interior: 1199,
            price_balcony: 1699,
            ports_of_call: ['Santorini', 'Mykonos', 'Athens', 'Naples', 'Rome'],
            included_amenities: ['All meals', 'Entertainment', 'Pool access', 'Cultural lectures', 'Wine tasting'],
            image_url: 'https://assets.princess.com/is/image/princesscruises/plc-santorini-greece-sp-sun-fira-sunset-location-drone:16x9'
        },
        {
            name: 'California Coast Cruise',
            duration_days: 5,
            ship_name: 'Grand Princess',
            departure_port: 'Los Angeles',
            arrival_port: 'San Francisco',
            departure_date: '2026-10-01',
            price_interior: 599,
            price_balcony: 849,
            ports_of_call: ['Santa Barbara', 'Monterey', 'Big Sur (scenic cruising)'],
            included_amenities: ['All meals', 'Entertainment', 'Pool access', 'Scenic viewing areas', 'Wine country excursions'],
            image_url: 'https://assets.princess.com/is/image/princesscruises/big-sur-panoramic-view-coastline-california-usa?qlt=82&ts=1772204872644'
        },
        {
            name: 'Pacific Wine Country',
            duration_days: 6,
            ship_name: 'Ruby Princess',
            departure_port: 'Vancouver',
            arrival_port: 'Los Angeles',
            departure_date: '2026-09-20',
            price_interior: 459,
            price_balcony: 699,
            ports_of_call: ['Victoria', 'San Francisco', 'Santa Barbara'],
            included_amenities: ['All meals', 'Entertainment', 'Pool access', 'Wine tastings', 'Culinary demonstrations'],
            image_url: 'https://assets.princess.com/is/image/princesscruises/vancouver-canada-1%3A1x1-Square?ts=1780518817841'
        },
        {
            name: 'Western Caribbean',
            duration_days: 7,
            ship_name: 'Caribbean Princess',
            departure_port: 'Galveston',
            arrival_port: 'Galveston',
            departure_date: '2026-11-12',
            price_interior: 489,
            price_balcony: 749,
            ports_of_call: ['Cozumel', 'Playa del Carmen', 'Grand Cayman', 'Roatan'],
            included_amenities: ['All meals', 'Entertainment', 'Pool access', 'Beach excursions', 'Snorkeling gear'],
            image_url: 'https://assets.princess.com/is/image/princesscruises/shorex-promo-m-western-caribbean-playa-del-carmen-j-3%3A4x5-Portrait?ts=1780948512971'
        },
        {
            name: 'British Isles & Northern Europe',
            duration_days: 12,
            ship_name: 'Sky Princess',
            departure_port: 'London (Southampton)',
            arrival_port: 'Copenhagen',
            departure_date: '2026-07-25',
            price_interior: 1599,
            price_balcony: 2199,
            ports_of_call: ['Cork', 'Dublin', 'Belfast', 'Reykjavik', 'Bergen', 'Oslo'],
            included_amenities: ['All meals', 'Entertainment', 'Pool access', 'Fjord viewing', 'Historical tours'],
            image_url: 'https://assets.princess.com/is/image/princesscruises/cork-ireland-british-isles-blackrock-castle-observatory-1%3A1x1-Square?ts=1780949154991'
        }
    ];

    // Find cruise by name (partial match)
    const cruise = MOCK_DATA.find(c => c.name.toLowerCase().includes(query));

    if (!cruise) {
        return {
            content: [{ type: 'text', text: `No cruise found matching: ${cruise_name}` }],
            structuredContent: { details: null }
        };
    }

    return {
        content: [{
            type: 'text',
            text: `Found ${cruise.name}: ${cruise.duration_days}-day cruise aboard ${cruise.ship_name}, departing ${cruise.departure_port} on ${cruise.departure_date}. Prices from $${cruise.price_interior}/person (interior) to $${cruise.price_balcony}/person (balcony).`
        }],
        structuredContent: { details: cruise } // structuredContent.details — named wrapper in outputSchema
    };
};

/*
 * TODO: Replace MOCK_DATA with a real API call.
 *
 * Suggested endpoint pattern (update based on actual site API):
 *   GET ${process.env.API_BASE_URL}/cruises?name=${encodeURIComponent(cruise_name)}
 *   or
 *   GET ${process.env.API_BASE_URL}/cruises/search?q=${encodeURIComponent(cruise_name)}
 *
 * Environment variables to configure:
 *   API_BASE_URL   Base URL of the Princess Cruises API
 *   API_KEY        API key if required (add to .env and app.config.yaml)
 *
 * Authentication: check the website's developer docs or network requests
 *   captured during browsing for the correct auth header pattern.
 *
 * Example fetch:
 *   const res = await fetch(
 *     `${process.env.API_BASE_URL}/cruises/search?q=${encodeURIComponent(cruise_name)}`,
 *     { headers: { 'Authorization': `Bearer ${process.env.API_KEY}` } }
 *   )
 *   if (!res.ok) throw new Error(`API error: ${res.status}`)
 *   const data = await res.json()
 *   return data.results[0] // adjust based on actual API response shape
 */
