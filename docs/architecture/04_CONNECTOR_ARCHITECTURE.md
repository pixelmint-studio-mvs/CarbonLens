# Data Connector Architecture

To accommodate the reality that many environmental or smart city integrations in India are not publicly available as APIs yet, CarbonLens is built on a heavily modular **Data Connector Architecture**.

## The `DataConnector` Interface

Every data source must implement a standardized interface. This interface forces the source to normalize its data into the domain's ubiquitous language before it reaches the `Environmental Calculation Engine`.

### Core Responsibilities of a Connector
1. **Initialize/Authenticate:** Given user consent tokens, connect to the source.
2. **Fetch:** Retrieve the raw data.
3. **Validate:** Check for structural integrity and missing fields.
4. **Normalize:** Convert raw JSON/XML/CSV into a `NormalizedEnvironmentalData` object (e.g., converting Rupees spent on fuel into Liters of fuel).

### Supported Connector Types
Because of this interface, we can swap the underlying implementations seamlessly:
- **Mock Connectors:** Return static deterministic data for development.
- **Manual Input Connectors:** Wrap user-submitted forms into the same data stream.
- **Document Upload Connectors:** Pass OCR-extracted data (e.g., electricity bills) through the same pipeline.
- **Partner Integrations:** Direct API links with private utility companies.
- **Government Integrations:** Future integrations with systems like Parivahan (Vahan/Sarathi) for PUC and FC statuses.

## Data Flow Pipeline
`External Source` -> `Connector (Fetch -> Validate -> Normalize)` -> `Environmental Calculation Engine` -> `Ledger`
