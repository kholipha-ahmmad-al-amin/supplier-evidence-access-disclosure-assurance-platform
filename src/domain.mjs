import { randomUUID } from 'node:crypto';
import { forbidden, invalidState, notFound } from './errors.mjs';
import { disclosureClass, requiredText } from './validation.mjs';

const transitionRules = {
  review: { role: 'purpose_reviewer', from: 'submitted', to: 'purpose_reviewed', reference: 'purposeReviewReference' },
  verify: { role: 'recipient_assurance_officer', from: 'purpose_reviewed', to: 'recipient_verified', reference: 'recipientAssuranceReference' },
  authorize: { role: 'release_authority', from: 'recipient_verified', to: 'authorized', reference: 'releaseAuthorizationReference' },
  record: { role: 'receipt_registrar', from: 'authorized', to: 'released', reference: 'receiptRecordReference' }
};

const clone = (value) => JSON.parse(JSON.stringify(value));

export class DisclosureAssuranceService {
  constructor(store, clock = () => new Date().toISOString()) {
    this.store = store;
    this.clock = clock;
  }

  list() {
    return this.store.read().disclosures.map(clone);
  }

  submit(input, actor, requestId) {
    if (actor?.role !== 'evidence_owner') throw forbidden('actor role evidence_owner is required');
    const occurredAt = this.clock();
    const disclosure = {
      id: randomUUID(),
      supplier: requiredText(input?.supplier, 'supplier'),
      evidenceReference: requiredText(input?.evidenceReference, 'evidence reference'),
      disclosurePurpose: requiredText(input?.disclosurePurpose, 'disclosure purpose'),
      recipient: requiredText(input?.recipient, 'recipient'),
      disclosureClass: disclosureClass(input?.disclosureClass),
      status: 'submitted',
      createdAt: occurredAt,
      updatedAt: occurredAt,
      auditEvents: [{ type: 'disclosure_submitted', actorId: requiredText(actor.id, 'actor id'), requestId, occurredAt }]
    };
    const document = this.store.read();
    document.disclosures.push(disclosure);
    this.store.write(document);
    return clone(disclosure);
  }

  transition(id, action, input, actor, requestId) {
    const rule = transitionRules[action];
    if (!rule) throw invalidState('unsupported disclosure action');
    if (actor?.role !== rule.role) throw forbidden(`actor role ${rule.role} is required`);
    const document = this.store.read();
    const disclosure = document.disclosures.find((entry) => entry.id === id);
    if (!disclosure) throw notFound('disclosure not found');
    if (disclosure.status !== rule.from) throw invalidState(`cannot ${action} a disclosure in ${disclosure.status} status`);
    const occurredAt = this.clock();
    disclosure.status = rule.to;
    disclosure.updatedAt = occurredAt;
    disclosure[rule.reference] = requiredText(input?.[rule.reference], rule.reference);
    disclosure.auditEvents.push({ type: `disclosure_${rule.to}`, actorId: requiredText(actor.id, 'actor id'), requestId, occurredAt });
    this.store.write(document);
    return clone(disclosure);
  }
}
