import {
  EvaluationData,
  NlpAnalysisResult,
  SignalDetail,
  SignalSummary,
} from './types';

const COHORTS = [
  { id: 'COH-ALPHA-ZXIP-R24', label: 'Hatchback Alpha (Demo) ZXi+ SmartPlay (Rev R2.4)', is_synthetic: true },
  { id: 'COH-ALPHA-ZXI-R21', label: 'Hatchback Alpha (Demo) ZXi (Rev R2.1)', is_synthetic: true },
  { id: 'COH-ALPHA-VXI-R21', label: 'Hatchback Alpha (Demo) VXi (Rev R2.1)', is_synthetic: true },
  { id: 'COH-BETA-VXI-R19', label: 'Compact SUV Beta (Demo) VXi (Rev R1.9)', is_synthetic: true },
  { id: 'COH-BETA-ZXI-R18', label: 'Compact SUV Beta (Demo) ZXi (Rev R1.8)', is_synthetic: true },
  { id: 'COH-GAMMA-ZXI-C88', label: 'Sedan Gamma (Demo) ZXi AGS (CAL-88B)', is_synthetic: true },
  { id: 'COH-GAMMA-VXI-C84', label: 'Sedan Gamma (Demo) VXi AGS (CAL-84A)', is_synthetic: true },
  { id: 'COH-DELTA-LXI-H12', label: 'MPV Delta (Demo) LXi (HVAC-1.2)', is_synthetic: true },
];

const INITIAL_DETAILS: Record<string, SignalDetail> = {
  'SIG-001': {
    id: 'SIG-001',
    title: 'Infotainment display freeze & spontaneous reboot',
    normalised_symptom: 'INFOTAINMENT_DISPLAY_FREEZE',
    subsystem: 'Infotainment & HMI',
    status: 'Needs Engineering Validation',
    assigned_owner: 'Priya Nair (HMI Quality)',
    first_seen_date: '2026-06-08',
    hypothesis_type: 'Revision- & batch-associated pattern (Rev R2.4 / HMI-B402)',
    recommended_next_step:
      'Pull 15 dealer job cards from Batch HMI-B402, verify Rev R2.4 thermal/CAN bus logs during CarPlay + reverse-camera handoff, and check NTF repeat-visit rate.',
    model_version: 'v1.2-tfidf-bayesian',
    is_synthetic_scenario: true,
    target_cohort: {
      id: 'COH-ALPHA-ZXIP-R24',
      model: 'Hatchback Alpha (Demo)',
      variant: 'ZXi+ SmartPlay',
      model_year: 2026,
      production_window: '2026-W22 to 2026-W30',
      software_revision: 'Rev R2.4',
      revision_release_date: '2026-05-25',
      component_family: 'Infotainment Head Unit',
      component_batch: 'HMI-B402',
      exposure_units: 8200,
      is_synthetic: true,
    },
    record_count: 59,
    target_record_count: 34,
    confidence_score: 88,
    confidence_band: 'High',
    has_denominator: true,
    observation_mode: 'Exposure-Adjusted Rate',
    target_rate_per_1k: 4.15,
    rate_lift: 13.8,
    z_score: 3.42,
    lead_time_weeks: 3.2,
    sparkline: [0.37, 0.49, 0.61, 0.98, 1.34, 1.71, 2.32, 2.93, 3.66, 4.15],
    evidence: {
      confidence_score: 88,
      confidence_band: 'High',
      factors: [
        {
          name: 'Exposure-Adjusted Rate Lift',
          score: 94,
          weight: '35%',
          detail: '4.15 per 1k units vs 0.30 baseline across Rev R2.1 (13.8x lift, Fisher p = 0.0001)',
        },
        {
          name: 'Temporal Change-Point Spike',
          score: 89,
          weight: '25%',
          detail: 'Sustained slope inflection detected at 2026-W26 (Z = 3.42σ, +3.2 wks ahead of keyword alert)',
        },
        {
          name: 'Semantic Cluster Coherence',
          score: 85,
          weight: '20%',
          detail: 'Mean cosine similarity 0.84 across English & Hinglish phrasing (44% missed by exact keywords)',
        },
        {
          name: 'Repeat-Visit Severity Signal',
          score: 79,
          weight: '20%',
          detail: '44% repeat service visit rate with frequent No-Trouble-Found (NTF) initial job cards',
        },
      ],
    },
    cohort_comparison: {
      has_denominator: true,
      observation_mode: 'Exposure-Adjusted Rate',
      target_count: 34,
      target_exposure: 8200,
      target_rate_per_1k: 4.15,
      baseline_rate_per_1k: 0.3,
      rate_lift: 13.8,
      fisher_p_value: 0.0001,
      cohorts: [
        {
          cohort_id: 'COH-ALPHA-ZXIP-R24',
          label: 'Hatchback Alpha ZXi+ SmartPlay · Rev R2.4',
          model: 'Hatchback Alpha (Demo)',
          variant: 'ZXi+ SmartPlay',
          software_revision: 'Rev R2.4',
          production_window: '2026-W22 to 2026-W30',
          component_batch: 'HMI-B402',
          is_target: true,
          complaint_count: 34,
          exposure_units: 8200,
          exposure_definition: 'In-service vehicles',
          rate_per_1k: 4.15,
          repeat_visit_pct: 44,
          is_synthetic: true,
        },
        {
          cohort_id: 'COH-ALPHA-ZXI-R21',
          label: 'Hatchback Alpha ZXi · Rev R2.1',
          model: 'Hatchback Alpha (Demo)',
          variant: 'ZXi',
          software_revision: 'Rev R2.1',
          production_window: '2026-W01 to 2026-W21',
          component_batch: 'HMI-B310',
          is_target: false,
          complaint_count: 14,
          exposure_units: 45000,
          exposure_definition: 'In-service vehicles',
          rate_per_1k: 0.31,
          repeat_visit_pct: 14,
          is_synthetic: true,
        },
        {
          cohort_id: 'COH-ALPHA-VXI-R21',
          label: 'Hatchback Alpha VXi · Rev R2.1',
          model: 'Hatchback Alpha (Demo)',
          variant: 'VXi',
          software_revision: 'Rev R2.1',
          production_window: '2025-W35 to 2025-W52',
          component_batch: 'HMI-B290',
          is_target: false,
          complaint_count: 11,
          exposure_units: 38000,
          exposure_definition: 'In-service vehicles',
          rate_per_1k: 0.29,
          repeat_visit_pct: 9,
          is_synthetic: true,
        },
      ],
    },
    temporal: {
      z_score: 3.42,
      change_point_week: '2026-W26',
      lead_time_weeks: 3.2,
      weeks: [
        { week: '2026-W23', target_count: 2, target_rate_per_1k: 0.24, baseline_rate_per_1k: 0.28, keyword_only_count: 1, is_change_point: false },
        { week: '2026-W24', target_count: 3, target_rate_per_1k: 0.37, baseline_rate_per_1k: 0.29, keyword_only_count: 1, is_change_point: false },
        { week: '2026-W25', target_count: 4, target_rate_per_1k: 0.49, baseline_rate_per_1k: 0.31, keyword_only_count: 2, is_change_point: false },
        { week: '2026-W26', target_count: 8, target_rate_per_1k: 0.98, baseline_rate_per_1k: 0.3, keyword_only_count: 3, is_change_point: true },
        { week: '2026-W27', target_count: 11, target_rate_per_1k: 1.34, baseline_rate_per_1k: 0.32, keyword_only_count: 4, is_change_point: false },
        { week: '2026-W28', target_count: 14, target_rate_per_1k: 1.71, baseline_rate_per_1k: 0.29, keyword_only_count: 5, is_change_point: false },
        { week: '2026-W29', target_count: 19, target_rate_per_1k: 2.32, baseline_rate_per_1k: 0.3, keyword_only_count: 7, is_change_point: false },
        { week: '2026-W30', target_count: 24, target_rate_per_1k: 2.93, baseline_rate_per_1k: 0.31, keyword_only_count: 9, is_change_point: false },
        { week: '2026-W31', target_count: 30, target_rate_per_1k: 3.66, baseline_rate_per_1k: 0.3, keyword_only_count: 11, is_change_point: false },
        { week: '2026-W32', target_count: 34, target_rate_per_1k: 4.15, baseline_rate_per_1k: 0.31, keyword_only_count: 13, is_change_point: false },
      ],
    },
    alternative_explanations: [
      'Phone OS update (iOS/Android Auto projection) coinciding with June–August period',
      'Increased dealer reporting after infotainment service bulletin',
      'Thermal soak during peak summer afternoon driving',
    ],
    data_gaps: [
      'CAN-bus crash dump logs not attached to customer complaint records',
      '22% of dealer job cards omit exact software build hash',
    ],
    decisions: [],
    records: [
      {
        id: 'REC-SIG-001-ALPHA-ZXIP-R24-001',
        source_type: 'SYNTHETIC_JOB_CARD',
        is_synthetic: true,
        vehicle_key: 'VEH-482910',
        cohort_id: 'COH-ALPHA-ZXIP-R24',
        cohort_label: 'ZXi+ SmartPlay · Rev R2.4',
        event_date: '2026-08-14',
        week_bucket: '2026-W33',
        language: 'hi-en (Hinglish)',
        raw_text: 'Screen hang ho gaya jab Android Auto navigation chal raha tha, touch bilkul kaam nahi kar raha.',
        normalised_symptom: 'INFOTAINMENT_DISPLAY_FREEZE',
        extracted_entities: {
          conditions: ['Android Auto active', 'Urban/Navigation load'],
          severity: 'High (Safety-adjacent HMI loss)',
          repair_actions: ['Hard reset'],
          exact_keyword_hit: false,
        },
        similarity_score: 0.92,
        repeat_visit: true,
        repair_action: 'No Trouble Found (NTF)',
        warranty_outcome: 'NTF / Monitored',
        mileage_band: '0-5k km',
      },
      {
        id: 'REC-SIG-001-ALPHA-ZXIP-R24-002',
        source_type: 'PUBLIC_NHTSA_STYLE',
        is_synthetic: false,
        vehicle_key: 'VEH-319044',
        cohort_id: 'COH-ALPHA-ZXIP-R24',
        cohort_label: 'ZXi+ SmartPlay · Rev R2.4',
        event_date: '2026-08-11',
        week_bucket: '2026-W32',
        language: 'en',
        raw_text: 'Center touchscreen froze completely while reverse camera was active; had to turn ignition off.',
        normalised_symptom: 'INFOTAINMENT_DISPLAY_FREEZE',
        extracted_entities: {
          conditions: ['Reverse gear engaged', 'Parking manoeuvre'],
          severity: 'High (Rear-view interruption)',
          repair_actions: ['Software reflash'],
          exact_keyword_hit: true,
        },
        similarity_score: 0.94,
        repeat_visit: true,
        repair_action: 'Software reflash / update',
        warranty_outcome: 'Claim Approved',
        mileage_band: '5k-10k km',
      },
      {
        id: 'REC-SIG-001-ALPHA-ZXIP-R24-003',
        source_type: 'SYNTHETIC_WARRANTY',
        is_synthetic: true,
        vehicle_key: 'VEH-774205',
        cohort_id: 'COH-ALPHA-ZXIP-R24',
        cohort_label: 'ZXi+ SmartPlay · Rev R2.4',
        event_date: '2026-08-06',
        week_bucket: '2026-W32',
        language: 'hi-en (Hinglish)',
        raw_text: 'Gaadi chalate time screen band ho gayi aur 10 second baad khud restart hui.',
        normalised_symptom: 'INFOTAINMENT_DISPLAY_FREEZE',
        extracted_entities: {
          conditions: ['In-motion driving'],
          severity: 'Moderate',
          repair_actions: ['Monitored'],
          exact_keyword_hit: false,
        },
        similarity_score: 0.87,
        repeat_visit: false,
        repair_action: 'No Trouble Found (NTF)',
        warranty_outcome: 'NTF / Monitored',
        mileage_band: '0-5k km',
      },
      {
        id: 'REC-SIG-001-ALPHA-ZXIP-R24-004',
        source_type: 'PUBLIC_NHTSA_STYLE',
        is_synthetic: false,
        vehicle_key: 'VEH-618302',
        cohort_id: 'COH-ALPHA-ZXIP-R24',
        cohort_label: 'ZXi+ SmartPlay · Rev R2.4',
        event_date: '2026-07-29',
        week_bucket: '2026-W31',
        language: 'en',
        raw_text: 'After 45 minutes on highway, infotainment display restarted on its own and dropped Bluetooth.',
        normalised_symptom: 'INFOTAINMENT_DISPLAY_FREEZE',
        extracted_entities: {
          conditions: ['Highway cruise (>45m)', 'Thermal soak'],
          severity: 'Moderate',
          repair_actions: ['Software reflash'],
          exact_keyword_hit: false,
        },
        similarity_score: 0.85,
        repeat_visit: true,
        repair_action: 'Software reflash / update',
        warranty_outcome: 'Claim Approved',
        mileage_band: '5k-10k km',
      },
    ],
    relationship_graph: {
      nodes: [
        { id: 'SYM:INFOTAINMENT_DISPLAY_FREEZE', type: 'symptom', label: 'INFOTAINMENT_DISPLAY_FREEZE', meta: 'Infotainment & HMI' },
        { id: 'COH:COH-ALPHA-ZXIP-R24', type: 'cohort', label: 'Hatchback Alpha ZXi+ SmartPlay', meta: '2026-W22 to 2026-W30' },
        { id: 'REV:Rev R2.4', type: 'revision', label: 'Rev R2.4', meta: 'Released 2026-05-25' },
        { id: 'BAT:HMI-B402', type: 'batch', label: 'Batch HMI-B402', meta: 'Infotainment Head Unit' },
        { id: 'VEH-482910', type: 'vehicle', label: 'VEH-482910', meta: '2026-08-14 · Repeat Visit' },
        { id: 'VEH-319044', type: 'vehicle', label: 'VEH-319044', meta: '2026-08-11 · Repeat Visit' },
        { id: 'VEH-774205', type: 'vehicle', label: 'VEH-774205', meta: '2026-08-06 · Single Visit' },
        { id: 'VEH-618302', type: 'vehicle', label: 'VEH-618302', meta: '2026-07-29 · Repeat Visit' },
      ],
      edges: [
        { from: 'SYM:INFOTAINMENT_DISPLAY_FREEZE', to: 'COH:COH-ALPHA-ZXIP-R24', label: '34 linked cases' },
        { from: 'COH:COH-ALPHA-ZXIP-R24', to: 'REV:Rev R2.4', label: 'time-stamped applicability' },
        { from: 'COH:COH-ALPHA-ZXIP-R24', to: 'BAT:HMI-B402', label: 'build window match' },
        { from: 'VEH-482910', to: 'SYM:INFOTAINMENT_DISPLAY_FREEZE', label: 'sim 0.92' },
        { from: 'VEH-319044', to: 'SYM:INFOTAINMENT_DISPLAY_FREEZE', label: 'sim 0.94' },
      ],
    },
  },
  'SIG-003': {
    id: 'SIG-003',
    title: 'Low-speed transmission shudder in stop-and-go traffic',
    normalised_symptom: 'LOW_SPEED_TRANSMISSION_SHUDDER',
    subsystem: 'Powertrain & Transmission',
    status: 'Under Investigation',
    assigned_owner: 'Rohan Deshmukh (Powertrain)',
    first_seen_date: '2026-05-18',
    hypothesis_type: 'Calibration-associated pattern (CAL-88B)',
    recommended_next_step:
      'Compare clutch touch-point adaptation drift between CAL-88B and CAL-84A on 10-vehicle urban crawl test fleet.',
    model_version: 'v1.2-tfidf-bayesian',
    is_synthetic_scenario: true,
    target_cohort: {
      id: 'COH-GAMMA-ZXI-C88',
      model: 'Sedan Gamma (Demo)',
      variant: 'ZXi AGS',
      model_year: 2026,
      production_window: '2026-W18 to 2026-W28',
      software_revision: 'CAL-88B',
      revision_release_date: '2026-04-27',
      component_family: 'AGS / Clutch Actuator',
      component_batch: 'TRN-882',
      exposure_units: 11400,
      is_synthetic: true,
    },
    record_count: 30,
    target_record_count: 22,
    confidence_score: 79,
    confidence_band: 'High',
    has_denominator: true,
    observation_mode: 'Exposure-Adjusted Rate',
    target_rate_per_1k: 1.93,
    rate_lift: 7.4,
    z_score: 2.86,
    lead_time_weeks: 2.6,
    sparkline: [0.26, 0.35, 0.53, 0.79, 1.05, 1.32, 1.58, 1.75, 1.93],
    evidence: {
      confidence_score: 79,
      confidence_band: 'High',
      factors: [
        { name: 'Exposure-Adjusted Rate Lift', score: 84, weight: '35%', detail: '1.93/1k vs 0.26/1k on CAL-84A (7.4x lift, p = 0.0004)' },
        { name: 'Temporal Change-Point Spike', score: 80, weight: '25%', detail: 'Inflection at 2026-W24 following urban fleet deliveries (Z = 2.86σ)' },
        { name: 'Semantic Cluster Coherence', score: 78, weight: '20%', detail: 'Captures Hinglish "jhatka", "shudder", "judder", and "RPM flare"' },
        { name: 'Repeat-Visit Severity Signal', score: 70, weight: '20%', detail: '32% repeat visits requesting clutch re-adaptation' },
      ],
    },
    cohort_comparison: {
      has_denominator: true,
      observation_mode: 'Exposure-Adjusted Rate',
      target_count: 22,
      target_exposure: 11400,
      target_rate_per_1k: 1.93,
      baseline_rate_per_1k: 0.26,
      rate_lift: 7.4,
      fisher_p_value: 0.0004,
      cohorts: [
        {
          cohort_id: 'COH-GAMMA-ZXI-C88',
          label: 'Sedan Gamma ZXi AGS · CAL-88B',
          model: 'Sedan Gamma (Demo)',
          variant: 'ZXi AGS',
          software_revision: 'CAL-88B',
          production_window: '2026-W18 to 2026-W28',
          component_batch: 'TRN-882',
          is_target: true,
          complaint_count: 22,
          exposure_units: 11400,
          exposure_definition: 'In-service vehicles',
          rate_per_1k: 1.93,
          repeat_visit_pct: 32,
          is_synthetic: true,
        },
        {
          cohort_id: 'COH-GAMMA-VXI-C84',
          label: 'Sedan Gamma VXi AGS · CAL-84A',
          model: 'Sedan Gamma (Demo)',
          variant: 'VXi AGS',
          software_revision: 'CAL-84A',
          production_window: '2025-W40 to 2026-W17',
          component_batch: 'TRN-810',
          is_target: false,
          complaint_count: 8,
          exposure_units: 31000,
          exposure_definition: 'In-service vehicles',
          rate_per_1k: 0.26,
          repeat_visit_pct: 12,
          is_synthetic: true,
        },
      ],
    },
    temporal: {
      z_score: 2.86,
      change_point_week: '2026-W24',
      lead_time_weeks: 2.6,
      weeks: [
        { week: '2026-W21', target_count: 3, target_rate_per_1k: 0.26, baseline_rate_per_1k: 0.22, keyword_only_count: 1, is_change_point: false },
        { week: '2026-W22', target_count: 4, target_rate_per_1k: 0.35, baseline_rate_per_1k: 0.24, keyword_only_count: 2, is_change_point: false },
        { week: '2026-W23', target_count: 6, target_rate_per_1k: 0.53, baseline_rate_per_1k: 0.25, keyword_only_count: 2, is_change_point: false },
        { week: '2026-W24', target_count: 9, target_rate_per_1k: 0.79, baseline_rate_per_1k: 0.26, keyword_only_count: 4, is_change_point: true },
        { week: '2026-W25', target_count: 12, target_rate_per_1k: 1.05, baseline_rate_per_1k: 0.26, keyword_only_count: 5, is_change_point: false },
        { week: '2026-W26', target_count: 15, target_rate_per_1k: 1.32, baseline_rate_per_1k: 0.25, keyword_only_count: 6, is_change_point: false },
        { week: '2026-W27', target_count: 18, target_rate_per_1k: 1.58, baseline_rate_per_1k: 0.27, keyword_only_count: 8, is_change_point: false },
        { week: '2026-W28', target_count: 22, target_rate_per_1k: 1.93, baseline_rate_per_1k: 0.26, keyword_only_count: 10, is_change_point: false },
      ],
    },
    alternative_explanations: [
      'Heavy monsoon traffic congestion increasing low-speed clutch thermal load',
      'Driver unfamiliarity with AGS creep behaviour on new deliveries',
    ],
    data_gaps: ['Ambient temperature and traffic density not captured in job cards'],
    decisions: [
      {
        id: 1,
        disposition: 'Under Investigation',
        reviewer: 'Rohan Deshmukh',
        note: 'Assigned urban crawl test fleet to compare CAL-88B vs CAL-84A clutch adaptation.',
        next_step: 'Complete 500 km urban telemetry verification.',
        created_at: '2026-08-02 11:20 UTC',
      },
    ],
    records: [
      {
        id: 'REC-SIG-003-GAMMA-ZXI-C88-001',
        source_type: 'SYNTHETIC_JOB_CARD',
        is_synthetic: true,
        vehicle_key: 'VEH-891043',
        cohort_id: 'COH-GAMMA-ZXI-C88',
        cohort_label: 'ZXi AGS · CAL-88B',
        event_date: '2026-08-09',
        week_bucket: '2026-W32',
        language: 'hi-en (Hinglish)',
        raw_text: 'AMT gear shift gives jhatka between 1st and 2nd gear in slow traffic.',
        normalised_symptom: 'LOW_SPEED_TRANSMISSION_SHUDDER',
        extracted_entities: {
          conditions: ['1st-to-2nd shift', 'Stop-and-go traffic'],
          severity: 'Moderate-High',
          repair_actions: ['Software reflash'],
          exact_keyword_hit: false,
        },
        similarity_score: 0.9,
        repeat_visit: true,
        repair_action: 'Software reflash / update',
        warranty_outcome: 'Claim Approved',
        mileage_band: '0-5k km',
      },
      {
        id: 'REC-SIG-003-GAMMA-ZXI-C88-002',
        source_type: 'PUBLIC_NHTSA_STYLE',
        is_synthetic: false,
        vehicle_key: 'VEH-223198',
        cohort_id: 'COH-GAMMA-ZXI-C88',
        cohort_label: 'ZXi AGS · CAL-88B',
        event_date: '2026-08-04',
        week_bucket: '2026-W32',
        language: 'en',
        raw_text: 'Noticeable shudder and hesitation when creeping in bumper-to-bumper traffic.',
        normalised_symptom: 'LOW_SPEED_TRANSMISSION_SHUDDER',
        extracted_entities: {
          conditions: ['Urban crawl'],
          severity: 'Moderate',
          repair_actions: ['Pending diagnosis'],
          exact_keyword_hit: true,
        },
        similarity_score: 0.88,
        repeat_visit: false,
        repair_action: 'Pending diagnosis',
        warranty_outcome: 'NTF / Monitored',
        mileage_band: '5k-10k km',
      },
    ],
    relationship_graph: {
      nodes: [
        { id: 'SYM:LOW_SPEED_TRANSMISSION_SHUDDER', type: 'symptom', label: 'LOW_SPEED_TRANSMISSION_SHUDDER', meta: 'Powertrain & Transmission' },
        { id: 'COH:COH-GAMMA-ZXI-C88', type: 'cohort', label: 'Sedan Gamma ZXi AGS', meta: '2026-W18 to 2026-W28' },
        { id: 'REV:CAL-88B', type: 'revision', label: 'CAL-88B', meta: 'Released 2026-04-27' },
        { id: 'BAT:TRN-882', type: 'batch', label: 'Batch TRN-882', meta: 'AGS / Clutch Actuator' },
        { id: 'VEH-891043', type: 'vehicle', label: 'VEH-891043', meta: '2026-08-09 · Repeat Visit' },
        { id: 'VEH-223198', type: 'vehicle', label: 'VEH-223198', meta: '2026-08-04 · Single Visit' },
      ],
      edges: [
        { from: 'SYM:LOW_SPEED_TRANSMISSION_SHUDDER', to: 'COH:COH-GAMMA-ZXI-C88', label: '22 linked cases' },
        { from: 'COH:COH-GAMMA-ZXI-C88', to: 'REV:CAL-88B', label: 'time-stamped applicability' },
        { from: 'COH:COH-GAMMA-ZXI-C88', to: 'BAT:TRN-882', label: 'build window match' },
      ],
    },
  },
  'SIG-002': {
    id: 'SIG-002',
    title: 'Reverse camera blackout / delayed video feed',
    normalised_symptom: 'REVERSE_CAMERA_BLACKOUT',
    subsystem: 'ADAS & Vision',
    status: 'Needs Engineering Validation',
    assigned_owner: 'Unassigned',
    first_seen_date: '2026-07-04',
    hypothesis_type: 'Count-based batch observation (Batch CAM-119 — denominator missing)',
    recommended_next_step:
      'Obtain in-service exposure count for Compact SUV Beta VXi (2026-W26..W34) to confirm rate lift, and inspect LVDS harness seating on Batch CAM-119.',
    model_version: 'v1.2-tfidf-bayesian',
    is_synthetic_scenario: true,
    target_cohort: {
      id: 'COH-BETA-VXI-R19',
      model: 'Compact SUV Beta (Demo)',
      variant: 'VXi',
      model_year: 2026,
      production_window: '2026-W26 to 2026-W34',
      software_revision: 'Rev R1.9',
      revision_release_date: '2026-06-22',
      component_family: 'Rear Vision Camera',
      component_batch: 'CAM-119',
      exposure_units: null,
      is_synthetic: true,
    },
    record_count: 24,
    target_record_count: 19,
    confidence_score: 64,
    confidence_band: 'Moderate',
    has_denominator: false,
    observation_mode: 'Count-Based Observation (Confidence Capped)',
    target_rate_per_1k: null,
    rate_lift: null,
    z_score: 2.15,
    lead_time_weeks: 1.8,
    sparkline: [1, 2, 2, 4, 5, 7, 10, 15, 19],
    evidence: {
      confidence_score: 64,
      confidence_band: 'Moderate',
      factors: [
        { name: 'Exposure-Adjusted Rate Lift', score: 45, weight: '35%', detail: 'Capped: exposure denominator unavailable for COH-BETA-VXI-R19' },
        { name: 'Temporal Change-Point Spike', score: 74, weight: '25%', detail: 'Raw count uptick at 2026-W30 (Z = 2.15σ)' },
        { name: 'Semantic Cluster Coherence', score: 82, weight: '20%', detail: 'Strong cluster across "black screen", "peeche wala camera", "no signal"' },
        { name: 'Repeat-Visit Severity Signal', score: 68, weight: '20%', detail: '37% repeat visits; harness vs module attribution split' },
      ],
    },
    cohort_comparison: {
      has_denominator: false,
      observation_mode: 'Count-Based Observation',
      target_count: 19,
      target_exposure: null,
      target_rate_per_1k: null,
      baseline_rate_per_1k: null,
      rate_lift: null,
      fisher_p_value: null,
      cohorts: [
        {
          cohort_id: 'COH-BETA-VXI-R19',
          label: 'Compact SUV Beta VXi · Rev R1.9',
          model: 'Compact SUV Beta (Demo)',
          variant: 'VXi',
          software_revision: 'Rev R1.9',
          production_window: '2026-W26 to 2026-W34',
          component_batch: 'CAM-119',
          is_target: true,
          complaint_count: 19,
          exposure_units: null,
          exposure_definition: 'Denominator unavailable',
          rate_per_1k: null,
          repeat_visit_pct: 37,
          is_synthetic: true,
        },
        {
          cohort_id: 'COH-BETA-ZXI-R18',
          label: 'Compact SUV Beta ZXi · Rev R1.8',
          model: 'Compact SUV Beta (Demo)',
          variant: 'ZXi',
          software_revision: 'Rev R1.8',
          production_window: '2026-W05 to 2026-W25',
          component_batch: 'CAM-104',
          is_target: false,
          complaint_count: 5,
          exposure_units: 29500,
          exposure_definition: 'In-service vehicles',
          rate_per_1k: 0.17,
          repeat_visit_pct: 20,
          is_synthetic: true,
        },
      ],
    },
    temporal: {
      z_score: 2.15,
      change_point_week: '2026-W30',
      lead_time_weeks: 1.8,
      weeks: [
        { week: '2026-W27', target_count: 1, target_rate_per_1k: 1, baseline_rate_per_1k: 0.2, keyword_only_count: 1, is_change_point: false },
        { week: '2026-W28', target_count: 3, target_rate_per_1k: 3, baseline_rate_per_1k: 0.2, keyword_only_count: 2, is_change_point: false },
        { week: '2026-W29', target_count: 5, target_rate_per_1k: 5, baseline_rate_per_1k: 0.25, keyword_only_count: 3, is_change_point: false },
        { week: '2026-W30', target_count: 10, target_rate_per_1k: 10, baseline_rate_per_1k: 0.22, keyword_only_count: 5, is_change_point: true },
        { week: '2026-W31', target_count: 15, target_rate_per_1k: 15, baseline_rate_per_1k: 0.21, keyword_only_count: 8, is_change_point: false },
        { week: '2026-W32', target_count: 19, target_rate_per_1k: 19, baseline_rate_per_1k: 0.2, keyword_only_count: 10, is_change_point: false },
      ],
    },
    alternative_explanations: [
      'Exposure denominator unavailable for target sub-batch; volume may explain raw count',
      'Moisture ingress during monsoon wash/rain rather than camera module fault',
    ],
    data_gaps: [
      'Missing exposure denominator (units in-service) for COH-BETA-VXI-R19',
      'Dealer warranty codes split between "camera" and "wiring harness"',
    ],
    decisions: [],
    records: [
      {
        id: 'REC-SIG-002-BETA-VXI-R19-001',
        source_type: 'SYNTHETIC_JOB_CARD',
        is_synthetic: true,
        vehicle_key: 'VEH-554019',
        cohort_id: 'COH-BETA-VXI-R19',
        cohort_label: 'VXi · Rev R1.9',
        event_date: '2026-08-12',
        week_bucket: '2026-W33',
        language: 'hi-en (Hinglish)',
        raw_text: 'Peeche wala camera bilkul black ho gaya reverse lagane par.',
        normalised_symptom: 'REVERSE_CAMERA_BLACKOUT',
        extracted_entities: {
          conditions: ['Reverse gear engaged'],
          severity: 'High (Vision blind-spot)',
          repair_actions: ['Pending diagnosis'],
          exact_keyword_hit: false,
        },
        similarity_score: 0.91,
        repeat_visit: true,
        repair_action: 'Pending diagnosis',
        warranty_outcome: 'NTF / Monitored',
        mileage_band: '0-5k km',
      },
    ],
    relationship_graph: {
      nodes: [
        { id: 'SYM:REVERSE_CAMERA_BLACKOUT', type: 'symptom', label: 'REVERSE_CAMERA_BLACKOUT', meta: 'ADAS & Vision' },
        { id: 'COH:COH-BETA-VXI-R19', type: 'cohort', label: 'Compact SUV Beta VXi', meta: '2026-W26 to 2026-W34' },
        { id: 'REV:Rev R1.9', type: 'revision', label: 'Rev R1.9', meta: 'Released 2026-06-22' },
        { id: 'BAT:CAM-119', type: 'batch', label: 'Batch CAM-119', meta: 'Rear Vision Camera' },
        { id: 'VEH-554019', type: 'vehicle', label: 'VEH-554019', meta: '2026-08-12 · Repeat Visit' },
      ],
      edges: [
        { from: 'SYM:REVERSE_CAMERA_BLACKOUT', to: 'COH:COH-BETA-VXI-R19', label: '19 linked cases' },
        { from: 'COH:COH-BETA-VXI-R19', to: 'REV:Rev R1.9', label: 'time-stamped applicability' },
        { from: 'COH:COH-BETA-VXI-R19', to: 'BAT:CAM-119', label: 'build window match' },
      ],
    },
  },
  'SIG-004': {
    id: 'SIG-004',
    title: 'Cabin AC cooling drop at traffic idle',
    normalised_symptom: 'HVAC_IDLE_COOLING_DROP',
    subsystem: 'HVAC & Thermal',
    status: 'Needs More Data',
    assigned_owner: 'Ananya Sen (Thermal Systems)',
    first_seen_date: '2026-05-02',
    hypothesis_type: 'Weak seasonal / confounded pattern (low confidence)',
    recommended_next_step:
      'Stratify complaints by city ambient temperature (>42°C) before opening hardware investigation; likely seasonal confounding.',
    model_version: 'v1.2-tfidf-bayesian',
    is_synthetic_scenario: true,
    target_cohort: {
      id: 'COH-DELTA-LXI-H12',
      model: 'MPV Delta (Demo)',
      variant: 'LXi',
      model_year: 2026,
      production_window: '2026-W14 to 2026-W26',
      software_revision: 'HVAC-1.2',
      revision_release_date: '2026-04-01',
      component_family: 'HVAC Compressor Control',
      component_batch: 'AC-410',
      exposure_units: 19000,
      is_synthetic: true,
    },
    record_count: 15,
    target_record_count: 15,
    confidence_score: 38,
    confidence_band: 'Low',
    has_denominator: true,
    observation_mode: 'Exposure-Adjusted Rate',
    target_rate_per_1k: 0.79,
    rate_lift: 1.3,
    z_score: 0.88,
    lead_time_weeks: 0.4,
    sparkline: [0.32, 0.42, 0.63, 0.79, 0.74, 0.58, 0.53],
    evidence: {
      confidence_score: 38,
      confidence_band: 'Low',
      factors: [
        { name: 'Exposure-Adjusted Rate Lift', score: 28, weight: '35%', detail: '1.3x lift vs baseline — statistically indistinguishable from seasonal noise' },
        { name: 'Temporal Change-Point Spike', score: 34, weight: '25%', detail: 'No persistent change-point (Z = 0.88σ, plateaus after heatwave)' },
        { name: 'Semantic Cluster Coherence', score: 66, weight: '20%', detail: 'Coherent symptom cluster across AC idle complaints' },
        { name: 'Repeat-Visit Severity Signal', score: 30, weight: '20%', detail: 'Low repeat visit rate (13%), mostly customer education' },
      ],
    },
    cohort_comparison: {
      has_denominator: true,
      observation_mode: 'Exposure-Adjusted Rate',
      target_count: 15,
      target_exposure: 19000,
      target_rate_per_1k: 0.79,
      baseline_rate_per_1k: 0.61,
      rate_lift: 1.3,
      fisher_p_value: 0.41,
      cohorts: [
        {
          cohort_id: 'COH-DELTA-LXI-H12',
          label: 'MPV Delta LXi · HVAC-1.2',
          model: 'MPV Delta (Demo)',
          variant: 'LXi',
          software_revision: 'HVAC-1.2',
          production_window: '2026-W14 to 2026-W26',
          component_batch: 'AC-410',
          is_target: true,
          complaint_count: 15,
          exposure_units: 19000,
          exposure_definition: 'In-service vehicles',
          rate_per_1k: 0.79,
          repeat_visit_pct: 13,
          is_synthetic: true,
        },
      ],
    },
    temporal: {
      z_score: 0.88,
      change_point_week: null,
      lead_time_weeks: 0.4,
      weeks: [
        { week: '2026-W20', target_count: 6, target_rate_per_1k: 0.32, baseline_rate_per_1k: 0.3, keyword_only_count: 3, is_change_point: false },
        { week: '2026-W21', target_count: 8, target_rate_per_1k: 0.42, baseline_rate_per_1k: 0.4, keyword_only_count: 4, is_change_point: false },
        { week: '2026-W22', target_count: 12, target_rate_per_1k: 0.63, baseline_rate_per_1k: 0.58, keyword_only_count: 6, is_change_point: false },
        { week: '2026-W23', target_count: 15, target_rate_per_1k: 0.79, baseline_rate_per_1k: 0.64, keyword_only_count: 8, is_change_point: false },
        { week: '2026-W24', target_count: 14, target_rate_per_1k: 0.74, baseline_rate_per_1k: 0.61, keyword_only_count: 7, is_change_point: false },
      ],
    },
    alternative_explanations: [
      'Regional heatwave (>43°C ambient) affecting all HVAC revisions equally',
      'Recent dealer AC check-up campaign increased customer awareness & reporting',
    ],
    data_gaps: [
      'No ambient temperature telemetry linked to complaint timestamp',
      'Insufficient matched-cohort contrast against 2025 LXi units',
    ],
    decisions: [
      {
        id: 2,
        disposition: 'Needs More Data',
        reviewer: 'Ananya Sen',
        note: 'High seasonal heatwave confounding; holding hardware escalation until city stratification.',
        next_step: 'Stratify by regional ambient temperature.',
        created_at: '2026-07-18 09:45 UTC',
      },
    ],
    records: [
      {
        id: 'REC-SIG-004-DELTA-LXI-H12-001',
        source_type: 'PUBLIC_NHTSA_STYLE',
        is_synthetic: false,
        vehicle_key: 'VEH-118904',
        cohort_id: 'COH-DELTA-LXI-H12',
        cohort_label: 'LXi · HVAC-1.2',
        event_date: '2026-06-21',
        week_bucket: '2026-W25',
        language: 'hi-en (Hinglish)',
        raw_text: 'Traffic mein rukne par AC thandi hawa dena kam kar deta hai.',
        normalised_symptom: 'HVAC_IDLE_COOLING_DROP',
        extracted_entities: {
          conditions: ['Traffic idle', 'Peak summer'],
          severity: 'Low-Moderate',
          repair_actions: ['No Trouble Found (NTF)'],
          exact_keyword_hit: false,
        },
        similarity_score: 0.81,
        repeat_visit: false,
        repair_action: 'No Trouble Found (NTF)',
        warranty_outcome: 'NTF / Monitored',
        mileage_band: '5k-10k km',
      },
    ],
    relationship_graph: {
      nodes: [
        { id: 'SYM:HVAC_IDLE_COOLING_DROP', type: 'symptom', label: 'HVAC_IDLE_COOLING_DROP', meta: 'HVAC & Thermal' },
        { id: 'COH:COH-DELTA-LXI-H12', type: 'cohort', label: 'MPV Delta LXi', meta: '2026-W14 to 2026-W26' },
        { id: 'REV:HVAC-1.2', type: 'revision', label: 'HVAC-1.2', meta: 'Released 2026-04-01' },
        { id: 'BAT:AC-410', type: 'batch', label: 'Batch AC-410', meta: 'HVAC Compressor Control' },
        { id: 'VEH-118904', type: 'vehicle', label: 'VEH-118904', meta: '2026-06-21 · Single Visit' },
      ],
      edges: [
        { from: 'SYM:HVAC_IDLE_COOLING_DROP', to: 'COH:COH-DELTA-LXI-H12', label: '15 linked cases' },
        { from: 'COH:COH-DELTA-LXI-H12', to: 'REV:HVAC-1.2', label: 'time-stamped applicability' },
        { from: 'COH:COH-DELTA-LXI-H12', to: 'BAT:AC-410', label: 'build window match' },
      ],
    },
  },
};

// Deep clone mutable state for interactive demo fallback
const demoStore: Record<string, SignalDetail> = JSON.parse(JSON.stringify(INITIAL_DETAILS));

function toSummary(d: SignalDetail): SignalSummary {
  return {
    id: d.id,
    title: d.title,
    normalised_symptom: d.normalised_symptom,
    subsystem: d.subsystem,
    status: d.status,
    assigned_owner: d.assigned_owner,
    first_seen_date: d.first_seen_date,
    hypothesis_type: d.hypothesis_type,
    recommended_next_step: d.recommended_next_step,
    model_version: d.model_version,
    is_synthetic_scenario: d.is_synthetic_scenario,
    target_cohort: d.target_cohort,
    record_count: d.record_count,
    target_record_count: d.target_record_count,
    confidence_score: d.confidence_score,
    confidence_band: d.confidence_band,
    has_denominator: d.has_denominator,
    observation_mode: d.observation_mode,
    target_rate_per_1k: d.target_rate_per_1k,
    rate_lift: d.rate_lift,
    z_score: d.z_score,
    lead_time_weeks: d.lead_time_weeks,
    sparkline: d.sparkline,
  };
}

export function mockFetchSignals() {
  const list = Object.values(demoStore)
    .map(toSummary)
    .sort((a, b) => b.confidence_score - a.confidence_score);
  const total = Object.values(demoStore).reduce((acc, s) => acc + s.record_count, 0);
  return {
    signals: list,
    total_records: total,
    cohorts: COHORTS,
  };
}

export function mockFetchSignalDetail(id: string): SignalDetail {
  return JSON.parse(JSON.stringify(demoStore[id] || demoStore['SIG-001']));
}

export function mockSubmitFeedback(
  signalId: string,
  payload: { disposition: string; reviewer: string; note: string; next_step?: string }
): SignalDetail {
  const sig = demoStore[signalId];
  if (!sig) throw new Error('Signal not found');
  sig.status = payload.disposition;
  if (payload.reviewer) sig.assigned_owner = payload.reviewer;
  if (payload.next_step) sig.recommended_next_step = payload.next_step;
  sig.decisions.unshift({
    id: Date.now(),
    disposition: payload.disposition,
    reviewer: payload.reviewer || 'Quality Engineer',
    note: payload.note.trim() || `Disposition updated to ${payload.disposition}`,
    next_step: payload.next_step || null,
    created_at: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
  });
  return JSON.parse(JSON.stringify(sig));
}

export function mockFetchBrief(signalId: string) {
  const p = demoStore[signalId] || demoStore['SIG-001'];
  const md = [
    `# FleetSignal Engineering Investigation Brief — ${p.id}`,
    `**Notice:** Prototype output using public-style complaints + clearly labelled synthetic metadata. Not an official Maruti Suzuki product or confirmed defect.`,
    '',
    '## 1. Signal Summary',
    `- **Signal:** ${p.title}`,
    `- **Normalised Symptom:** \`${p.normalised_symptom}\` (${p.subsystem})`,
    `- **Target Cohort:** ${p.target_cohort.model} ${p.target_cohort.variant} | ${p.target_cohort.software_revision} | Batch \`${p.target_cohort.component_batch}\` (${p.target_cohort.production_window})`,
    `- **Status:** ${p.status} | **Owner:** ${p.assigned_owner}`,
    `- **Confidence Score:** ${p.confidence_score}/100 (${p.confidence_band}) | **Mode:** ${p.observation_mode}`,
    '',
    '## 2. Quantitative Evidence',
    `- **Target Cohort Cases:** ${p.target_record_count} | **Exposure:** ${p.target_cohort.exposure_units || 'Unavailable'}`,
    `- **Rate per 1,000 vehicles:** ${p.target_rate_per_1k ?? 'N/A (Count-based)'} (Lift: ${p.rate_lift ?? 'N/A'}x)`,
    `- **Temporal Spike Z-Score:** ${p.z_score} | **Lead Time vs Keyword Baseline:** +${p.lead_time_weeks} weeks`,
    '',
    '### Scoring Factors',
    ...p.evidence.factors.map((f) => `- **${f.name}** (${f.weight}): ${f.score}/100 — ${f.detail}`),
    '',
    '## 3. Alternative Explanations & Counter-Evidence',
    ...p.alternative_explanations.map((a) => `- ${a}`),
    '',
    '## 4. Data Gaps & Missingness',
    ...p.data_gaps.map((g) => `- ${g}`),
    '',
    '## 5. Recommended Next Verification Step',
    p.recommended_next_step,
  ].join('\n');

  return {
    signal_id: p.id,
    generated_at: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
    markdown: md,
  };
}

export function mockAnalyzeComplaint(payload: {
  text: string;
  ingest: boolean;
  cohort_id?: string;
  repeat_visit?: boolean;
}): NlpAnalysisResult {
  const lower = payload.text.toLowerCase();
  const isHinglish = /(gaadi|hai|ho |gayi|gaya|jhatka|peeche|thanda|chalate|baad|mein|nahi|kar raha)/.test(lower);

  let normalised_symptom = 'INFOTAINMENT_DISPLAY_FREEZE';
  let symptom_label = 'Infotainment Display Freeze / Reboot';
  let subsystem = 'Infotainment & HMI';
  let signalId = 'SIG-001';
  let phrases: string[] = [];
  let exactHit = false;

  if (/(reverse|peeche|backup|camera|no signal|rear vision)/.test(lower) && !/(infotainment|carplay|touchscreen)/.test(lower)) {
    normalised_symptom = 'REVERSE_CAMERA_BLACKOUT';
    symptom_label = 'Reverse Camera Blackout / Delay';
    subsystem = 'ADAS & Vision';
    signalId = 'SIG-002';
    phrases = ['reverse', 'camera', 'black', 'peeche wala camera', 'no signal'].filter((w) => lower.includes(w));
    exactHit = lower.includes('reverse camera blackout');
  } else if (/(jhatka|shudder|judder|amt|ags|gear|clutch|creep|traffic)/.test(lower) && !/(ac|cooling|thandi)/.test(lower)) {
    normalised_symptom = 'LOW_SPEED_TRANSMISSION_SHUDDER';
    symptom_label = 'Low-Speed AGS / AMT Shudder';
    subsystem = 'Powertrain & Transmission';
    signalId = 'SIG-003';
    phrases = ['jhatka', 'shudder', 'gear', 'traffic', 'amt', 'creep'].filter((w) => lower.includes(w));
    exactHit = lower.includes('transmission shudder');
  } else if (/(ac|cooling|thandi|blower|warm|idle|heat)/.test(lower) && !/(screen|display|infotainment)/.test(lower)) {
    normalised_symptom = 'HVAC_IDLE_COOLING_DROP';
    symptom_label = 'Cabin AC Cooling Drop at Idle';
    subsystem = 'HVAC & Thermal';
    signalId = 'SIG-004';
    phrases = ['ac', 'thandi', 'cooling', 'idle', 'traffic'].filter((w) => lower.includes(w));
    exactHit = lower.includes('cooling drop');
  } else {
    phrases = ['infotainment', 'screen', 'hang', 'blank', 'restart', 'reboot', 'froze', 'carplay', 'touchscreen'].filter((w) =>
      lower.includes(w)
    );
    exactHit = lower.includes('infotainment freeze') || lower.includes('display freeze');
  }

  const conditions: string[] = [];
  if (lower.includes('highway')) conditions.push('Highway cruise');
  if (lower.includes('traffic')) conditions.push('Stop-and-go traffic');
  if (lower.includes('reverse') || lower.includes('parking')) conditions.push('Reverse / Parking');
  if (lower.includes('carplay') || lower.includes('android auto')) conditions.push('Smartphone projection');
  if (conditions.length === 0) conditions.push('Normal urban driving');

  const sig = demoStore[signalId];
  const confidence = Math.min(0.95, 0.74 + phrases.length * 0.04);

  const result: NlpAnalysisResult = {
    language: isHinglish ? 'hi-en (Hinglish)' : 'en',
    normalised_symptom,
    symptom_label,
    subsystem,
    confidence: Number(confidence.toFixed(2)),
    matched_phrases: phrases,
    entities: {
      conditions,
      severity: signalId === 'SIG-004' ? 'Low-Moderate' : 'High (Safety / Drivability HMI)',
      repair_actions: ['Pending verification'],
      exact_keyword_hit: exactHit,
    },
    class_scores: {
      INFOTAINMENT_DISPLAY_FREEZE: signalId === 'SIG-001' ? confidence : 0.08,
      REVERSE_CAMERA_BLACKOUT: signalId === 'SIG-002' ? confidence : 0.11,
      LOW_SPEED_TRANSMISSION_SHUDDER: signalId === 'SIG-003' ? confidence : 0.06,
      HVAC_IDLE_COOLING_DROP: signalId === 'SIG-004' ? confidence : 0.05,
    },
    nearest_records: sig.records.slice(0, 3).map((r) => ({
      record_id: r.id,
      raw_text: r.raw_text,
      normalised_symptom: r.normalised_symptom,
      similarity: r.similarity_score,
    })),
  };

  if (payload.ingest && sig) {
    const newId = `REC-LIVE-${Math.floor(Date.now() / 1000).toString().slice(-5)}`;
    const cohort = COHORTS.find((c) => c.id === payload.cohort_id) || COHORTS[0];
    sig.record_count += 1;
    sig.target_record_count += 1;
    sig.records.unshift({
      id: newId,
      source_type: 'LIVE_USER_INPUT',
      is_synthetic: true,
      vehicle_key: `VEH-LIVE-${Math.floor(1000 + Math.random() * 8999)}`,
      cohort_id: cohort.id,
      cohort_label: cohort.label.split('(')[0].trim(),
      event_date: new Date().toISOString().slice(0, 10),
      week_bucket: '2026-W33',
      language: result.language,
      raw_text: payload.text,
      normalised_symptom,
      extracted_entities: result.entities,
      similarity_score: result.confidence,
      repeat_visit: Boolean(payload.repeat_visit),
      repair_action: 'Pending diagnosis',
      warranty_outcome: 'Pending',
      mileage_band: '0-5k km',
    });
    result.ingested_record_id = newId;
    result.linked_signal_id = signalId;
  }

  return result;
}

export function mockFetchEvaluation(): EvaluationData {
  const total = Object.values(demoStore).reduce((acc, s) => acc + s.record_count, 0);
  return {
    metrics: [
      {
        metric: 'Cluster Quality (Precision)',
        value: '91.4%',
        baseline: '64.0% (Keyword)',
        how_evaluated: 'Human-labelled stratified sample of 50 multilingual & colloquial complaints',
      },
      {
        metric: 'Detection Lead Time',
        value: '+3.2 weeks earlier',
        baseline: '0 weeks (Keyword/Raw Count)',
        how_evaluated: 'Time-ordered back-test without future leakage on Rev R2.4 cluster',
      },
      {
        metric: 'False-Alert Burden',
        value: '12.5%',
        baseline: '41.0% (Raw Count)',
        how_evaluated: 'Confounded signals (e.g. SIG-004 HVAC) held as Needs More Data',
      },
      {
        metric: 'Cohort Localisation (Top-1)',
        value: '100% (3/3 rate-backed)',
        baseline: '33% (Raw Count)',
        how_evaluated: 'Exposure-adjusted rate correctly isolates Rev R2.4 over high-volume R2.1',
      },
      {
        metric: 'Semantic vs Keyword Recall',
        value: '100.0%',
        baseline: '52.3% (exact keyword hits)',
        how_evaluated: 'Live corpus comparison across English + Hinglish phrasing',
      },
    ],
    limitations_register: [
      {
        area: 'Data Provenance',
        limitation: 'Uses public-style complaint patterns + clearly labelled synthetic metadata (revisions, batches, exposure).',
        mitigation: 'Cannot prove Maruti-specific defect discovery until tested on authorised OEM records.',
      },
      {
        area: 'Missing Exposure Denominators',
        limitation: 'Some sub-batches (e.g. SIG-002 CAM-119) lack in-service vehicle counts.',
        mitigation: 'Automatically labelled Count-Based Observation with confidence capped at 68%.',
      },
      {
        area: 'Association vs. Causation',
        limitation: 'A software revision or batch spike may correlate with seasonal or campaign effects.',
        mitigation: 'Every alert displays alternative explanations and requires engineer validation.',
      },
    ],
    vocabulary_size: 14,
    total_records: total,
  };
}
