# Disclosure Assurance Architecture

## Design Intent

The service controls a supplier-evidence disclosure through purpose review, recipient assurance, release authorization, and receipt recording. The design separates HTTP transport, domain rules, durable persistence, and operational configuration so the lifecycle can be tested without starting a network listener.

## Lifecycle Invariants

| Invariant | Enforcement |
| --- | --- |
| A disclosure request has a non-empty supplier, evidence reference, purpose, recipient, and classification. | Input validation before persistence. |
| The purpose reviewer can only review a submitted request. | State transition guard. |
| The recipient assurance officer can only verify a reviewed request. | State transition guard. |
| A release authority can only authorize a recipient-verified request. | State transition guard. |
| The receipt registrar can only record an authorized release. | State transition guard. |
| Failed input, role, and state checks do not write the JSON store. | Mutation occurs after all validation succeeds. |

## Operational Controls

The JSON store writes a temporary document and then atomically renames it. A request identifier is accepted from `x-request-id` when it is valid, otherwise the service creates one. Error responses are structured, include the request identifier, and do not expose stack traces. The process validates its port before listening and closes cleanly on termination signals.
