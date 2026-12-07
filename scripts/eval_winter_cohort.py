"""
End-to-end eval: a Winter (December) cohort of 20 fellows in 4 teams, driven
entirely through the public HTTP API, the way the app's pages drive it.

Run inside the backend container:
  docker cp scripts/eval_winter_cohort.py mentorled-backend-1:/tmp/eval.py
  docker-compose exec backend python /tmp/eval.py

All people are invented and use @example.com addresses. ENABLE_EMAIL is off,
so nothing is sent. AI steps make real model calls.
"""
import asyncio, json, os, random, sys, time
from datetime import datetime, timedelta
import httpx

API = os.environ.get("EVAL_API", "http://localhost:8000/api")
ADMIN = {"email": "admin@mentorled.com", "password": os.environ.get("EVAL_ADMIN_PASSWORD", "admin123")}
TAG = "Eval"
COHORT_NAME = "Winter Cohort · December 2026 (Eval)"
PW = "EvalPass2026!"
random.seed(2026)

log, failures, timings = [], [], {}

def step(msg):
    print(f"\n== {msg}", flush=True)
    log.append(msg)

def fail(where, r_or_exc):
    detail = r_or_exc
    if isinstance(r_or_exc, httpx.Response):
        detail = f"{r_or_exc.status_code} {r_or_exc.text[:300]}"
    failures.append({"where": where, "detail": str(detail)})
    print(f"   FAIL {where}: {detail}", flush=True)

# 24 applicants -> 20 accepted. Four are deliberately weak so screening has something to reject.
PEOPLE = [
    # name, role, strong?
    ("Amara Okafor", "frontend", True), ("Tunde Bakare", "frontend", True), ("Chiamaka Eze", "frontend", True),
    ("Ifeanyi Obi", "frontend", True), ("Zainab Bello", "frontend", False),
    ("Kelechi Nwosu", "backend", True), ("Bolaji Adeyemi", "backend", True), ("Ngozi Uche", "backend", True),
    ("Emeka Okonkwo", "backend", True), ("Sani Musa", "backend", False),
    ("Funmi Lawal", "product_designer", True), ("Adaeze Nnamdi", "product_designer", True),
    ("Yemi Alade-Cole", "product_designer", True), ("Halima Yusuf", "product_designer", True),
    ("Seun Ogunleye", "product_manager", True), ("Uche Madu", "product_manager", True),
    ("Rukayat Salami", "product_manager", False),
    ("Dapo Fashola", "project_manager", True), ("Ese Oghene", "project_manager", True),
    ("Kunle Ajayi", "qa", True), ("Precious Etim", "qa", True), ("Obinna Chukwu", "qa", True),
    ("Lara Bankole", "qa", True), ("Jide Ola", "qa", False),
]

STRONG_PROJECT = {
    "frontend": "Built a React + TypeScript dashboard for a logistics startup: role-based views, offline cache, Playwright tests, Lighthouse 95. Led the migration from CRA to Next.js.",
    "backend": "Designed a FastAPI + Postgres payments reconciliation service handling 40k transactions a day, with idempotent webhooks, background jobs on Redis and 85% test coverage.",
    "product_designer": "Redesigned the onboarding of a savings app: 12 user interviews, journey map, Figma prototype tested with 8 users; completion rose from 41% to 68% after launch.",
    "product_manager": "Owned discovery and roadmap for a B2B invoicing tool: ran 20 customer calls, wrote PRDs, prioritised with RICE and shipped three releases with a team of six.",
    "project_manager": "Ran delivery for a 9-person agency team across two client projects using Scrum: sprint planning, risk log, weekly stakeholder reports; both shipped on time.",
    "qa": "Set up a test strategy for a fintech mobile app: risk-based test plan, 300 regression cases, Cypress API suite in CI and a bug triage process that cut escaped defects by half.",
}
WEAK_PROJECT = "I am interested in tech and want to learn."

def applicant_payload(i, name, role, strong, cohort_id):
    first = name.split()[0].lower()
    slug = name.lower().replace(" ", "-").replace("'", "")
    p = {
        "cohort_id": cohort_id, "name": name, "role": role, "password": PW,
        "email": f"{slug}.winter-eval@example.com",
        "time_commitment": strong,
        "source": "winter_eval_2026",
        "project_description": STRONG_PROJECT[role] if strong else WEAK_PROJECT,
    }
    if strong:
        p["github_url"] = f"https://github.com/{first}-{i}-dev"
        p["portfolio_url"] = f"https://{first}{i}.example.com"
        p["linkedin_url"] = f"https://www.linkedin.com/in/{slug}"
    return p

TEAMS = [
    ("Team Harmattan", "Clinic Queue", "A walk-in queue and SMS recall tool for small clinics."),
    ("Team Baobab", "Market Ledger", "Bookkeeping for market traders that works on a basic phone."),
    ("Team Kola", "Tutor Match", "Matching secondary-school students with vetted volunteer tutors."),
    ("Team Savanna", "Ride Share Safe", "Trip sharing and check-in alerts for students commuting at night."),
]

CHECKIN_GOOD = dict(accomplishments="Finished my sprint objectives and paired with a teammate on the API contract.",
                    next_focus="Polish the feature and write tests.", blockers="None.",
                    self_assessment="on_track", collaboration_rating="good", energy_level=8)
CHECKIN_STRUGGLING = dict(accomplishments="Not much this week.", next_focus="Try to catch up.",
                          blockers="Power cuts and my laptop keeps crashing; I missed two standups.",
                          needs_help="I need help getting my environment working.",
                          self_assessment="behind", collaboration_rating="poor", energy_level=3)


async def main():
    t0 = time.time()
    async with httpx.AsyncClient(base_url=API, timeout=1200, follow_redirects=True) as c:
        r = await c.post("/auth/login", json=ADMIN)
        if r.status_code != 200:
            fail("admin login", r); return
        H = {"Authorization": f"Bearer {r.json()['access_token']}"}
        sem = asyncio.Semaphore(3)

        async def call(method, url, where, **kw):
            async with sem:
                kw.setdefault("headers", H)
                try:
                    r = await c.request(method, url, **kw)
                except Exception as e:
                    fail(where, repr(e)); return None
                if r.status_code >= 400:
                    fail(where, r); return None
                return r.json() if r.content else {}

        # 1 ── cohort
        step("1. Create the Winter cohort and open applications")
        existing = await call("GET", "/cohorts/", "list cohorts") or []
        if any(x["name"] == COHORT_NAME for x in existing):
            print("   Eval cohort already exists; delete it first (scripts/eval_winter_cohort.py --cleanup)."); return
        cohort = await call("POST", "/cohorts/", "create cohort",
                            json={"name": COHORT_NAME, "start_date": "2026-12-07", "end_date": "2027-02-26", "target_size": 20})
        cid = cohort["id"]
        await call("PATCH", f"/cohorts/{cid}/status", "open applications", json={"status": "applications_open"})
        print(f"   cohort {cid}")

        # 2 ── applications (public self-serve flow)
        step("2. 24 people apply through the public apply flow")
        ts = time.time()
        async def apply(i, person):
            name, role, strong = person
            res = await call("POST", "/applicants/apply", f"apply {name}", headers={},
                             json=applicant_payload(i, name, role, strong, cid))
            if res:
                return {"name": name, "role": role, "strong": strong, "token": res["access_token"],
                        "applicant_id": None}
        apps = [a for a in await asyncio.gather(*[apply(i, p) for i, p in enumerate(PEOPLE)]) if a]
        listing = await call("GET", "/applicants/", "list applicants", params={"cohort_id": cid, "limit": 100}) or []
        by_name = {a["name"]: a["id"] for a in listing}
        for a in apps:
            a["applicant_id"] = by_name.get(a["name"])
        print(f"   {len(apps)} applied, {sum(1 for a in apps if a['applicant_id'])} visible to staff")
        timings["apply"] = round(time.time() - ts, 1)

        # 3 ── screening
        step("3. Screen every application (AI evaluation, person decides)")
        ts = time.time()
        async def screen(a):
            res = await call("POST", "/screening/application/evaluate", f"screen {a['name']}",
                             json={"applicant_id": a["applicant_id"]})
            if res:
                a["screen_score"] = res.get("overall_score")
                a["eligibility"] = res.get("eligibility")
                a["screen_confidence"] = res.get("confidence")
        await asyncio.gather(*[screen(a) for a in apps])
        timings["screening"] = round(time.time() - ts, 1)
        for a in apps:
            print(f"   {a['name']:<18} {a['role']:<17} score={a.get('screen_score')} {a.get('eligibility')}")

        # Reviewer decision: eligible = AI eligible OR score >= 65 (the platform's threshold)
        eligible = [a for a in apps if a.get("eligibility") == "eligible" or (a.get("screen_score") or 0) >= 65]
        not_eligible = [a for a in apps if a not in eligible]
        for a in eligible:
            await call("PATCH", f"/applicants/{a['applicant_id']}", f"mark eligible {a['name']}", json={"status": "eligible"})
        for a in not_eligible:
            await call("PATCH", f"/applicants/{a['applicant_id']}", f"mark not eligible {a['name']}", json={"status": "not_eligible"})
        print(f"   eligible {len(eligible)}, not eligible {len(not_eligible)}")

        # 4 ── microship challenge
        step("4. Microship: publish a challenge, eligible applicants submit, evaluate")
        await call("PATCH", f"/cohorts/{cid}/status", "cohort -> microship", json={"status": "microship"})
        ch = await call("POST", "/challenges/", "create challenge", json={
            "cohort_id": cid, "title": "Winter Microship: Ship a Small Feature",
            "description": "In one week, scope, build or design, and present a small feature for a community clinic queue app.",
            "requirements": ["A link to your work", "A short write-up of decisions and trade-offs", "What you would do next"],
            "role_type": "all", "submission_types": ["github", "figma", "document"],
            "deadline": (datetime.utcnow() + timedelta(days=7)).isoformat(), "duration_hours": 168,
        })
        await call("PATCH", f"/challenges/{ch['id']}/status", "activate challenge", json={"status": "active"})
        ts = time.time()
        async def submit(a):
            stype = "figma" if a["role"] == "product_designer" else ("document" if a["role"] in ("product_manager", "project_manager") else "github")
            url = {"github": f"https://github.com/winter-eval/{a['name'].split()[0].lower()}-clinic-queue",
                   "figma": f"https://www.figma.com/file/winter-eval-{a['name'].split()[0].lower()}",
                   "document": f"https://docs.example.com/winter-eval/{a['name'].split()[0].lower()}"}[stype]
            res = await call("POST", f"/challenges/{ch['id']}/submit", f"submit {a['name']}",
                             headers={"Authorization": f"Bearer {a['token']}"},
                             json={"submission_url": url, "submission_type": stype,
                                   "notes": "Scoped to check-in + queue view; trade-offs documented in the README."})
            if res:
                a["submission_id"] = res["submission_id"]
        await asyncio.gather(*[submit(a) for a in eligible])
        # A not-eligible applicant must not be able to submit? (records behaviour, not asserted)
        if not_eligible:
            r = await c.post(f"/challenges/{ch['id']}/submit", headers={"Authorization": f"Bearer {not_eligible[0]['token']}"},
                             json={"submission_url": "https://github.com/x/y", "submission_type": "github"})
            log.append(f"not-eligible applicant submit -> {r.status_code}")
            print(f"   not-eligible applicant tried to submit -> HTTP {r.status_code}")
        async def evaluate(a):
            if not a.get("submission_id"):
                return
            res = await call("POST", f"/microship/evaluate/{a['submission_id']}", f"microship eval {a['name']}")
            if res:
                ev = res.get("evaluation") or res
                a["micro_score"] = ev.get("weighted_score")
                a["micro_outcome"] = ev.get("outcome")
        await asyncio.gather(*[evaluate(a) for a in eligible])
        timings["microship"] = round(time.time() - ts, 1)
        for a in eligible:
            print(f"   {a['name']:<18} micro={a.get('micro_score')} {a.get('micro_outcome')}")

        # 5 ── decisions: accept the top 20 by microship then screening score
        step("5. Decisions: accept 20, reject the rest")
        ranked = sorted(eligible, key=lambda a: (float(a.get("micro_score") or 0), float(a.get("screen_score") or 0)), reverse=True)
        accept, reject = ranked[:20], ranked[20:] + not_eligible
        for a in accept:
            res = await call("POST", f"/applicants/{a['applicant_id']}/convert-to-fellow", f"accept {a['name']}")
            if res:
                a["fellow_id"] = res["fellow_id"]
        for a in reject:
            await call("PATCH", f"/applicants/{a['applicant_id']}", f"reject {a['name']}", json={"status": "rejected"})
        fellows = [a for a in accept if a.get("fellow_id")]
        print(f"   {len(fellows)} fellows, {len(reject)} rejected")

        # 6 ── teams + sprints
        step("6. Activate cohort, form 4 teams of 5, generate sprints")
        await call("PATCH", f"/cohorts/{cid}/status", "cohort -> active", json={"status": "active"})
        teams = []
        for name, title, desc in TEAMS:
            t = await call("POST", "/teams/", f"create {name}", json={"cohort_id": cid, "name": name, "brief_title": title, "brief_description": desc})
            if t: teams.append(t)
        # Spread roles: sort by role then deal round-robin
        for i, f in enumerate(sorted(fellows, key=lambda a: a["role"])):
            t = teams[i % len(teams)]
            f["team"] = t["name"]
            await call("POST", f"/teams/{t['id']}/assign-fellow", f"assign {f['name']}", params={"fellow_id": f["fellow_id"]})
        for t in teams:
            res = await call("POST", f"/sprints/generate/{t['id']}", f"sprints {t['name']}")
            print(f"   {t['name']}: {res and res.get('sprint_count')} sprints")
        team_view = await call("GET", "/teams/", "list teams", params={"cohort_id": cid}) or []
        for t in team_view:
            print(f"   {t.get('name')}: {t.get('fellow_count', t.get('member_count', '?'))} members")

        # Activate sprint 1 per team and add an objective
        sprints = await call("GET", "/sprints/", "list sprints", params={"cohort_id": cid}) or []
        sprint_list = sprints if isinstance(sprints, list) else sprints.get("sprints", [])
        first = {}
        for s in sprint_list:
            if s.get("sprint_number") == 1:
                first[s["team_id"]] = s
        for t in teams:
            s = first.get(t["id"])
            if not s:
                fail(f"sprint 1 for {t['name']}", "not found in /sprints listing"); continue
            await call("PATCH", f"/sprints/{s['id']}/status", f"activate sprint 1 {t['name']}", json={"status": "active"})
            await call("POST", "/sprints/objectives", f"objective {t['name']}",
                       json={"sprint_id": s["id"], "title": "Agree the problem statement and a clickable prototype", "description": "Interview 3 users; ship a Figma flow.", "owner_role": "product_designer"})

        # 7 ── weeks 1–2: check-ins, analysis, risk
        step("7. Weeks 1–2: check-ins, AI analysis, risk assessment")
        strugglers = {f["name"] for f in random.sample(fellows, 3)} if len(fellows) >= 3 else set()
        ts = time.time()
        for week in (1, 2):
            async def checkin(f):
                body = CHECKIN_STRUGGLING if f["name"] in strugglers else CHECKIN_GOOD
                await call("POST", "/check-ins/", f"check-in w{week} {f['name']}", json={"fellow_id": f["fellow_id"], "week": week, **body})
            await asyncio.gather(*[checkin(f) for f in fellows])
        ana = await call("POST", "/check-ins/analyze-bulk", "analyze check-ins", params={"cohort_id": cid}, json={"cohort_id": cid})
        print(f"   analyze-bulk -> {json.dumps(ana)[:200] if ana else None}")
        risk = await call("POST", "/risk/assess-bulk", "risk assess-bulk", params={"cohort_id": cid, "week": 2})
        print(f"   risk assess-bulk -> {json.dumps(risk)[:300] if risk else None}")
        timings["checkins_risk"] = round(time.time() - ts, 1)
        dash = await call("GET", f"/risk/dashboard/{cid}", "risk dashboard", params={"week": 2})
        print(f"   risk dashboard -> {json.dumps(dash)[:300] if dash else None}")

        # 8 ── delivery: draft (never send) a warning for one struggler
        step("8. Delivery: draft a warning for one struggling fellow (not sent)")
        s1 = next((f for f in fellows if f["name"] in strugglers), None)
        if s1:
            ra = await call("POST", "/delivery/risk/assess", f"delivery risk {s1['name']}", json={"fellow_id": s1["fellow_id"]})
            print(f"   delivery risk -> {ra and (ra.get('risk_level'), ra.get('risk_score'))}")
            d = await call("POST", "/delivery/warning/draft", f"draft warning {s1['name']}",
                           json={"fellow_id": s1["fellow_id"], "level": "first_warning", "concerns": ["Missed standups", "Two low-effort check-ins"]})
            print(f"   draft -> {(d or {}).get('draft', {}).get('message', '')[:400]}")

        # 9 ── milestones, report, graduation
        step("9. Milestones, stakeholder report, graduation")
        for f in fellows:
            base = 2.0 if f["name"] in strugglers else round(random.uniform(2.7, 3.9), 2)
            await call("PATCH", f"/fellows/{f['fellow_id']}/milestones", f"milestones {f['name']}",
                       json={"milestone_1_score": base, "milestone_2_score": base, "milestone_3_score": base, "final_score": base})
        rep = await call("GET", f"/reports/stakeholder/{cid}", "stakeholder report")
        if rep:
            print(f"   report keys: {list(rep)[:12]}")
        for path in ("csv", "pdf"):
            r = await c.get(f"/reports/cohort/{cid}/{path}", headers=H)
            print(f"   report {path} -> HTTP {r.status_code}, {len(r.content)} bytes")
            if r.status_code >= 400: fail(f"report {path}", r)
        g = await call("POST", f"/cohorts/{cid}/graduate", "graduate", json={"distinction_threshold": 3.5, "pass_threshold": 2.5})
        print(f"   graduate -> {g}")

        # 10 ── read-backs the pages depend on
        step("10. Read-backs used by the pages")
        ov = await call("GET", "/analytics/overview", "analytics overview")
        fl = await call("GET", "/fellows/", "fellows list", params={"cohort_id": cid})
        print(f"   fellows list -> {len(fl) if isinstance(fl, list) else (fl or {}).get('total')}")
        j = await call("GET", f"/applicants/{fellows[0]['applicant_id']}/journey", "journey") if fellows else None
        print(f"   journey events for {fellows[0]['name'] if fellows else '-'}: {len((j or {}).get('timeline', []))}")

    out = {"cohort_id": cid, "cohort": COHORT_NAME, "elapsed_s": round(time.time() - t0, 1), "timings": timings,
           "applicants": [{k: v for k, v in a.items() if k != "token"} for a in apps],
           "strugglers": sorted(strugglers), "failures": failures, "log": log}
    with open("/tmp/eval_result.json", "w") as fh:
        json.dump(out, fh, indent=2, default=str)
    print(f"\nDONE in {out['elapsed_s']}s — {len(failures)} failures. Result: /tmp/eval_result.json")


if __name__ == "__main__":
    asyncio.run(main())
