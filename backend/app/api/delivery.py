from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from sqlalchemy.orm import selectinload
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel
from datetime import datetime

from app.database import get_db
from app.models.fellow import Fellow
from app.models.check_in import CheckIn
from app.models.risk_assessment import RiskAssessment
from app.models.warning import Warning
from app.models.applicant import Applicant
from app.agents.delivery_agent import DeliveryAgent
from app.agents.check_in_analyzer import CheckInAnalyzer
from app.services.risk_service import RiskDetectionService
from app.utils.email import email_service
from app.utils.slack import slack_notifier
from app.services.notification_service import create_notification

router = APIRouter(prefix="/delivery")

class CheckInAnalyzeRequest(BaseModel):
    check_in_id: UUID

class RiskAssessRequest(BaseModel):
    fellow_id: UUID

class WarningDraftRequest(BaseModel):
    fellow_id: UUID

class WarningApproveRequest(BaseModel):
    approved: bool
    edited_message: Optional[str] = None

def _current_week(fellow: Fellow) -> int:
    """Programme week (1-12) from the cohort start date; week 1 before the start."""
    start = fellow.cohort.start_date if fellow.cohort else None
    if not start:
        return 1
    days = (datetime.utcnow().date() - start).days
    return max(1, min(12, days // 7 + 1))


async def _load_fellow(db: AsyncSession, fellow_id: UUID) -> Fellow:
    result = await db.execute(
        select(Fellow)
        .options(selectinload(Fellow.applicant), selectinload(Fellow.cohort), selectinload(Fellow.team))
        .where(Fellow.id == fellow_id)
    )
    fellow = result.scalar_one_or_none()
    if not fellow:
        raise HTTPException(status_code=404, detail="Fellow not found")
    return fellow


@router.post("/check-in/analyze")
async def analyze_check_in(
    request: CheckInAnalyzeRequest,
    db: AsyncSession = Depends(get_db)
):
    """Analyze a check-in submission using AI (same analyzer as the Check-ins page)."""
    result = await db.execute(select(CheckIn).where(CheckIn.id == request.check_in_id))
    check_in = result.scalar_one_or_none()
    if not check_in:
        raise HTTPException(status_code=404, detail="Check-in not found")
    fellow = await _load_fellow(db, check_in.fellow_id)

    analysis = await CheckInAnalyzer().analyze_check_in({
        "fellow_name": fellow.applicant.name if fellow.applicant else "Unknown",
        "week": check_in.week,
        "role": fellow.role,
        "accomplishments": check_in.accomplishments,
        "next_focus": check_in.next_focus,
        "blockers": check_in.blockers,
        "needs_help": check_in.needs_help,
        "self_assessment": check_in.self_assessment,
        "collaboration_rating": check_in.collaboration_rating,
        "energy_level": check_in.energy_level,
        "submitted_at": check_in.submitted_at.isoformat(),
    })

    check_in.analysis = analysis
    check_in.sentiment_score = analysis.get("sentiment_score")
    check_in.risk_contribution = analysis.get("risk_contribution")
    check_in.blockers_extracted = analysis.get("blockers_extracted")
    check_in.action_items = analysis.get("action_items")
    check_in.analyzed_at = datetime.utcnow()
    await db.commit()

    return {"check_in_id": str(check_in.id), "analysis": analysis}


@router.post("/risk/assess")
async def assess_risk(
    request: RiskAssessRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    """Run a risk assessment for a fellow for the current programme week."""
    fellow = await _load_fellow(db, request.fellow_id)
    week = _current_week(fellow)

    try:
        data = await RiskDetectionService(db).assess_fellow_risk(fellow.id, week)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    existing = (
        await db.execute(
            select(RiskAssessment).where(RiskAssessment.fellow_id == fellow.id, RiskAssessment.week == week)
        )
    ).scalar_one_or_none()
    assessment = existing or RiskAssessment(fellow_id=fellow.id, week=week)
    assessment.risk_level = data["risk_level"]
    assessment.risk_score = data["risk_score"]
    assessment.signals = data["signals"]
    assessment.concerns = data["concerns"]
    assessment.recommended_action = data["recommended_action"]
    assessment.assessed_at = datetime.utcnow()
    if not existing:
        db.add(assessment)
    fellow.current_risk_score = data["risk_score"]
    await db.commit()
    await db.refresh(assessment)

    if data["risk_level"] in ("at_risk", "critical") and fellow.applicant:
        background_tasks.add_task(
            slack_notifier.notify_high_risk_fellow,
            fellow_id=str(fellow.id),
            fellow_name=fellow.applicant.name,
            role=fellow.role,
            risk_level=data["risk_level"],
            risk_score=float(data["risk_score"]),
            concerns=[c.get("message", str(c)) if isinstance(c, dict) else str(c) for c in (data["concerns"] or [])],
        )
        await create_notification(
            db,
            type="risk_alert",
            title=f"High Risk: {fellow.applicant.name}",
            message=f"{fellow.applicant.name} ({fellow.role}) flagged as {data['risk_level']} with score {float(data['risk_score']):.2f}",
            action_url="/risk",
        )

    return {"assessment_id": str(assessment.id), "fellow_id": str(fellow.id), "week": week, **data}


@router.post("/warning/draft")
async def draft_warning(
    request: WarningDraftRequest,
    db: AsyncSession = Depends(get_db)
):
    """Draft a warning for ops review. Nothing is sent until a person approves it."""
    fellow = await _load_fellow(db, request.fellow_id)

    result = await db.execute(
        select(RiskAssessment)
        .where(RiskAssessment.fellow_id == request.fellow_id)
        .order_by(RiskAssessment.assessed_at.desc())
        .limit(1)
    )
    risk_assessment = result.scalar_one_or_none()
    if not risk_assessment:
        raise HTTPException(status_code=404, detail="No risk assessment found. Run risk assessment first.")

    result = await db.execute(
        select(CheckIn)
        .where(CheckIn.fellow_id == request.fellow_id)
        .order_by(CheckIn.week.desc())
        .limit(3)
    )
    check_ins = list(result.scalars().all())

    raw_concerns = risk_assessment.concerns or []
    concerns = [c.get("message") or c.get("concern") or str(c) if isinstance(c, dict) else str(c) for c in raw_concerns]
    if not concerns:
        concerns = ["Performance concerns identified"]

    warning_count = fellow.warnings_count or 0
    level = "final" if warning_count >= 1 else "first"
    weeks_remaining = max(0, 12 - _current_week(fellow))

    draft = await DeliveryAgent().draft_warning(
        fellow_id=fellow.id,
        warning_level=level,
        concerns=concerns,
        evidence={
            "risk_level": risk_assessment.risk_level,
            "risk_score": float(risk_assessment.risk_score),
            "signals": risk_assessment.signals,
            "recent_check_ins": [
                {"week": ci.week, "self_assessment": ci.self_assessment, "blockers": ci.blockers,
                 "energy_level": ci.energy_level, "sentiment_score": float(ci.sentiment_score) if ci.sentiment_score is not None else None}
                for ci in check_ins
            ],
        },
        fellow_context={
            "name": fellow.applicant.name if fellow.applicant else "Fellow",
            "role": fellow.role,
            "team_name": fellow.team.name if fellow.team else "Unassigned",
            "warnings_count": warning_count,
            "weeks_remaining": weeks_remaining,
        },
    )

    new_warning = Warning(
        fellow_id=fellow.id,
        level=level,
        concerns=concerns,
        requirements=draft.get("requirements", draft.get("required_actions", [])),
        draft_message=draft.get("draft_message") or draft.get("message", ""),
    )
    db.add(new_warning)
    await db.commit()
    await db.refresh(new_warning)

    return {
        "warning_id": str(new_warning.id),
        "fellow_id": str(fellow.id),
        "draft": {
            "id": str(new_warning.id),
            "message": draft.get("draft_message") or draft.get("message", ""),
            "tone": draft.get("tone", "firm_supportive"),
            "warning_number": warning_count + 1,
            "required_actions": draft.get("requirements", draft.get("required_actions", [])),
            "consequences": draft.get("escalation_note", ""),
            "key_points": draft.get("key_points", []),
        }
    }

@router.post("/warning/{warning_id}/approve")
async def approve_warning(
    warning_id: UUID,
    request: WarningApproveRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    """Approve or reject a warning draft."""
    # Get warning
    result = await db.execute(select(Warning).where(Warning.id == warning_id))
    warning = result.scalar_one_or_none()
    if not warning:
        raise HTTPException(status_code=404, detail="Warning not found")

    # Get fellow
    result = await db.execute(select(Fellow).where(Fellow.id == warning.fellow_id))
    fellow = result.scalar_one_or_none()

    # Get fellow's email from applicant record
    applicant = None
    if fellow:
        result = await db.execute(select(Applicant).where(Applicant.id == fellow.applicant_id))
        applicant = result.scalar_one_or_none()

    if request.approved:
        # Use edited message if provided, otherwise use draft_message
        warning.final_message = request.edited_message or warning.draft_message
        warning.issued_at = datetime.utcnow()

        # Update fellow's warning count
        if fellow:
            fellow.warnings_count = (fellow.warnings_count or 0) + 1

            # Send warning email in background
            if applicant and applicant.email:
                # Get latest risk assessment for context
                result = await db.execute(
                    select(RiskAssessment)
                    .where(RiskAssessment.fellow_id == fellow.id)
                    .order_by(RiskAssessment.assessed_at.desc())
                    .limit(1)
                )
                risk = result.scalar_one_or_none()

                background_tasks.add_task(
                    email_service.send_fellow_warning,
                    fellow_email=applicant.email,
                    fellow_name=applicant.name,
                    warning_number=(fellow.warnings_count or 1),
                    message=warning.final_message,
                    risk_level=risk.risk_level if risk else fellow.current_risk_level,
                    required_actions=warning.requirements or [],
                    consequences=""
                )

    await db.commit()
    await db.refresh(warning)

    # Send Slack notification and create in-app notification for approved warnings
    if request.approved and applicant:
        warning_num = fellow.warnings_count or 1
        background_tasks.add_task(
            slack_notifier.notify_warning_issued,
            fellow_name=applicant.name,
            warning_number=warning_num,
            message=warning.final_message or warning.draft_message or "",
            risk_level=fellow.current_risk_level or "at_risk",
        )
        await create_notification(
            db,
            type="warning_issued",
            title=f"Warning #{warning_num} Issued",
            message=f"Warning issued to {applicant.name} ({fellow.role})",
            action_url=f"/delivery",
        )

    return {
        "warning_id": str(warning.id),
        "approved": request.approved,
        "sent": warning.issued_at is not None
    }

@router.get("/risk/dashboard")
async def get_risk_dashboard(
    cohort_id: Optional[UUID] = None,
    db: AsyncSession = Depends(get_db)
):
    """Get risk dashboard data for all fellows."""
    query = select(Fellow).options(selectinload(Fellow.applicant))
    if cohort_id:
        query = query.where(Fellow.cohort_id == cohort_id)

    result = await db.execute(query)
    fellows = result.scalars().all()

    # Group by risk level
    risk_summary = {
        "on_track": 0,
        "monitor": 0,
        "at_risk": 0,
        "critical": 0
    }

    fellows_by_risk = []
    for fellow in fellows:
        if fellow.current_risk_level:
            risk_summary[fellow.current_risk_level] = risk_summary.get(fellow.current_risk_level, 0) + 1

        fellows_by_risk.append({
            "id": str(fellow.id),
            "name": fellow.applicant.name if fellow.applicant else "Unknown",
            "role": fellow.role,
            "team_id": str(fellow.team_id) if fellow.team_id else None,
            "risk_level": fellow.current_risk_level,
            "warnings_count": fellow.warnings_count or 0,
            "milestone_1_score": fellow.milestone_1_score,
            "milestone_2_score": fellow.milestone_2_score
        })

    return {
        "summary": risk_summary,
        "fellows": fellows_by_risk
    }

@router.get("/warnings/{fellow_id}")
async def get_fellow_warnings(
    fellow_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Get all warnings for a fellow (no auth required)."""
    result = await db.execute(
        select(Warning)
        .where(Warning.fellow_id == fellow_id)
        .order_by(desc(Warning.created_at))
    )
    warnings = result.scalars().all()

    return [
        {
            "id": str(w.id),
            "fellow_id": str(w.fellow_id),
            "level": w.level,
            "concerns": w.concerns,
            "requirements": w.requirements,
            "draft_message": w.draft_message,
            "final_message": w.final_message,
            "issued_at": w.issued_at.isoformat() if w.issued_at else None,
            "acknowledged": w.acknowledged,
            "acknowledged_at": w.acknowledged_at.isoformat() if w.acknowledged_at else None,
            "outcome": w.outcome,
            "created_at": w.created_at.isoformat() if w.created_at else None,
        }
        for w in warnings
    ]
