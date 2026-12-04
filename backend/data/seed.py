import json
import random
from datetime import datetime, timedelta
from models import (
    AuditLog,
    Base,
    ComplaintRecord,
    InvestigationDecision,
    Signal,
    VehicleCohort,
)
from engine.nlp import extract_entities


def _week_str(date_str: str) -> str:
    dt = datetime.strptime(date_str, "%Y-%m-%d")
    iso = dt.isocalendar()
    return f"{iso[0]}-W{iso[1]:02d}"


def seed_database(engine, SessionLocal):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(Signal).count() > 0:
            return  # Already seeded

        cohorts = [
            # Signal 1 cohorts (Infotainment Display Freeze)
            VehicleCohort(
                id="COH-ALPHA-ZXIP-R24",
                model="Hatchback Alpha (Demo)",
                variant="ZXi+ SmartPlay",
                model_year=2026,
                production_window="2026-W22 to 2026-W30",
                software_revision="Rev R2.4",
                revision_release_date="2026-05-25",
                component_family="Infotainment Head Unit",
                component_batch="HMI-B402",
                exposure_units=8200,
                exposure_definition="In-service vehicles (synthetic cohort denominator)",
                is_synthetic=True,
            ),
            VehicleCohort(
                id="COH-ALPHA-ZXI-R21",
                model="Hatchback Alpha (Demo)",
                variant="ZXi",
                model_year=2026,
                production_window="2026-W01 to 2026-W21",
                software_revision="Rev R2.1",
                revision_release_date="2026-01-10",
                component_family="Infotainment Head Unit",
                component_batch="HMI-B310",
                exposure_units=45000,
                exposure_definition="In-service vehicles (synthetic cohort denominator)",
                is_synthetic=True,
            ),
            VehicleCohort(
                id="COH-ALPHA-VXI-R21",
                model="Hatchback Alpha (Demo)",
                variant="VXi",
                model_year=2025,
                production_window="2025-W35 to 2025-W52",
                software_revision="Rev R2.1",
                revision_release_date="2025-09-01",
                component_family="Infotainment Head Unit",
                component_batch="HMI-B290",
                exposure_units=38000,
                exposure_definition="In-service vehicles (synthetic cohort denominator)",
                is_synthetic=True,
            ),
            # Signal 2 cohorts (Reverse Camera Blackout - missing denominator on target!)
            VehicleCohort(
                id="COH-BETA-VXI-R19",
                model="Compact SUV Beta (Demo)",
                variant="VXi",
                model_year=2026,
                production_window="2026-W26 to 2026-W34",
                software_revision="Rev R1.9",
                revision_release_date="2026-06-22",
                component_family="Rear Vision Camera",
                component_batch="CAM-119",
                exposure_units=None,  # Intentionally unavailable to show count-based observation rule
                exposure_definition=None,
                is_synthetic=True,
            ),
            VehicleCohort(
                id="COH-BETA-ZXI-R18",
                model="Compact SUV Beta (Demo)",
                variant="ZXi",
                model_year=2026,
                production_window="2026-W05 to 2026-W25",
                software_revision="Rev R1.8",
                revision_release_date="2026-02-02",
                component_family="Rear Vision Camera",
                component_batch="CAM-104",
                exposure_units=29500,
                exposure_definition="In-service vehicles (synthetic cohort denominator)",
                is_synthetic=True,
            ),
            # Signal 3 cohorts (Low-speed AMT/DCT Shudder)
            VehicleCohort(
                id="COH-GAMMA-ZXI-C88",
                model="Sedan Gamma (Demo)",
                variant="ZXi AGS",
                model_year=2026,
                production_window="2026-W18 to 2026-W28",
                software_revision="CAL-88B",
                revision_release_date="2026-04-27",
                component_family="AGS / Clutch Actuator",
                component_batch="TRN-882",
                exposure_units=11400,
                exposure_definition="In-service vehicles (synthetic cohort denominator)",
                is_synthetic=True,
            ),
            VehicleCohort(
                id="COH-GAMMA-VXI-C84",
                model="Sedan Gamma (Demo)",
                variant="VXi AGS",
                model_year=2025,
                production_window="2025-W40 to 2026-W17",
                software_revision="CAL-84A",
                revision_release_date="2025-10-05",
                component_family="AGS / Clutch Actuator",
                component_batch="TRN-810",
                exposure_units=31000,
                exposure_definition="In-service vehicles (synthetic cohort denominator)",
                is_synthetic=True,
            ),
            # Signal 4 cohorts (HVAC Idle Cooling Drop - Confounded)
            VehicleCohort(
                id="COH-DELTA-LXI-H12",
                model="MPV Delta (Demo)",
                variant="LXi",
                model_year=2026,
                production_window="2026-W14 to 2026-W26",
                software_revision="HVAC-1.2",
                revision_release_date="2026-04-01",
                component_family="HVAC Compressor Control",
                component_batch="AC-410",
                exposure_units=19000,
                exposure_definition="In-service vehicles (synthetic cohort denominator)",
                is_synthetic=True,
            ),
        ]
        db.add_all(cohorts)
        db.flush()

        signals = [
            Signal(
                id="SIG-001",
                title="Infotainment display freeze & spontaneous reboot",
                normalised_symptom="INFOTAINMENT_DISPLAY_FREEZE",
                subsystem="Infotainment & HMI",
                target_cohort_id="COH-ALPHA-ZXIP-R24",
                first_seen_date="2026-06-08",
                status="Needs Engineering Validation",
                assigned_owner="Priya Nair (HMI Quality)",
                recommended_next_step=(
                    "Pull 15 dealer job cards from Batch HMI-B402, verify Rev R2.4 thermal/CAN bus logs "
                    "during CarPlay + reverse-camera handoff, and check NTF repeat-visit rate."
                ),
                hypothesis_type="Revision- & batch-associated pattern (Rev R2.4 / HMI-B402)",
                alternative_explanations=json.dumps([
                    "Phone OS update (iOS/Android Auto projection) coinciding with June–August period",
                    "Increased dealer reporting after infotainment service bulletin",
                    "Thermal soak during peak summer afternoon driving",
                ]),
                data_gaps=json.dumps([
                    "CAN-bus crash dump logs not attached to customer complaint records",
                    "22% of dealer job cards omit exact software build hash",
                ]),
                is_synthetic_scenario=True,
            ),
            Signal(
                id="SIG-002",
                title="Reverse camera blackout / delayed video feed",
                normalised_symptom="REVERSE_CAMERA_BLACKOUT",
                subsystem="ADAS & Vision",
                target_cohort_id="COH-BETA-VXI-R19",
                first_seen_date="2026-07-04",
                status="Needs Engineering Validation",
                assigned_owner="Unassigned",
                recommended_next_step=(
                    "Obtain in-service exposure count for Compact SUV Beta VXi (2026-W26..W34) to confirm "
                    "rate lift, and inspect LVDS harness seating on Batch CAM-119."
                ),
                hypothesis_type="Count-based batch observation (Batch CAM-119 — denominator missing)",
                alternative_explanations=json.dumps([
                    "Exposure denominator unavailable for target sub-batch; volume may explain raw count",
                    "Moisture ingress during monsoon wash/rain rather than camera module fault",
                ]),
                data_gaps=json.dumps([
                    "Missing exposure denominator (units in-service) for COH-BETA-VXI-R19",
                    "Dealer warranty codes split between 'camera' and 'wiring harness'",
                ]),
                is_synthetic_scenario=True,
            ),
            Signal(
                id="SIG-003",
                title="Low-speed transmission shudder in stop-and-go traffic",
                normalised_symptom="LOW_SPEED_TRANSMISSION_SHUDDER",
                subsystem="Powertrain & Transmission",
                target_cohort_id="COH-GAMMA-ZXI-C88",
                first_seen_date="2026-05-18",
                status="Under Investigation",
                assigned_owner="Rohan Deshmukh (Powertrain)",
                recommended_next_step=(
                    "Compare clutch touch-point adaptation drift between CAL-88B and CAL-84A on "
                    "10-vehicle urban crawl test fleet."
                ),
                hypothesis_type="Calibration-associated pattern (CAL-88B)",
                alternative_explanations=json.dumps([
                    "Heavy monsoon traffic congestion increasing low-speed clutch thermal load",
                    "Driver unfamiliarity with AGS creep behaviour on new deliveries",
                ]),
                data_gaps=json.dumps([
                    "Ambient temperature and traffic density not captured in job cards",
                ]),
                is_synthetic_scenario=True,
            ),
            Signal(
                id="SIG-004",
                title="Cabin AC cooling drop at traffic idle",
                normalised_symptom="HVAC_IDLE_COOLING_DROP",
                subsystem="HVAC & Thermal",
                target_cohort_id="COH-DELTA-LXI-H12",
                first_seen_date="2026-05-02",
                status="Needs More Data",
                assigned_owner="Ananya Sen (Thermal Systems)",
                recommended_next_step=(
                    "Stratify complaints by city ambient temperature (>42°C) before opening hardware "
                    "investigation; likely seasonal confounding."
                ),
                hypothesis_type="Weak seasonal / confounded pattern (low confidence)",
                alternative_explanations=json.dumps([
                    "Regional heatwave (>43°C ambient) affecting all HVAC revisions equally",
                    "Recent dealer AC check-up campaign increased customer awareness & reporting",
                ]),
                data_gaps=json.dumps([
                    "No ambient temperature telemetry linked to complaint timestamp",
                    "Insufficient matched-cohort contrast against 2025 LXi units",
                ]),
                is_synthetic_scenario=True,
            ),
        ]
        db.add_all(signals)
        db.flush()

        rng = random.Random(42)

        def add_records(
            sig_id: str,
            sym_code: str,
            cohort_id: str,
            texts: list,
            start_date: str,
            days_span: int,
            count: int,
            sim_range: tuple,
            repeat_prob: float,
            source_mix: list,
            repair_choices: list,
        ):
            base_dt = datetime.strptime(start_date, "%Y-%m-%d")
            recs = []
            for i in range(count):
                # Bias recent weeks slightly upward for emerging signals
                offset = int((rng.random() ** 0.72) * days_span)
                dt = base_dt + timedelta(days=offset)
                d_str = dt.strftime("%Y-%m-%d")
                raw = texts[i % len(texts)]
                ents = extract_entities(raw)
                src = source_mix[i % len(source_mix)]
                rep = rng.random() < repeat_prob
                repair = repair_choices[i % len(repair_choices)]
                lang = "hi-en (Hinglish)" if any(w in raw.lower() for w in ["hai", "ho", "gaadi", "peeche", "thanda", "jhatka"]) else "en"
                recs.append(
                    ComplaintRecord(
                        id=f"REC-{sig_id}-{cohort_id.replace('COH-', '')}-{i+1:03d}",
                        source_type=src,
                        is_synthetic=(src != "PUBLIC_NHTSA_STYLE"),
                        vehicle_key=f"VEH-{rng.randint(100000, 999999)}",
                        cohort_id=cohort_id,
                        signal_id=sig_id,
                        event_date=d_str,
                        week_bucket=_week_str(d_str),
                        language=lang,
                        raw_text=raw,
                        normalised_symptom=sym_code,
                        extracted_entities=json.dumps(ents),
                        similarity_score=round(rng.uniform(*sim_range), 3),
                        repeat_visit=rep,
                        repair_action=repair,
                        warranty_outcome="Claim Approved" if rep and rng.random() < 0.6 else "NTF / Monitored",
                        mileage_band=rng.choice(["0-5k km", "5k-10k km", "10k-20k km"]),
                    )
                )
            db.add_all(recs)

        # --- SIG-001: Infotainment Display Freeze (Target cohort: high rate, varied wording!) ---
        s1_target_texts = [
            "Center touchscreen froze completely while reverse camera was active; had to turn ignition off.",
            "After 45 minutes on highway, infotainment display restarted on its own and dropped Bluetooth.",
            "Screen hang ho gaya jab Android Auto navigation chal raha tha, touch bilkul kaam nahi kar raha.",
            "Head unit went black screen suddenly while driving; audio kept playing but display stayed dead.",
            "Touchscreen becomes unresponsive during long drive in afternoon heat, then reboots.",
            "Display freeze during parking; reverse guidelines stuck on screen for 20 seconds.",
            "CarPlay disconnected and infotainment unit entered bootloop twice in one trip.",
            "Gaadi chalate time screen band ho gayi aur 10 second baad khud restart hui.",
            "Infotainment freeze reported by customer; dealer performed hard reset, NTF.",
            "System crashed and restarted while switching from FM radio to navigation.",
        ]
        add_records(
            "SIG-001", "INFOTAINMENT_DISPLAY_FREEZE", "COH-ALPHA-ZXIP-R24",
            s1_target_texts, "2026-06-08", 75, 34, (0.76, 0.94), 0.44,
            ["PUBLIC_NHTSA_STYLE", "SYNTHETIC_JOB_CARD", "SYNTHETIC_WARRANTY"],
            ["No Trouble Found (NTF)", "Software reflash / update", "Module / part replacement"],
        )
        # Comparison cohorts for SIG-001 (higher raw exposure, much lower rate!)
        s1_other_texts = [
            "Occasional lag in touchscreen response when connecting USB.",
            "Bluetooth pairing dropped once after phone update.",
            "Display restarted once during cold start.",
        ]
        add_records(
            "SIG-001", "INFOTAINMENT_DISPLAY_FREEZE", "COH-ALPHA-ZXI-R21",
            s1_other_texts, "2026-06-01", 82, 14, (0.64, 0.81), 0.14,
            ["PUBLIC_NHTSA_STYLE", "SYNTHETIC_JOB_CARD"],
            ["Software reflash / update", "No Trouble Found (NTF)"],
        )
        add_records(
            "SIG-001", "INFOTAINMENT_DISPLAY_FREEZE", "COH-ALPHA-VXI-R21",
            s1_other_texts, "2026-06-01", 82, 11, (0.62, 0.79), 0.09,
            ["PUBLIC_NHTSA_STYLE", "SYNTHETIC_JOB_CARD"],
            ["No Trouble Found (NTF)"],
        )

        # --- SIG-002: Reverse Camera Blackout ---
        s2_texts = [
            "Shifted into reverse gear and backup camera showed black screen with no signal.",
            "Rear camera feed delayed by 6-8 seconds when backing out of parking.",
            "Peeche wala camera bilkul black ho gaya reverse lagane par.",
            "Parking camera flickers and drops video feed intermittently in rain.",
            "Reverse camera blackout on cold start; guidelines appear but video is blank.",
        ]
        add_records(
            "SIG-002", "REVERSE_CAMERA_BLACKOUT", "COH-BETA-VXI-R19",
            s2_texts, "2026-07-04", 55, 19, (0.74, 0.91), 0.37,
            ["PUBLIC_NHTSA_STYLE", "SYNTHETIC_JOB_CARD"],
            ["Pending diagnosis", "Module / part replacement", "No Trouble Found (NTF)"],
        )
        add_records(
            "SIG-002", "REVERSE_CAMERA_BLACKOUT", "COH-BETA-ZXI-R18",
            ["Rear camera flickered once during wash."], "2026-06-15", 70, 5, (0.65, 0.78), 0.20,
            ["SYNTHETIC_JOB_CARD"], ["No Trouble Found (NTF)"],
        )

        # --- SIG-003: Low-speed Transmission Shudder ---
        s3_texts = [
            "Noticeable shudder and hesitation when creeping in bumper-to-bumper traffic.",
            "AMT gear shift gives jhatka between 1st and 2nd gear in slow traffic.",
            "Low speed judder and RPM flare when crawling uphill in city jam.",
            "Vehicle lurches slightly on light throttle from standstill after 30 mins in traffic.",
        ]
        add_records(
            "SIG-003", "LOW_SPEED_TRANSMISSION_SHUDDER", "COH-GAMMA-ZXI-C88",
            s3_texts, "2026-05-18", 85, 22, (0.73, 0.90), 0.32,
            ["PUBLIC_NHTSA_STYLE", "SYNTHETIC_JOB_CARD", "SYNTHETIC_WARRANTY"],
            ["Software reflash / update", "Pending diagnosis"],
        )
        add_records(
            "SIG-003", "LOW_SPEED_TRANSMISSION_SHUDDER", "COH-GAMMA-VXI-C84",
            ["Slight clutch vibration in heavy traffic."], "2026-05-18", 85, 8, (0.65, 0.78), 0.12,
            ["SYNTHETIC_JOB_CARD"], ["No Trouble Found (NTF)"],
        )

        # --- SIG-004: HVAC Cooling Drop (Confounded / Low Confidence) ---
        s4_texts = [
            "AC stops cooling properly when stopped at traffic signal in peak afternoon.",
            "Traffic mein rukne par AC thandi hawa dena kam kar deta hai.",
            "Cabin blower works but air turns warm at idle in 44C summer heat.",
        ]
        add_records(
            "SIG-004", "HVAC_IDLE_COOLING_DROP", "COH-DELTA-LXI-H12",
            s4_texts, "2026-05-02", 90, 15, (0.68, 0.84), 0.13,
            ["PUBLIC_NHTSA_STYLE", "SYNTHETIC_JOB_CARD"],
            ["No Trouble Found (NTF)", "Pending diagnosis"],
        )

        # Seed initial human decisions
        db.add_all([
            InvestigationDecision(
                signal_id="SIG-003",
                disposition="Under Investigation",
                reviewer="Rohan Deshmukh",
                note="Assigned urban crawl test fleet to compare CAL-88B vs CAL-84A clutch adaptation.",
                next_step="Complete 500 km urban telemetry verification.",
            ),
            InvestigationDecision(
                signal_id="SIG-004",
                disposition="Needs More Data",
                reviewer="Ananya Sen",
                note="High seasonal heatwave confounding; holding hardware escalation until city stratification.",
                next_step="Stratify by regional ambient temperature.",
            ),
        ])

        db.add(
            AuditLog(
                action="SEED_PROTOTYPE_DATA",
                actor="system",
                target_id="ALL",
                details="Seeded public-style complaint records + clearly labelled synthetic cohort metadata.",
            )
        )
        db.commit()
    finally:
        db.close()
