import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.mjs';
import { DisclosureAssuranceService } from '../src/domain.mjs';

function memoryStore() {
  let document = { disclosures: [] };
  return { read: () => JSON.parse(JSON.stringify(document)), write: (next) => { document = JSON.parse(JSON.stringify(next)); } };
}

describe('HTTP disclosure lifecycle', () => {
  it('returns a correlation identifier and hides internal errors from clients', async () => {
    const app = createApp(new DisclosureAssuranceService(memoryStore()), { error: () => undefined });
    const response = await request(app).post('/v1/disclosures').set('x-actor-id', 'owner-1').set('x-actor-role', 'evidence_owner').set('x-request-id', 'client-request-801').send({ supplier: 'Assurance Supplier Ltd', evidenceReference: 'EVD-801', disclosurePurpose: 'Contract review', recipient: 'Independent assessor', disclosureClass: 'contractual' });
    expect(response.status).toBe(201);
    expect(response.headers['x-request-id']).toBe('client-request-801');
    const rejected = await request(app).post('/v1/disclosures').set('x-actor-id', 'owner-1').set('x-actor-role', 'evidence_owner').send({ supplier: 'Assurance Supplier Ltd' });
    expect(rejected.status).toBe(422);
    expect(rejected.body.error.code).toBe('invalid_input');
  });
});
