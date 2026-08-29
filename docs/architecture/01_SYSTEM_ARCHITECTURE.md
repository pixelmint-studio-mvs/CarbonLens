# CarbonLens System Architecture

## Overview
CarbonLens is a consent-driven environmental usage and intelligence platform designed primarily for India. It acts as a personal environmental monitoring system that allows citizens to understand and monitor their environmental impact by connecting authorized data sources related to their real-world resource consumption and environmental compliance.

## Core Product Philosophy
- **Consent-First:** All integrations and data connections require explicit, voluntary user authorization.
- **Holistic Impact Assessment:** We evaluate environmental performance across absolute impact, efficiency, improvement over time, and verified sustainable behavior.
- **Non-Punitive Engine:** CarbonLens does not arbitrarily impose fines. We may detect potential compliance issues and prepare information, but regulatory penalties remain strictly within the authority of government bodies.

## Layered Architecture

The system is designed around the following distinct layers to ensure modularity and separation of concerns:

### 1. User
The external interface where individuals interact with the platform, providing inputs and observing insights.

### 2. Identity and Consent
The gatekeeper of the platform. Manages internal user generation (`IdentityProvider`) and explicitly logs all authorizations to data sources (`Consent Ledger`).

### 3. Data Access and Connectors
A standardized, modular interface (`DataConnector`) that normalizes data retrieval regardless of the source (Mock, Manual Input, Partner Integration, Government APIs).

### 4. Data Validation
Ensures incoming data from connectors is structurally sound, authenticated, and falls within acceptable parameters.

### 5. Data Normalization
Transforms varying data formats (e.g., liters of fuel, kWh of electricity, compliance certificates) into standard internal representations.

### 6. Environmental Calculation Engine
Applies deterministic logic to evaluate environmental impact. This engine computes absolute emissions, relative efficiency, and compliance status without making moral judgments.

### 7. Personal Environmental Ledger
An immutable-style record of all validated environmental activities, calculations, and compliance milestones over time for a user.

### 8. Analytics and Insights
Processes the ledger to answer key questions:
- What is my current impact?
- Where is my impact coming from?
- Am I improving over time?

### 9. Action and Recommendation Engine
Derives specific, actionable recommendations based on the user's analytics (e.g., "Renew your PUC", "Reduce AC usage during peak hours").

### 10. Green Points and Incentives
Rewards users for verified sustainable actions and identifies incentives/benefits they are eligible for based on their environmental ledger.

### 11. Optional Authorized Compliance Escalation
A controlled workflow layer that, *only when explicitly authorized*, prepares and surfaces evidence or compliance data to regulatory bodies.

---
*This architecture ensures that future phases can be implemented incrementally without rewriting the core foundation.*
