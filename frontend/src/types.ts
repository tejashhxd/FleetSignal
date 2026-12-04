export interface CohortSummary {
  id: string;
  model: string;
  variant: string;
  model_year: number;
  production_window: string;
  software_revision: string;
  revision_release_date: string;
  component_family: string;
  component_batch: string;
  exposure_units: number | null;
  is_synthetic: boolean;
}

export interface SignalSummary {
  id: string;
  title: string;
  normalised_symptom: string;
  subsystem: string;
  status: string;
  assigned_owner: string;
  first_seen_date: string;
  hypothesis_type: string;
  recommended_next_step: string;
  model_version: string;
  is_synthetic_scenario: boolean;
  target_cohort: CohortSummary;
  record_count: number;
  target_record_count: number;
  confidence_score: number;
  confidence_band: 'High' | 'Moderate' | 'Low';
  has_denominator: boolean;
  observation_mode: string;
  target_rate_per_1k: number | null;
  rate_lift: number | null;
  z_score: number;
  lead_time_weeks: number;
  sparkline: number[];
}

export interface EvidenceFactor {
  name: string;
  score: number;
  weight: string;
  detail: string;
}

export interface CohortComparisonRow {
  cohort_id: string;
  label: string;
  model: string;
  variant: string;
  software_revision: string;
  production_window: string;
  component_batch: string;
  is_target: boolean;
  complaint_count: number;
  exposure_units: number | null;
  exposure_definition: string;
  rate_per_1k: number | null;
  repeat_visit_pct: number;
  is_synthetic: boolean;
}

export interface TemporalPoint {
  week: string;
  target_count: number;
  target_rate_per_1k: number;
  baseline_rate_per_1k: number;
  keyword_only_count: number;
  is_change_point: boolean;
}

export interface ComplaintItem {
  id: string;
  source_type: string;
  is_synthetic: boolean;
  vehicle_key: string;
  cohort_id: string;
  cohort_label: string;
  event_date: string;
  week_bucket: string;
  language: string;
  raw_text: string;
  normalised_symptom: string;
  extracted_entities: {
    conditions: string[];
    severity: string;
    repair_actions: string[];
    exact_keyword_hit: boolean;
  };
  similarity_score: number;
  repeat_visit: boolean;
  repair_action: string | null;
  warranty_outcome: string | null;
  mileage_band: string;
}

export interface DecisionItem {
  id: number;
  disposition: string;
  reviewer: string;
  note: string;
  next_step: string | null;
  created_at: string;
}

export interface GraphNode {
  id: string;
  type: 'symptom' | 'cohort' | 'revision' | 'batch' | 'vehicle';
  label: string;
  meta: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  label: string;
}

export interface SignalDetail extends SignalSummary {
  evidence: {
    confidence_score: number;
    confidence_band: 'High' | 'Moderate' | 'Low';
    factors: EvidenceFactor[];
  };
  cohort_comparison: {
    has_denominator: boolean;
    observation_mode: string;
    target_count: number;
    target_exposure: number | null;
    target_rate_per_1k: number | null;
    baseline_rate_per_1k: number | null;
    rate_lift: number | null;
    fisher_p_value: number | null;
    cohorts: CohortComparisonRow[];
  };
  temporal: {
    weeks: TemporalPoint[];
    z_score: number;
    change_point_week: string | null;
    lead_time_weeks: number;
  };
  alternative_explanations: string[];
  data_gaps: string[];
  decisions: DecisionItem[];
  records: ComplaintItem[];
  relationship_graph: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
}

export interface NlpAnalysisResult {
  language: string;
  normalised_symptom: string;
  symptom_label: string;
  subsystem: string;
  confidence: number;
  matched_phrases: string[];
  entities: {
    conditions: string[];
    severity: string;
    repair_actions: string[];
    exact_keyword_hit: boolean;
  };
  class_scores: Record<string, number>;
  nearest_records: {
    record_id: string;
    raw_text: string;
    normalised_symptom: string;
    similarity: number;
  }[];
  ingested_record_id?: string;
  linked_signal_id?: string;
}

export interface EvaluationData {
  metrics: {
    metric: string;
    value: string;
    baseline: string;
    how_evaluated: string;
  }[];
  limitations_register: {
    area: string;
    limitation: string;
    mitigation: string;
  }[];
  vocabulary_size: number;
  total_records: number;
}
