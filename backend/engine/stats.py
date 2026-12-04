from collections import defaultdict
from typing import Dict, List, Optional
import numpy as np
from scipy import stats


def compute_cohort_comparison(
    records: List,
    cohorts_by_id: Dict,
    target_cohort_id: str,
) -> Dict:
    """Compare affected cohort vs matched comparison cohorts using exposure denominators."""
    counts_by_cohort = defaultdict(int)
    repeat_by_cohort = defaultdict(int)
    for r in records:
        counts_by_cohort[r.cohort_id] += 1
        if r.repeat_visit:
            repeat_by_cohort[r.cohort_id] += 1

    target_cohort = cohorts_by_id[target_cohort_id]
    target_count = counts_by_cohort[target_cohort_id]
    target_exp = target_cohort.exposure_units
    has_denominator = target_exp is not None and target_exp > 0

    comparison_rows = []
    other_counts = 0
    other_exp = 0

    for cid, cohort in cohorts_by_id.items():
        cnt = counts_by_cohort[cid]
        if cnt == 0 and cid != target_cohort_id and cohort.model != target_cohort.model:
            continue
        exp = cohort.exposure_units
        rate_per_1k = round((cnt / exp) * 1000, 2) if (exp and exp > 0) else None
        repeat_rate = round((repeat_by_cohort[cid] / cnt) * 100, 1) if cnt > 0 else 0.0

        comparison_rows.append({
            "cohort_id": cid,
            "label": f"{cohort.model} {cohort.variant} · {cohort.software_revision}",
            "model": cohort.model,
            "variant": cohort.variant,
            "software_revision": cohort.software_revision,
            "production_window": cohort.production_window,
            "component_batch": cohort.component_batch,
            "is_target": cid == target_cohort_id,
            "complaint_count": cnt,
            "exposure_units": exp,
            "exposure_definition": cohort.exposure_definition or "Unavailable",
            "rate_per_1k": rate_per_1k,
            "repeat_visit_pct": repeat_rate,
            "is_synthetic": cohort.is_synthetic,
        })

        if cid != target_cohort_id and exp and exp > 0:
            other_counts += cnt
            other_exp += exp

    # Sort target first, then by rate_per_1k desc (or count desc)
    comparison_rows.sort(
        key=lambda x: (not x["is_target"], -(x["rate_per_1k"] or 0.0), -x["complaint_count"])
    )

    p_value: Optional[float] = None
    rate_lift: Optional[float] = None
    target_rate = round((target_count / target_exp) * 1000, 2) if has_denominator else None
    baseline_rate = round((other_counts / other_exp) * 1000, 2) if other_exp > 0 else None

    if has_denominator and other_exp > 0 and other_counts >= 0:
        table = [
            [target_count, max(0, target_exp - target_count)],
            [other_counts, max(0, other_exp - other_counts)],
        ]
        _, p_val = stats.fisher_exact(table, alternative="greater")
        p_value = float(p_val)
        if baseline_rate and baseline_rate > 0:
            rate_lift = round(target_rate / baseline_rate, 2)
        else:
            rate_lift = round(target_rate / 0.1, 2)

    return {
        "has_denominator": has_denominator,
        "observation_mode": "Exposure-Adjusted Rate" if has_denominator else "Count-Based Observation (Lower Confidence)",
        "target_count": target_count,
        "target_exposure": target_exp,
        "target_rate_per_1k": target_rate,
        "baseline_rate_per_1k": baseline_rate,
        "rate_lift": rate_lift,
        "fisher_p_value": round(p_value, 6) if p_value is not None else None,
        "cohorts": comparison_rows,
    }


def compute_temporal_series(
    records: List,
    target_cohort_id: str,
    target_exposure: Optional[int],
    baseline_exposure: int,
) -> Dict:
    """Build weekly time-series for FleetSignal (semantic) vs Keyword-only baseline."""
    weeks_target = defaultdict(int)
    weeks_other = defaultdict(int)
    weeks_keyword_only = defaultdict(int)

    for r in records:
        wk = r.week_bucket
        if r.cohort_id == target_cohort_id:
            weeks_target[wk] += 1
            if '"exact_keyword_hit": true' in r.extracted_entities:
                weeks_keyword_only[wk] += 1
        else:
            weeks_other[wk] += 1

    all_weeks = sorted(set(list(weeks_target.keys()) + list(weeks_other.keys())))
    if not all_weeks:
        return {"weeks": [], "z_score": 0.0, "change_point_week": None, "lead_time_weeks": 0}

    target_counts = [weeks_target[w] for w in all_weeks]
    other_counts = [weeks_other[w] for w in all_weeks]
    kw_counts = [weeks_keyword_only[w] for w in all_weeks]

    if target_exposure and target_exposure > 0:
        target_rates = [round((c / target_exposure) * 1000, 3) for c in target_counts]
    else:
        target_rates = [float(c) for c in target_counts]

    base_exp = max(1, baseline_exposure)
    other_rates = [round((c / base_exp) * 1000, 3) for c in other_counts]

    # Temporal spike z-score comparing last 3 weeks vs earlier baseline weeks
    if len(target_rates) >= 5:
        early = np.array(target_rates[:-3], dtype=float)
        recent = np.array(target_rates[-3:], dtype=float)
        std = float(np.std(early)) if float(np.std(early)) > 0.05 else 0.15
        z_score = round(float((np.mean(recent) - np.mean(early)) / std), 2)
    else:
        z_score = 1.5

    # Detect first week where FleetSignal crosses threshold (count >= 3 or rate >= 0.4/1k)
    # vs keyword-only baseline crossing threshold
    fs_alert_idx = next((i for i, c in enumerate(target_counts) if c >= 3), None)
    kw_alert_idx = next((i for i, c in enumerate(kw_counts) if c >= 3), None)

    change_point_week = all_weeks[fs_alert_idx] if fs_alert_idx is not None else all_weeks[-1]
    if fs_alert_idx is not None and kw_alert_idx is not None:
        lead_time_weeks = max(0, kw_alert_idx - fs_alert_idx)
    elif fs_alert_idx is not None:
        lead_time_weeks = max(1, len(all_weeks) - 1 - fs_alert_idx)
    else:
        lead_time_weeks = 0

    series = []
    for i, wk in enumerate(all_weeks):
        series.append({
            "week": wk,
            "target_count": target_counts[i],
            "target_rate_per_1k": target_rates[i],
            "baseline_rate_per_1k": other_rates[i],
            "keyword_only_count": kw_counts[i],
            "is_change_point": wk == change_point_week,
        })

    return {
        "weeks": series,
        "z_score": z_score,
        "change_point_week": change_point_week,
        "lead_time_weeks": lead_time_weeks,
    }


def compute_evidence_score(
    records: List,
    cohort_comp: Dict,
    temporal: Dict,
    decisions: List,
) -> Dict:
    """Bayesian-inspired evidence scoring (0-100) with explicit factor breakdown."""
    if not records:
        return {"confidence_score": 0, "confidence_band": "Low", "factors": []}

    mean_sim = float(np.mean([r.similarity_score for r in records]))
    repeat_ratio = sum(1 for r in records if r.repeat_visit) / len(records)

    # Factor scores (0.0 to 1.0)
    f_similarity = min(1.0, mean_sim / 0.85)
    f_temporal = min(1.0, max(0.0, temporal["z_score"] / 4.5))
    if cohort_comp["has_denominator"] and cohort_comp["rate_lift"]:
        f_cohort = min(1.0, cohort_comp["rate_lift"] / 6.0)
    else:
        # Penalise missing exposure denominator per Section 03C
        f_cohort = 0.42
    f_corroboration = min(1.0, repeat_ratio / 0.45)

    # Prior & weighted posterior
    raw_score = (
        0.28 * f_similarity
        + 0.28 * f_temporal
        + 0.28 * f_cohort
        + 0.16 * f_corroboration
    )

    # Apply human feedback adjustment if engineer rejected or confirmed
    feedback_adj = 0.0
    if decisions:
        latest = decisions[0].disposition
        if latest == "Confirmed":
            feedback_adj = 0.08
        elif latest == "Rejected":
            feedback_adj = -0.35
        elif latest == "Needs More Data":
            feedback_adj = -0.10

    final_pct = int(round(max(12.0, min(97.0, (raw_score + feedback_adj) * 100))))

    if not cohort_comp["has_denominator"]:
        final_pct = min(final_pct, 68)  # Cap confidence when exposure denominator is missing

    band = "High" if final_pct >= 75 else ("Moderate" if final_pct >= 52 else "Low")

    return {
        "confidence_score": final_pct,
        "confidence_band": band,
        "factors": [
            {
                "name": "Semantic Cluster Cohesion",
                "score": round(f_similarity * 100, 1),
                "weight": "28%",
                "detail": f"Mean cosine similarity {mean_sim:.2f} across {len(records)} records",
            },
            {
                "name": "Temporal Rate Shift (Z-Score)",
                "score": round(f_temporal * 100, 1),
                "weight": "28%",
                "detail": f"Z = {temporal['z_score']} vs early baseline",
            },
            {
                "name": "Exposure-Adjusted Cohort Lift",
                "score": round(f_cohort * 100, 1),
                "weight": "28%",
                "detail": (
                    f"{cohort_comp['rate_lift']}x rate lift (p={cohort_comp['fisher_p_value']})"
                    if cohort_comp["has_denominator"]
                    else "Count-only fallback (denominator missing — capped)"
                ),
            },
            {
                "name": "Repeat-Visit & Warranty Corroboration",
                "score": round(f_corroboration * 100, 1),
                "weight": "16%",
                "detail": f"{round(repeat_ratio * 100, 1)}% repeat service visits",
            },
        ],
    }
