import { EvaluationData, NlpAnalysisResult, SignalDetail, SignalSummary } from './types';
import {
  mockAnalyzeComplaint,
  mockFetchBrief,
  mockFetchEvaluation,
  mockFetchSignalDetail,
  mockFetchSignals,
  mockSubmitFeedback,
} from './mockEngine';

const API_BASE = '/api';

export type EngineMode = 'live-api' | 'interactive-sim';
let currentEngineMode: EngineMode = 'live-api';

export function getEngineMode(): EngineMode {
  return currentEngineMode;
}

async function fetchWithFallback<T>(
  url: string,
  options: RequestInit | undefined,
  fallback: () => T
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1400);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    currentEngineMode = 'live-api';
    return (await res.json()) as T;
  } catch {
    clearTimeout(timeout);
    currentEngineMode = 'interactive-sim';
    return fallback();
  }
}

export async function fetchSignals(): Promise<{
  signals: SignalSummary[];
  total_records: number;
  cohorts: { id: string; label: string; is_synthetic: boolean }[];
}> {
  return fetchWithFallback(`${API_BASE}/signals`, undefined, mockFetchSignals);
}

export async function fetchSignalDetail(signalId: string): Promise<SignalDetail> {
  return fetchWithFallback(`${API_BASE}/signals/${signalId}`, undefined, () =>
    mockFetchSignalDetail(signalId)
  );
}

export async function submitSignalFeedback(
  signalId: string,
  payload: {
    disposition: string;
    reviewer: string;
    note: string;
    next_step?: string;
  }
): Promise<SignalDetail> {
  return fetchWithFallback(
    `${API_BASE}/signals/${signalId}/feedback`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    () => mockSubmitFeedback(signalId, payload)
  );
}

export async function fetchSignalBrief(signalId: string): Promise<{
  signal_id: string;
  generated_at: string;
  markdown: string;
}> {
  return fetchWithFallback(`${API_BASE}/signals/${signalId}/brief`, undefined, () =>
    mockFetchBrief(signalId)
  );
}

export async function analyzeComplaintText(payload: {
  text: string;
  ingest: boolean;
  cohort_id?: string;
  repeat_visit?: boolean;
}): Promise<NlpAnalysisResult> {
  return fetchWithFallback(
    `${API_BASE}/nlp/analyze`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    () => mockAnalyzeComplaint(payload)
  );
}

export async function fetchEvaluation(): Promise<EvaluationData> {
  return fetchWithFallback(`${API_BASE}/evaluation`, undefined, mockFetchEvaluation);
}
