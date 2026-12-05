
const API_BASE = '/api';

export interface HouseholdMember {
  id: string;
  name: string;
}

export interface NetSummary {
  youAreOwed: number;
  youOwe: number;
  currency: string;
}

export interface Proposal {
  id: string;
  title: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'ACTIVE' | 'SETTLED' | 'REJECTED';
  createdAt: string;
  payerName: string;
}

export interface DashboardData {
  household: {
    id: string;
    name: string;
    members: HouseholdMember[];
  };
  nets: NetSummary;
  recentProposals: Proposal[];
}

export interface EvidenceDraft {
  amount: number | null;
  currency: string;
  occurredAt: string;
  payerName: string;
  description: string;
  reference: string;
  confidence: number;
}

export interface EvidencePayload {
  source: 'UPI' | 'MANUAL';
  rawText: string;
  amount: number;
  currency: string;
  occurredAt: string;
  payerId: string;
  involvedMemberIds: string[];
  description: string;
  reference: string;
}

async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message || 'Something went wrong'
    );
  }

  return result as T;
}

export const pack02Api = {
  getDashboard: (householdId: string) =>
    apiRequest<DashboardData>(
      `/households/${householdId}/dashboard`
    ),

  parseEvidence: (rawText: string) =>
    apiRequest<{ draft: EvidenceDraft }>(
      '/evidence/parse',
      {
        method: 'POST',
        body: JSON.stringify({ rawText }),
      }
    ),

  createEvidence: (payload: EvidencePayload) =>
    apiRequest<{ id: string }>('/evidence', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createProposal: (evidenceId: string) =>
    apiRequest<{ id: string }>('/proposals', {
      method: 'POST',
      body: JSON.stringify({ evidenceId }),
    }),
};
