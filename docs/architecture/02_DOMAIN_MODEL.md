# Domain Model

## Core Entities

### User (`User`)
The central entity interacting with the platform.
- **CarbonLens Internal ID:** A UUID unique to CarbonLens, disjoint from any government identifier.
- **User Roles:** (e.g., `CITIZEN`, `BUSINESS_OWNER`, `ADMIN`).

### Consent Entry (`Consent`)
A single, auditable record residing in the Consent Ledger indicating a user's authorization for a specific data source.
- **Internal User ID:** Links to the User.
- **Data Source:** (e.g., `VEHICLE_PUC`, `DISCOM_BILLING`).
- **Data Categories:** What specific fields are permitted (e.g., `["consumption_kwh", "billing_period"]`).
- **Purpose:** Why it's needed (e.g., `"Calculate monthly energy footprint"`).
- **Status:** (e.g., `ACTIVE`, `EXPIRED`, `REVOKED`).

### Environmental Activity (`EnvironmentalActivity`)
Represents an event or a block of consumption over a period.
- **Absolute Impact:** Quantifiable value (e.g., `kgCO2e`).
- **Efficiency Context:** Benchmarking data (e.g., `kgCO2e per capita` or `per sq_ft`).
- **Compliance Status:** State of regulatory compliance related to the activity (e.g., `PUC_VALID`, `PUC_EXPIRED`).
- **Verified Sustainable Behaviour:** Flags if this activity is a positive action (e.g., `SOLAR_INSTALLATION`, `EV_PURCHASE`).

### Data Connector (`DataConnector`)
A port interface that bridges the external world to the CarbonLens domain.
- Abstract methods to `authenticate`, `fetchData`, and `checkStatus`.
- Standardizes data regardless of whether it originates from a mocked dev file, a manual user input, or a live API.

## Ubiquitous Language
- **Consent Ledger:** The immutable log of all user permissions.
- **Personal Environmental Ledger:** The log of all computed `EnvironmentalActivity` instances for a user over time.
- **Connector:** The abstraction over any data source.
