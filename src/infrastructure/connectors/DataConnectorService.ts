import { connectorRegistry } from './ConnectorRegistry';
import { consentService } from '../consent/ConsentService';
import { ConnectorAuthorizationError, ConnectorUnavailableError } from '../../domain/ports/DataConnector';
import type { RawEnvironmentalData } from '../../domain/ports/DataConnector';

export class DataConnectorService {
  
  /**
   * Orchestrates fetching data from a connector, ensuring that consent is 
   * verified centrally before delegating to the connector.
   */
  async fetchAuthorizedData(
    userId: string, 
    sourceId: string, 
    dateRange?: { start: Date; end: Date }
  ): Promise<RawEnvironmentalData[]> {
    // 1. Centralized Authorization Check
    const activeConsents = await consentService.getConsentsForUser(userId);
    const consent = activeConsents.find(c => c.dataSourceId === sourceId && c.status === 'ACTIVE');
    
    if (!consent) {
      throw new ConnectorAuthorizationError(
        `Active consent not found for user ${userId} and source ${sourceId}`,
        sourceId
      );
    }

    if (consent.expirationDate && consent.expirationDate < new Date()) {
       throw new ConnectorAuthorizationError(
        `Consent has expired for source ${sourceId}`,
        sourceId
      );
    }

    // 2. Connector Lookup
    const connector = connectorRegistry.getConnector(sourceId);
    if (!connector) {
      throw new ConnectorUnavailableError(`Connector implementation not found for ${sourceId}`, sourceId);
    }

    // 3. Connector Health Check
    const status = await connector.checkStatus();
    if (status !== 'ONLINE') {
      throw new ConnectorUnavailableError(`Connector ${sourceId} is currently ${status}`, sourceId);
    }

    // 4. Fetch Raw Data
    const rawDataRecords = await connector.fetchData(consent, dateRange);

    // 5. Stamp Provenance Data (Audit Trail)
    const fetchedAt = new Date();
    
    return rawDataRecords.map(record => ({
      ...record,
      consentId: consent.id,
      fetchedAt,
    })) as RawEnvironmentalData[];
  }

  /**
   * Orchestrates disconnecting from a source.
   */
  async disconnectSource(userId: string, sourceId: string): Promise<void> {
    const activeConsents = await consentService.getConsentsForUser(userId);
    const consent = activeConsents.find(c => c.dataSourceId === sourceId && c.status === 'ACTIVE');
    
    if (consent) {
      const connector = connectorRegistry.getConnector(sourceId);
      if (connector) {
        try {
          await connector.disconnect(consent);
        } catch (e) {
          console.warn(`Failed to cleanly disconnect connector ${sourceId}:`, e);
          // We still proceed to revoke consent even if connector cleanup fails.
        }
      }
      await consentService.disconnectSource(userId, sourceId);
    }
  }
}

export const dataConnectorService = new DataConnectorService();
