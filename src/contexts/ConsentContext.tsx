import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Consent } from '../domain/models/Consent';
import { consentService } from '../infrastructure/consent/ConsentService';
import { dataConnectorService } from '../infrastructure/connectors/DataConnectorService';
import { useAuth } from './AuthContext';

interface ConsentContextType {
  consents: Consent[];
  isLoading: boolean;
  requestConsent: (consentData: Omit<Consent, 'id' | 'consentTimestamp' | 'status' | 'userId'>) => Promise<Consent>;
  revokeConsent: (consentId: string) => Promise<void>;
  disconnectSource: (dataSourceId: string) => Promise<void>;
}

const ConsentContext = createContext<ConsentContextType | undefined>(undefined);

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [consents, setConsents] = useState<Consent[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadConsents(user.id);
    } else {
      setConsents([]);
    }
  }, [user]);

  const loadConsents = async (userId: string) => {
    setIsLoading(true);
    try {
      const userConsents = await consentService.getConsentsForUser(userId);
      setConsents(userConsents);
    } catch (error) {
      console.error('Failed to load consents', error);
    } finally {
      setIsLoading(false);
    }
  };

  const requestConsent = async (consentData: Omit<Consent, 'id' | 'consentTimestamp' | 'status' | 'userId'>) => {
    if (!user) throw new Error('User must be authenticated to grant consent');
    const newConsent = await consentService.createConsent({
      ...consentData,
      userId: user.id
    });
    setConsents(prev => [...prev, newConsent]);
    return newConsent;
  };

  const revokeConsent = async (consentId: string) => {
    await consentService.updateConsentStatus(consentId, 'REVOKED');
    if (user) {
      await loadConsents(user.id);
    }
  };

  const disconnectSource = async (dataSourceId: string) => {
    if (!user) return;
    await dataConnectorService.disconnectSource(user.id, dataSourceId);
    await loadConsents(user.id);
  };

  return (
    <ConsentContext.Provider value={{ consents, isLoading, requestConsent, revokeConsent, disconnectSource }}>
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const context = useContext(ConsentContext);
  if (context === undefined) {
    throw new Error('useConsent must be used within a ConsentProvider');
  }
  return context;
}
