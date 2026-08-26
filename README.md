# Supplier Evidence Access Disclosure Assurance Platform

## The Problem

Supplier evidence must sometimes be disclosed to an assessor, regulator, or contractual counterparty. When the purpose, recipient assurance, authorization, and receipt are managed across informal channels, teams cannot demonstrate that the disclosure was necessary, bounded, and received under the intended conditions.

## The Solution

This service manages a disclosure as a durable, role-separated lifecycle. An evidence owner submits the request, a purpose reviewer assesses the stated use, a recipient assurance officer verifies the recipient, a release authority authorizes the disclosure, and a receipt registrar records its completion. Each transition validates role and state before atomic persistence creates an auditable event trail.

## Live Demo and Tech Stack

The health endpoint is available at `http://localhost:65004/health` after local startup. The service uses Node.js 22, Express 5, native JSON persistence with atomic rename, Vitest, Supertest, and GitHub Actions.

| Layer | Implementation |
| --- | --- |
| HTTP service | Express 5 with request identifiers and structured JSON errors |
| Domain layer | Explicit state machine with distinct role requirements |
| Persistence | Atomic JSON temporary-write and rename sequence |
| Quality gates | Static checks, unit tests, integration tests, production audit, and CI |
| Operations | `0.0.0.0` LAN binding, health endpoint, signal-driven shutdown, validated port configuration |

## Local Setup and Run Instructions

```bash
npm install
npm run check
npm test
npm start
```

The default server port is `65004`. Set a valid `PORT` environment variable to override it. Lifecycle requests require `x-actor-id` and `x-actor-role` headers. An optional valid `x-request-id` is returned in the response header and recorded with the audit event.

```bash
curl -X POST http://127.0.0.1:65004/v1/disclosures \
  -H 'content-type: application/json' \
  -H 'x-actor-id: owner-1' \
  -H 'x-actor-role: evidence_owner' \
  -d '{"supplier":"Assurance Supplier Ltd","evidenceReference":"EVD-801","disclosurePurpose":"Contract compliance review","recipient":"Independent assessor","disclosureClass":"contractual"}'
```

## System Documentation

The detailed architecture and lifecycle invariants are available in [docs/architecture.md](docs/architecture.md).

### System Architecture Diagram
```mermaid
flowchart LR
  O[Evidence owner] --> A[Express API]
  R[Purpose reviewer] --> A
  S[Recipient assurance officer] --> A
  U[Release authority] --> A
  G[Receipt registrar] --> A
  A --> D[Disclosure domain service]
  D --> J[Atomic JSON store]
```

### Entity-Relationship Diagram
```mermaid
erDiagram
  DISCLOSURE ||--o{ AUDIT_EVENT : records
  DISCLOSURE {
    string id
    string supplier
    string evidenceReference
    string recipient
    string disclosureClass
    string status
  }
  AUDIT_EVENT {
    string type
    string actorId
    string requestId
    string occurredAt
  }
```

### Data Flow Diagram
```mermaid
flowchart LR
  I[Submit disclosure] --> P[Review purpose]
  P --> R[Verify recipient assurance]
  R --> A[Authorize release]
  A --> C[Record receipt]
  C --> L[Persist audit lifecycle]
```

### Use Case Diagram
```mermaid
flowchart TB
  Owner[Evidence owner] --> Submit[Submit disclosure]
  Reviewer[Purpose reviewer] --> Review[Review stated purpose]
  Assurance[Recipient assurance officer] --> Verify[Verify recipient]
  Authority[Release authority] --> Authorize[Authorize release]
  Registrar[Receipt registrar] --> Record[Record receipt]
```

### Sequence Diagram
```mermaid
sequenceDiagram
  participant O as Evidence owner
  participant A as API
  participant D as Domain service
  participant J as Atomic JSON store
  O->>A: Submit disclosure request
  A->>D: Validate input and owner role
  D->>J: Persist request and audit event
  J-->>A: Stored disclosure
  A-->>O: Disclosure identifier and request identifier
```

## Owner

Created and maintained by Kholipha Ahmmad Al-Amin.

Software Engineer and AI Specialist

Founder and CEO of EquiSaaS BD

Principal Consultant at AR IT Consultancy

Full Stack Developer and SaaS Product Builder

### Official links

Portfolio: https://kholipha-ahmmad-al-amin.equisaas-bd.com/

GitHub: https://github.com/kholipha-ahmmad-al-amin

LinkedIn: https://www.linkedin.com/in/kholipha-ahmmad-al-amin

X: https://x.com/al_amin5519

Facebook: https://www.facebook.com/kholipha.ahmmad.al.amin

Instagram: https://www.instagram.com/kholipha.ahmmad.al.amin

## Ownership

This project was created and is maintained by Kholipha Ahmmad Al-Amin.
