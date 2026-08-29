# Identity & Consent Architecture

## Identity Abstraction (`IdentityProvider`)

CarbonLens intentionally avoids tight coupling with any single external identity provider (such as Aadhaar) in its core domain. 

### Principles:
- **Internal Identifiers:** Users are identified via an internal `UUID`. This acts as the primary key for the Consent Ledger and Environmental Ledger.
- **Extensible Auth:** The system supports multiple auth mechanisms via the `IdentityProvider` interface:
  - Standard App Auth (Email/Password)
  - OTP / Phone Authentication
  - Mock Identity Verification (for Phase 0/Development)
  - Future Government SSO (e.g., DigiLocker / Aadhaar)

By using this abstraction, external identifiers (if ever collected via consent) remain as metadata, not structural keys.

## Consent Ledger

Consent is a first-class entity. We maintain a conceptually append-only **Consent Ledger**.

### Structure of a Consent Record
Every connection to a data source (e.g., State Electricity Board, Parivahan) generates a record containing:
- `userId`: Internal CarbonLens ID.
- `dataSource`: The identifier of the connector.
- `dataCategories`: An array of explicit fields authorized (e.g., `['monthly_usage', 'bill_amount']`).
- `purpose`: A human-readable description of why this data is needed.
- `consentTimestamp`: When authorization was granted.
- `expirationDate`: If the consent is time-bound.
- `status`: Current state (`ACTIVE`, `REVOKED`, `EXPIRED`).
- `revocationTimestamp`: Nullable, set when the user disconnects.

### User Visibility
Users have a dedicated view into this ledger. They can easily see:
1. What is connected.
2. What is being pulled.
3. Why it is being pulled.
4. An immediate option to `revoke` access.
