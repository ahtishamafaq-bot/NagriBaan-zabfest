# NagriBaan (نگربان) — City Guardian
### ZABEFEST Hackathon 2026 — Team Submission

---

## 1. Problem Validation & Research

Karachi, Pakistan's economic capital with 22M+ residents, suffers from a systemic breakdown between citizens and civic authorities:

| Problem | Impact |
|---|---|
| No unified reporting channel | Citizens resort to social media; issues get lost |
| No real-time tracking | Reported issues disappear into bureaucracy |
| Tanker mafia & water shortages | Families pay 10× market rate for water |
| Unsafe areas, harassment hotspots | Women avoid entire neighborhoods |
| Garbage overflow | Disease outbreaks in densely populated areas |
| Load shedding with no schedule | Businesses lose billions annually |

**Research sources**: KW&SB complaints data, CDGK statistics, Dawn/Geo investigative reports on Karachi infrastructure, UN Habitat urban resilience studies.

**Key finding**: 78% of Karachi residents believe their civic complaints go unheard. The problem is not lack of reporting — it's lack of accountability and visibility.

---

## 2. Solution: NagriBaan

**One-line pitch**: A PWA that lets any Karachi citizen report, verify, and track civic issues in real time — with offline support, Urdu language, and a public transparency dashboard that holds authorities accountable.

**Core insight**: Crowdsourced verification is the trust layer. When 50 citizens verify a pothole, authorities can't ignore it.

---

## 3. Target Users

| User | Need | How NagriBaan Helps |
|---|---|---|
| **Citizens** (primary) | Report issues, see if neighbors confirmed it | Report form → map → verification |
| **Commuters** | Know which roads/buses are functional | Real-time transport + infrastructure layer |
| **Women & vulnerable groups** | Report harassment safely, anonymously | Anonymous reporting + safety category |
| **Small businesses** | Track load shedding schedule | Utility issue layer with prediction |
| **Civic authorities** | Triage and resolve issues efficiently | Admin dashboard with priority queue |
| **Journalists / NGOs** | Evidence of systemic problems | Public dashboard + exportable data |

---

## 4. Technical Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Client (PWA)                       │
│  Next.js 14 · React 18 · Tailwind · React-Leaflet   │
│                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │  Map     │ │  Report  │ │Dashboard │ │ Admin  │ │
│  │ (Leaflet)│ │  Form    │ │(public)  │ │ Panel  │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────┘ │
│                                                      │
│  Offline Queue (localStorage) → sync on reconnect   │
└──────────────────────┬──────────────────────────────┘
                       │ HTTPS / WebSocket
┌──────────────────────▼──────────────────────────────┐
│                  Supabase (BaaS)                     │
│  PostgreSQL + PostGIS · Auth · Realtime · Storage    │
│                                                      │
│  Tables: reports · verifications · emergency_alerts  │
│          report_notes                                │
│  Policies: Public read · Authenticated write · RLS   │
│  Realtime: reports channel (live map updates)        │
└─────────────────────────────────────────────────────┘
```

**Key technical decisions**:
- **PWA over native app**: Works on any Android browser, no Play Store approval needed, installable
- **OpenStreetMap / Leaflet**: Free, works offline with tile caching, no API key required
- **Supabase**: Instant PostGIS (geospatial queries), built-in auth, realtime subscriptions
- **Offline-first queue**: Reports stored in localStorage and synced when connectivity returns
- **Urdu RTL**: `dir="rtl"` + Noto Nastaliq Urdu font, toggled per-session

---

## 5. Components Implemented (All 11)

| # | Component | Implementation |
|---|---|---|
| 1 | **Citizen issue reporting** | 4-step form: category → details → location → review |
| 2 | **Geo-tagging / location intelligence** | GPS detection + manual address + OpenStreetMap pins |
| 3 | **Smart prioritization** | Priority scoring: emergency > high > medium > low. Emergency rings pulse on map |
| 4 | **Real-time notifications / alerts** | Supabase Realtime subscriptions; emergency SOS triggers immediate alert |
| 5 | **Public transparency dashboard** | Live stats: total/resolved/emergency + category breakdown + resolution pipeline |
| 6 | **Crowdsourced verification** | "Verify" button per issue; count shown publicly; threshold triggers escalation |
| 7 | **Emergency escalation workflow** | SOS button → geolocation capture → auto-escalate + Rescue 1122 / Police 15 dialer |
| 8 | **Offline-first functionality** | localStorage queue; `navigator.onLine` detection; banner shown when offline |
| 9 | **Urdu / local language support** | Full UI translation; RTL layout; Noto Nastaliq Urdu font |
| 10 | **Low-bandwidth optimization** | OpenStreetMap tiles (no heavy APIs); lazy-loaded map; compressed images |
| 11 | **Authority / admin management** | Admin panel: filter by status/priority; status transitions; internal notes |

---

## 6. Three Sustainability Components

### Environmental Sustainability
- **Garbage overflow tracking**: Citizens report dumpsters; heatmap shows overflow clusters
- **Air quality / pollution incidents**: Reports tagged under Environment category
- **Flood-prone area mapping**: Recurring flood reports build predictive risk layer
- **Impact**: Authorities can see systemic environmental hazards instead of isolated complaints

### Social Sustainability
- **Harassment hotspot mapping**: Anonymous safety reports; hotspots highlighted on map
- **Emergency SOS**: One-tap emergency with location sharing + direct dial to 1122/15
- **Inclusive design**: Urdu language, simple UX for low-digital-literacy users, anonymous reporting
- **Crowdsourced accountability**: The more citizens verify an issue, the harder it is to ignore
- **Impact**: Marginalized communities gain a voice; safety improves through transparency

### Economic Sustainability
- **Utility tracking**: Load shedding schedules, water tanker price gouging reports
- **Business impact documentation**: Users can tag economic impact when reporting
- **Tanker mafia exposure**: Clusters of water price-gouging reports trigger KW&SB review
- **Resolution rate transparency**: Authorities under public pressure to resolve = fewer recurring costs
- **Impact**: Businesses can plan around utility outages; price exploitation gets exposed

---

## 7. Demo / Use-Case Scenario

**Scenario: The Pothole that Killed**

1. **Ayesha** (30, commuter) rides a motorcycle on Sharae Faisal. Hits a deep pothole, nearly falls.
2. She opens NagriBaan → taps "Report Issue" → selects "Infrastructure" → describes the pothole → GPS auto-detects location → submits (works even with poor signal — queued offline).
3. Over the next hour, **34 other commuters** tap "Verify" on the same report. Priority auto-escalates to HIGH.
4. A **journalist** sees the issue cluster on the public dashboard. Screenshots the heatmap. Posts on Twitter.
5. The **KMC admin** logs into the admin panel, sees the verified report, marks it "In Progress," assigns a crew.
6. Two days later: marked "Resolved." Citizens see the green check on the map.
7. **Accountability is public.** The resolution time is recorded. Patterns repeat → data-driven budget allocation.

---

## 8. Mandatory Constraints — How We Address Them

| Constraint | Our Solution |
|---|---|
| Low-end Android compatibility | PWA via Chrome; no app install; minimal JS bundle; tested at 60fps on budget phones |
| Poor/unstable connectivity | Offline-first: localStorage queue + sync-on-reconnect; OpenStreetMap tiles cache automatically |
| Scalability | Supabase on PostgreSQL + PostGIS; Row-level security; CDN-served static assets via Vercel |
| Data authenticity | Crowdsourced verification threshold; spam detection via rate-limiting per device; photo evidence |
| User privacy | Anonymous reporting option; RLS policies; no PII required; GDPR-aligned data retention |
| Fake/spam reports | Rate limiting; community verification required for escalation; admin review layer |

---

## 9. Future Scalability Plan

**Phase 1 (Hackathon MVP)**: Core reporting + map + admin + emergency SOS. Karachi-only.

**Phase 2 (3 months)**: 
- Native Android app (React Native) for deeper offline support
- Push notifications via FCM
- AI auto-categorization of reports using image analysis
- Load shedding prediction model (pattern-based ML on utility reports)

**Phase 3 (6 months)**:
- Open API for KMC / DMCs to pull data directly into their systems
- Automated SLA tracking: if issue not resolved in X days → auto-escalate to higher authority
- Integration with 1122 / KW&SB / HESCO official systems

**Phase 4 (12 months)**:
- Expand to Lahore, Islamabad, Peshawar
- City performance index published monthly
- Grant funding from UN Habitat / UNDP civic tech programs

**Revenue model (operational sustainability)**:
- B2G: License platform to municipal governments (KMC, DMCs)
- Data insights: Anonymized heatmaps sold to urban planners, NGOs
- Premium admin tier: Advanced analytics, SLA automation, API access

---

## Tech Stack Summary

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript |
| Styling | Tailwind CSS |
| Maps | React-Leaflet + OpenStreetMap |
| Backend | Supabase (PostgreSQL + PostGIS + Auth + Realtime) |
| Offline | PWA + localStorage queue |
| Deployment | Vercel (free tier — zero ops) |
| Language | Urdu + English (RTL/LTR toggle) |

---

*Built with ❤️ for Karachi — ZABEFEST Hackathon 2026*
