import { describe, expect, it } from 'vitest';
import { DisclosureAssuranceService } from '../src/domain.mjs';

function memoryStore() {
  let document = { disclosures: [] };
  return { read: () => JSON.parse(JSON.stringify(document)), write: (next) => { document = JSON.parse(JSON.stringify(next)); } };
}

describe('DisclosureAssuranceService', () => {
  it('records a disclosure only after each independent control', () => {
    const service = new DisclosureAssuranceService(memoryStore(), () => '2026-08-26T00:00:00.000Z');
    const disclosure = service.submit({ supplier: 'Assurance Supplier Ltd', evidenceReference: 'EVD-801', disclosurePurpose: 'Contract compliance review', recipient: 'Independent assessor', disclosureClass: 'contractual' }, { id: 'owner-1', role: 'evidence_owner' }, 'request-801');
    service.transition(disclosure.id, 'review', { purposeReviewReference: 'PUR-801' }, { id: 'reviewer-1', role: 'purpose_reviewer' }, 'request-802');
    service.transition(disclosure.id, 'verify', { recipientAssuranceReference: 'REC-801' }, { id: 'assurance-1', role: 'recipient_assurance_officer' }, 'request-803');
    service.transition(disclosure.id, 'authorize', { releaseAuthorizationReference: 'AUT-801' }, { id: 'authority-1', role: 'release_authority' }, 'request-804');
    const released = service.transition(disclosure.id, 'record', { receiptRecordReference: 'RCP-801' }, { id: 'registrar-1', role: 'receipt_registrar' }, 'request-805');
    expect(released.status).toBe('released');
    expect(released.auditEvents).toHaveLength(5);
    expect(released.auditEvents.at(-1).requestId).toBe('request-805');
  });

  it('rejects an invalid disclosure class without changing persistence', () => {
    const service = new DisclosureAssuranceService(memoryStore());
    expect(() => service.submit({ supplier: 'Assurance Supplier Ltd', evidenceReference: 'EVD-801', disclosurePurpose: 'Contract compliance review', recipient: 'Independent assessor', disclosureClass: 'unrestricted' }, { id: 'owner-1', role: 'evidence_owner' }, 'request-801')).toThrow('disclosure class is invalid');
    expect(service.list()).toHaveLength(0);
  });

  it('rejects a transition by the wrong role without changing state', () => {
    const service = new DisclosureAssuranceService(memoryStore());
    const disclosure = service.submit({ supplier: 'Assurance Supplier Ltd', evidenceReference: 'EVD-801', disclosurePurpose: 'Contract compliance review', recipient: 'Independent assessor', disclosureClass: 'contractual' }, { id: 'owner-1', role: 'evidence_owner' }, 'request-801');
    expect(() => service.transition(disclosure.id, 'review', { purposeReviewReference: 'PUR-801' }, { id: 'owner-1', role: 'evidence_owner' }, 'request-802')).toThrow('actor role purpose_reviewer is required');
    expect(service.list()[0].status).toBe('submitted');
  });
});
