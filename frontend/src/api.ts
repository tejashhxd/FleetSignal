import { EvaluationData, NlpAnalysisResult, SignalDetail, SignalSummary } from './types';

const API_BASE = '/api';

export async function fetchSignals(): Promise<{
  signals: SignalSummary[];
  total_records: number;
  cohorts: { id: string; label: string; is_synthetic: boolean }[];
}> {
  const res = await fetch(`${API_BASE}/signals`);
  if (!res.ok) throw new Error('Failed to load signals');
  return res.json();
}

export async function fetchSignalDetail(signalId: string): Promise<SignalDetail> {
  const res = await fetch(`${API_BASE}/signals/${signalId}`);
  if (!res.ok) throw new Error(`Failed to load signal ${signalId}`);
  return res.json();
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
  const res = await fetch(`${API_BASE}/signals/${signalId}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to submit feedback');
  return res.json();
}

export async function fetchSignalBrief(signalId: string): Promise<{
  signal_id: string;
  generated_at: string;
  markdown: string;
}> {
  const res = await fetch(`${API_BASE}/signals/${signalId}/brief`);
  if (!res.ok) throw new Error('Failed to generate brief');
  return res.json();
}

export async function analyzeComplaintText(payload: {
  text: string;
  ingest: boolean;
  cohort_id?: string;
  repeat_visit?: boolean;
}): Promise<NlpAnalysisResult> {
  const res = await fetch(`${API_BASE}/nlp/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to analyze complaint');
  return res.json();
}

export async function fetchEvaluation(): Promise<EvaluationData> {
  const res = await fetch(`${API_BASE}/evaluation`);
  if (!res.ok) throw new Error('Failed to load evaluation metrics');
  return res.json();
}
