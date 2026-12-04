from datetime import datetime
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    create_engine,
)
from sqlalchemy.orm import declarative_base, relationship, sessionmaker

Base = declarative_base()


class VehicleCohort(Base):
    __tablename__ = "vehicle_cohorts"

    id = Column(String, primary_key=True)
    model = Column(String, nullable=False)
    variant = Column(String, nullable=False)
    model_year = Column(Integer, nullable=False)
    production_window = Column(String, nullable=False)
    software_revision = Column(String, nullable=False)
    revision_release_date = Column(String, nullable=False)
    component_family = Column(String, nullable=False)
    component_batch = Column(String, nullable=False)
    exposure_units = Column(Integer, nullable=True)  # None = denominator unavailable
    exposure_definition = Column(String, nullable=True)
    is_synthetic = Column(Boolean, default=True)


class Signal(Base):
    __tablename__ = "signals"

    id = Column(String, primary_key=True)
    title = Column(String, nullable=False)
    normalised_symptom = Column(String, nullable=False)
    subsystem = Column(String, nullable=False)
    target_cohort_id = Column(String, ForeignKey("vehicle_cohorts.id"), nullable=False)
    first_seen_date = Column(String, nullable=False)
    status = Column(String, default="Needs Engineering Validation")
    assigned_owner = Column(String, default="Unassigned")
    recommended_next_step = Column(Text, nullable=False)
    hypothesis_type = Column(String, nullable=False)
    alternative_explanations = Column(Text, nullable=False)  # JSON string
    data_gaps = Column(Text, nullable=False)  # JSON string
    model_version = Column(String, default="FleetSignal-NLP-v1.0")
    is_synthetic_scenario = Column(Boolean, default=True)

    target_cohort = relationship("VehicleCohort")
    records = relationship("ComplaintRecord", back_populates="signal")
    decisions = relationship("InvestigationDecision", back_populates="signal", order_by="InvestigationDecision.created_at.desc()")


class ComplaintRecord(Base):
    __tablename__ = "complaint_records"

    id = Column(String, primary_key=True)
    source_type = Column(String, nullable=False)  # PUBLIC_NHTSA_STYLE | SYNTHETIC_JOB_CARD | SYNTHETIC_WARRANTY | LIVE_USER_INPUT
    is_synthetic = Column(Boolean, default=False)
    vehicle_key = Column(String, nullable=False)  # Pseudonymous key
    cohort_id = Column(String, ForeignKey("vehicle_cohorts.id"), nullable=False)
    signal_id = Column(String, ForeignKey("signals.id"), nullable=True)
    event_date = Column(String, nullable=False)  # YYYY-MM-DD
    week_bucket = Column(String, nullable=False)  # YYYY-Www
    language = Column(String, default="en")
    raw_text = Column(Text, nullable=False)
    normalised_symptom = Column(String, nullable=False)
    extracted_entities = Column(Text, nullable=False)  # JSON string
    similarity_score = Column(Float, default=0.0)
    repeat_visit = Column(Boolean, default=False)
    repair_action = Column(String, nullable=True)
    warranty_outcome = Column(String, nullable=True)
    mileage_band = Column(String, default="10k-20k km")

    cohort = relationship("VehicleCohort")
    signal = relationship("Signal", back_populates="records")


class InvestigationDecision(Base):
    __tablename__ = "investigation_decisions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    signal_id = Column(String, ForeignKey("signals.id"), nullable=False)
    disposition = Column(String, nullable=False)  # Confirmed | Under Investigation | Needs More Data | Rejected
    reviewer = Column(String, nullable=False)
    note = Column(Text, nullable=False)
    next_step = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    signal = relationship("Signal", back_populates="decisions")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    action = Column(String, nullable=False)
    actor = Column(String, nullable=False)
    target_id = Column(String, nullable=False)
    details = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


def get_engine(db_path: str = "sqlite:///fleetsignal.db"):
    return create_engine(db_path, connect_args={"check_same_thread": False})


def get_session_factory(engine):
    return sessionmaker(autocommit=False, autoflush=False, bind=engine)
