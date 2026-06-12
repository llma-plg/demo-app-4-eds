const handler = require('../../actions/search-cruises/index.js')

describe('search_cruises handler', () => {
    test('returns content block shape on happy path', async () => {
        const out = await handler({ destination: 'Alaska' })
        expect(out).toHaveProperty('content')
        expect(Array.isArray(out.content)).toBe(true)
        expect(out.content[0]).toMatchObject({ type: 'text', text: expect.any(String) })
    })

    test('structuredContent is a plain object, not a bare array', async () => {
        const out = await handler({})
        expect(typeof out.structuredContent).toBe('object')
        expect(Array.isArray(out.structuredContent)).toBe(false)
    })

    test('"Show me some cruises" returns all available cruises', async () => {
        const out = await handler({})
        expect(out.structuredContent.cruises.length).toBeGreaterThan(0)
        expect(out.content[0].text).toMatch(/Found \d+ cruise/)
    })

    test('filters cruises by destination', async () => {
        const out = await handler({ destination: 'Caribbean' })
        const cruises = out.structuredContent.cruises
        expect(cruises.length).toBeGreaterThan(0)
        expect(cruises.every(c => c.category.toLowerCase().includes('caribbean'))).toBe(true)
    })

    test('returns empty results when no cruises match the destination filter', async () => {
        const out = await handler({ destination: 'Antarctica' })
        expect(out.structuredContent.cruises.length).toBe(0)
        expect(out.content[0].text).toMatch(/No cruises found/)
    })

    test('returns all cruises when no filters are provided', async () => {
        const out = await handler({})
        expect(out.structuredContent.cruises.length).toBe(7)
    })
})
