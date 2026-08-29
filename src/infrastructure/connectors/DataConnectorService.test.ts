import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DataConnectorService } from './DataConnectorService';
import { consentService } from '../consent/ConsentService';
import { connectorRegistry } from './ConnectorRegistry';
import { ConnectorAuthorizationError, ConnectorUnavailableError } from '../../domain/ports/DataConnector';

describe('DataConnectorService', () => {
  let service: DataConnectorService;

  beforeEach(() => {
    service = new DataConnectorService();
    // Clear mocks before each test
    vi.restoreAllMocks();
  });

  it('should throw ConnectorAuthorizationError if active consent is not found', async () => {
    vi.spyOn(consentService, 'getConsentsForUser').mockResolvedValue([]);
    
    await expect(service.fetchAuthorizedData('user-1', 'mock_electricity_board'))
      .rejects.toThrow(ConnectorAuthorizationError);
  });

  it('should throw ConnectorAuthorizationError if consent is expired', async () => {
    vi.spyOn(consentService, 'getConsentsForUser').mockResolvedValue([{
      id: 'consent-1',
      userId: 'user-1',
      dataSourceId: 'mock_electricity_board',
      status: 'ACTIVE',
      consentTimestamp: new Date(),
      dataCategories: [],
      purpose: 'test',
      expirationDate: new Date(Date.now() - 10000) // Expired 10 seconds ago
    }]);
    
    await expect(service.fetchAuthorizedData('user-1', 'mock_electricity_board'))
      .rejects.toThrow(ConnectorAuthorizationError);
  });

  it('should fetch data and append provenance if consent is valid and connector is online', async () => {
    vi.spyOn(consentService, 'getConsentsForUser').mockResolvedValue([{
      id: 'consent-valid-1',
      userId: 'user-1',
      dataSourceId: 'mock_electricity_board',
      status: 'ACTIVE',
      consentTimestamp: new Date(),
      dataCategories: [],
      purpose: 'test'
    }]);

    const mockConnector = {
      getConnectorId: () => 'mock_electricity_board',
      checkStatus: vi.fn().mockResolvedValue('ONLINE'),
      fetchData: vi.fn().mockResolvedValue([{
        id: 'raw-rec-1',
        timestamp: new Date(),
        sourceId: 'mock_electricity_board',
        category: 'ELECTRICITY',
        rawData: { consumptionKwh: 100 }
      }]),
      disconnect: vi.fn().mockResolvedValue(undefined)
    };

    vi.spyOn(connectorRegistry, 'getConnector').mockReturnValue(mockConnector as any);

    const data = await service.fetchAuthorizedData('user-1', 'mock_electricity_board');
    
    expect(mockConnector.checkStatus).toHaveBeenCalled();
    expect(mockConnector.fetchData).toHaveBeenCalled();
    
    // Provenance stamped
    expect(data).toHaveLength(1);
    expect(data[0].consentId).toBe('consent-valid-1');
    expect(data[0].fetchedAt).toBeInstanceOf(Date);
    expect(data[0].sourceId).toBe('mock_electricity_board');
  });

  it('should throw ConnectorUnavailableError if connector is offline', async () => {
    vi.spyOn(consentService, 'getConsentsForUser').mockResolvedValue([{
      id: 'consent-valid-1',
      userId: 'user-1',
      dataSourceId: 'mock_electricity_board',
      status: 'ACTIVE',
      consentTimestamp: new Date(),
      dataCategories: [],
      purpose: 'test'
    }]);

    const mockConnector = {
      getConnectorId: () => 'mock_electricity_board',
      checkStatus: vi.fn().mockResolvedValue('OFFLINE'),
      fetchData: vi.fn(),
      disconnect: vi.fn()
    };

    vi.spyOn(connectorRegistry, 'getConnector').mockReturnValue(mockConnector as any);

    await expect(service.fetchAuthorizedData('user-1', 'mock_electricity_board'))
      .rejects.toThrow(ConnectorUnavailableError);
  });
});
