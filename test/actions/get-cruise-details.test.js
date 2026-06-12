const handler = require('../../actions/get-cruise-details/index.js');

describe('get_cruise_details handler', () => {
    test('returns content block shape on happy path', async () => {
        const out = await handler({ cruise_name: 'Eastern Caribbean' });
        expect(out).toHaveProperty('content');
        expect(Array.isArray(out.content)).toBe(true);
        expect(out.content[0]).toMatchObject({ type: 'text', text: expect.any(String) });
    });

    test('structuredContent is a plain object, not a bare array', async () => {
        const out = await handler({ cruise_name: 'Alaska' });
        expect(typeof out.structuredContent).toBe('object');
        expect(Array.isArray(out.structuredContent)).toBe(false);
    });

    test('returns error message when required arg is missing', async () => {
        const out = await handler({});
        expect(out.content[0].text).toMatch(/cruise_name|provide/i);
    });

    test('returns error message for empty cruise_name', async () => {
        const out = await handler({ cruise_name: '   ' });
        expect(out.content[0].text).toMatch(/cruise_name|provide/i);
        expect(out.structuredContent.details).toBeNull();
    });

    test('"Tell me more about the Eastern Caribbean cruise" returns cruise details', async () => {
        const out = await handler({ cruise_name: 'Eastern Caribbean' });
        expect(out.structuredContent.details).toBeTruthy();
        expect(out.structuredContent.details.name).toContain('Eastern Caribbean');
        expect(out.structuredContent.details).toHaveProperty('duration_days');
        expect(out.structuredContent.details).toHaveProperty('ship_name');
        expect(out.structuredContent.details).toHaveProperty('ports_of_call');
        expect(Array.isArray(out.structuredContent.details.ports_of_call)).toBe(true);
    });

    test('returns null details when cruise is not found', async () => {
        const out = await handler({ cruise_name: 'Nonexistent Cruise' });
        expect(out.content[0].text).toMatch(/No cruise found/i);
        expect(out.structuredContent.details).toBeNull();
    });

    test('performs case-insensitive partial match', async () => {
        const out = await handler({ cruise_name: 'ALASKA' });
        expect(out.structuredContent.details).toBeTruthy();
        expect(out.structuredContent.details.name).toBe('Alaska Cruise');
    });

    test('includes all required output schema fields', async () => {
        const out = await handler({ cruise_name: 'Mediterranean' });
        const details = out.structuredContent.details;
        expect(details).toHaveProperty('name');
        expect(details).toHaveProperty('duration_days');
        expect(details).toHaveProperty('ship_name');
        expect(details).toHaveProperty('departure_port');
        expect(details).toHaveProperty('arrival_port');
        expect(details).toHaveProperty('departure_date');
        expect(details).toHaveProperty('price_interior');
        expect(details).toHaveProperty('price_balcony');
        expect(details).toHaveProperty('ports_of_call');
        expect(details).toHaveProperty('included_amenities');
        expect(details).toHaveProperty('image_url');
    });

    test('content text includes key cruise information', async () => {
        const out = await handler({ cruise_name: 'Pacific Wine' });
        const text = out.content[0].text;
        expect(text).toMatch(/Pacific Wine Country/i);
        expect(text).toMatch(/\d+-day/);
        expect(text).toMatch(/\$\d+/);
    });
});
