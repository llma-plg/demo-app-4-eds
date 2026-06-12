// TODO: Replace MOCK_DATA with a real API call.
// See the TODO block below the handler for endpoint details.
const MOCK_DATA = [
    {
        name: "Alaska Cruise",
        description: "Sail the Inside Passage with glacier viewing and wildlife on the highest-rated Alaska cruise line.",
        image_url: "https://www.princess.com/content/dam/hero-v2-assets/alaska-hero-image.jpeg",
        price: "from $264/person",
        category: "Alaska"
    },
    {
        name: "Eastern Caribbean with Turks & Caicos",
        description: "6-day roundtrip from Fort Lauderdale visiting Celebration Key, Grand Turk, and Nassau.",
        image_url: "https://assets.princess.com/is/image/princesscruises/st-thomas-caribbean-saint-thomas-us-virgin-islands%3A4x5-Portrait?ts=1780948512364",
        price: "from $489/person",
        category: "Caribbean"
    },
    {
        name: "Mediterranean & Greek Isles",
        description: "Explore iconic European coastlines from Santorini sunsets to Barcelona architecture.",
        image_url: "https://assets.princess.com/is/image/princesscruises/plc-santorini-greece-sp-sun-fira-sunset-location-drone:16x9",
        price: "from $599/person",
        category: "Europe"
    },
    {
        name: "California Coast Cruise",
        description: "Scenic Pacific coastline voyage featuring Big Sur, San Francisco, and wine country ports.",
        image_url: "https://assets.princess.com/is/image/princesscruises/big-sur-panoramic-view-coastline-california-usa?qlt=82&ts=1772204872644",
        price: "from $264/person",
        category: "Pacific Coastal"
    },
    {
        name: "Pacific Wine Country",
        description: "6-day Vancouver to Los Angeles cruise with stops in San Francisco and Santa Barbara.",
        image_url: "https://assets.princess.com/is/image/princesscruises/vancouver-canada-1%3A1x1-Square?ts=1780518817841",
        price: "from $459/person",
        category: "Pacific Coastal"
    },
    {
        name: "Western Caribbean",
        description: "Tropical getaway to Playa del Carmen, Grand Cayman, and island paradise destinations.",
        image_url: "https://assets.princess.com/is/image/princesscruises/shorex-promo-m-western-caribbean-playa-del-carmen-j-3%3A4x5-Portrait?ts=1780948512971",
        price: "from $489/person",
        category: "Caribbean"
    },
    {
        name: "British Isles & Northern Europe",
        description: "Discover Ireland, Denmark, Iceland, and the stunning Norwegian fjords.",
        image_url: "https://assets.princess.com/is/image/princesscruises/cork-ireland-british-isles-blackrock-castle-observatory-1%3A1x1-Square?ts=1780949154991",
        price: "from $699/person",
        category: "Europe"
    }
]

module.exports = async ({ destination = '', departure_port = '', month = '', duration = '' }) => {
    const results = MOCK_DATA.filter(item => {
        if (destination && !item.category.toLowerCase().includes(destination.toLowerCase())) {
            return false
        }
        return true
    })

    const contentText = results.length > 0
        ? `Found ${results.length} cruise${results.length === 1 ? '' : 's'}${destination ? ` to ${destination}` : ''}.`
        : `No cruises found${destination ? ` for destination: ${destination}` : ''}.`

    return {
        content: [
            { type: 'text', text: contentText }
        ],
        // structuredContent.cruises — bare array outputSchema; key derived from actionName "search_cruises"
        structuredContent: { cruises: results }
    }
}

/*
 * TODO: Replace MOCK_DATA with a real API call.
 *
 * Suggested endpoint pattern (update based on actual site API):
 *   GET ${process.env.API_BASE_URL}/cruises?destination=${destination}&departure_port=${departure_port}&month=${month}&duration=${duration}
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
 *     `${process.env.API_BASE_URL}/cruises?destination=${encodeURIComponent(destination)}&departure_port=${encodeURIComponent(departure_port)}&month=${encodeURIComponent(month)}&duration=${encodeURIComponent(duration)}`,
 *     { headers: { 'Authorization': `Bearer ${process.env.API_KEY}` } }
 *   )
 *   if (!res.ok) throw new Error(`API error: ${res.status}`)
 *   return await res.json()
 */
