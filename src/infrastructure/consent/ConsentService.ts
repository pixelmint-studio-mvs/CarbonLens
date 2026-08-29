import type { Consent, ConsentStatus } from '../../domain/models/Consent';

export class ConsentService {
  // In-memory mock database for consents
  private consents: Map<string, Consent> = new Map();

  constructor() {
    // Seed some initial consents for our mock user if needed, or leave empty.
  }

  async getConsentsForUser(userId: string): Promise<Consent[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return Array.from(this.consents.values()).filter(c => c.userId === userId);
  }

  async getConsentById(consentId: string): Promise<Consent | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.consents.get(consentId) || null;
  }

  async createConsent(consentData: Omit<Consent, 'id' | 'consentTimestamp' | 'status'>): Promise<Consent> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const id = `consent-${Math.random().toString(36).substring(2, 10)}`;
    const newConsent: Consent = {
      ...consentData,
      id,
      consentTimestamp: new Date(),
      status: 'ACTIVE',
    };
    this.consents.set(id, newConsent);
    return newConsent;
  }

  async updateConsentStatus(consentId: string, status: ConsentStatus): Promise<Consent> {
    await new Promise(resolve => setTimeout(resolve, 400));
    const consent = this.consents.get(consentId);
    if (!consent) {
      throw new Error(`Consent with id ${consentId} not found`);
    }

    const updatedConsent: Consent = {
      ...consent,
      status,
    };

    if (status === 'REVOKED' || status === 'DISCONNECTED') {
      updatedConsent.revocationTimestamp = new Date();
    }

    this.consents.set(consentId, updatedConsent);
    return updatedConsent;
  }

  async disconnectSource(userId: string, dataSourceId: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const activeConsents = Array.from(this.consents.values()).filter(
      c => c.userId === userId && c.dataSourceId === dataSourceId && c.status === 'ACTIVE'
    );

    for (const consent of activeConsents) {
      this.consents.set(consent.id, {
        ...consent,
        status: 'DISCONNECTED',
        revocationTimestamp: new Date(),
      });
    }
  }
}

export const consentService = new ConsentService();
