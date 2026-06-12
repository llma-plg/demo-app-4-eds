// test/actions/get-cruise-deals.test.js

const handler = require('../../actions/get-cruise-deals/index.js')

describe('get_cruise_deals handler', () => {
    test('returns content block shape on happy path', async () => {
        const out = await handler({})
        expect(out).toHaveProperty('content')
        expect(Array.isArray(out.content)).toBe(true)
        expect(out.content[0]).toMatchObject({ type: 'text', text: expect.any(String) })
    })

    test('structuredContent is a plain object, not a bare array', async () => {
        const out = await handler({})
        expect(typeof out.structuredContent).toBe('object')
        expect(Array.isArray(out.structuredContent)).toBe(false)
    })

    test('"What cruise deals are available?" returns all deals', async () => {
        const out = await handler({})
        expect(out.structuredContent.deals.length).toBeGreaterThan(0)
        expect(out.content[0].text).toMatch(/Found \d+ cruise deals available/)
    })

    test('filters by destination when provided', async () => {
        const out = await handler({ destination: 'Caribbean' })
        const deals = out.structuredContent.deals
        expect(deals.length).toBeGreaterThan(0)
        expect(deals.every(d => d.category === 'Caribbean')).toBe(true)
        expect(out.content[0].text).toMatch(/Caribbean/)
    })

    test('returns empty results for unknown destination', async () => {
        const out = await handler({ destination: 'Antarctica' })
        const deals = out.structuredContent.deals
        expect(deals.length).toBe(0)
        expect(out.content[0].text).toMatch(/Found 0 cruise deals/)
    })

    test('filters by partial destination match', async () => {
        const out = await handler({ destination: 'Europe' })
        const deals = out.structuredContent.deals
        expect(deals.length).toBeGreaterThan(0)
        expect(deals.every(d => d.category === 'Europe')).toBe(true)
    })

    test('handles case-insensitive destination search', async () => {
        const out = await handler({ destination: 'ALASKA' })
        const deals = out.structuredContent.deals
        expect(deals.length).toBeGreaterThan(0)
        expect(deals.some(d => d.category === 'Alaska')).toBe(true)
    })
})