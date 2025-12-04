// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { SpielplatzRegistrierung, DefektBerichte, DefektMeldung } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  const parts = url.split('/');
  return parts[parts.length - 1];
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- SPIELPLATZ_REGISTRIERUNG ---
  static async getSpielplatzRegistrierung(): Promise<SpielplatzRegistrierung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.SPIELPLATZ_REGISTRIERUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getSpielplatzRegistrierungEntry(id: string): Promise<SpielplatzRegistrierung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.SPIELPLATZ_REGISTRIERUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createSpielplatzRegistrierungEntry(fields: SpielplatzRegistrierung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.SPIELPLATZ_REGISTRIERUNG}/records`, { fields });
  }
  static async updateSpielplatzRegistrierungEntry(id: string, fields: Partial<SpielplatzRegistrierung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.SPIELPLATZ_REGISTRIERUNG}/records/${id}`, { fields });
  }
  static async deleteSpielplatzRegistrierungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.SPIELPLATZ_REGISTRIERUNG}/records/${id}`);
  }

  // --- DEFEKT_BERICHTE ---
  static async getDefektBerichte(): Promise<DefektBerichte[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.DEFEKT_BERICHTE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getDefektBerichteEntry(id: string): Promise<DefektBerichte | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.DEFEKT_BERICHTE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createDefektBerichteEntry(fields: DefektBerichte['fields']) {
    return callApi('POST', `/apps/${APP_IDS.DEFEKT_BERICHTE}/records`, { fields });
  }
  static async updateDefektBerichteEntry(id: string, fields: Partial<DefektBerichte['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.DEFEKT_BERICHTE}/records/${id}`, { fields });
  }
  static async deleteDefektBerichteEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.DEFEKT_BERICHTE}/records/${id}`);
  }

  // --- DEFEKT_MELDUNG ---
  static async getDefektMeldung(): Promise<DefektMeldung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.DEFEKT_MELDUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getDefektMeldungEntry(id: string): Promise<DefektMeldung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.DEFEKT_MELDUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createDefektMeldungEntry(fields: DefektMeldung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.DEFEKT_MELDUNG}/records`, { fields });
  }
  static async updateDefektMeldungEntry(id: string, fields: Partial<DefektMeldung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.DEFEKT_MELDUNG}/records/${id}`, { fields });
  }
  static async deleteDefektMeldungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.DEFEKT_MELDUNG}/records/${id}`);
  }

}