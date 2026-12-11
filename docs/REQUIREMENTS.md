# Crewbase: requirements

HR, attendance, leave and payroll for startups and small to mid-sized businesses (10–500 employees).
Positioning: "Keka's power without the setup pain." Self-serve, live in a day, priced per employee.

Priority key: **P0** = MVP · **P1** = first 6 months · **P2** = later

---

## 1. Functional requirements

### 1.1 Accounts, organizations and access
| ID | Requirement | Pri |
|---|---|---|
| ACC-1 | Sign up with work email or Google; create an organization (company name, country, size, timezone, currency) | P0 |
| ACC-2 | Multi-tenant: each org's data fully isolated | P0 |
| ACC-3 | Roles: Owner, HR admin, Manager, Employee; Finance (payroll only) | P0 |
| ACC-4 | Invite employees by email / bulk CSV; employee self-onboarding via invite link | P0 |
| ACC-5 | SSO (Google Workspace, Microsoft 365), SAML for larger plans | P1/P2 |
| ACC-6 | Custom roles and field-level permissions | P2 |
| ACC-7 | Multiple legal entities / locations under one org | P1 |

### 1.2 Core HR (employee directory)
| ID | Requirement | Pri |
|---|---|---|
| HR-1 | Employee profile: personal, job (title, department, manager, location, join date, employment type), contact, emergency contact, bank details | P0 |
| HR-2 | Directory with search, filters (department, location, status) and org chart | P0 |
| HR-3 | Document storage per employee (ID proofs, offer letter, contracts) with expiry reminders | P1 |
| HR-4 | Employee lifecycle: onboarding checklist, probation, confirmation, transfer, exit/offboarding checklist | P1 |
| HR-5 | Custom fields | P1 |
| HR-6 | Letters from templates (offer, experience, relieving) with e-sign | P2 |
| HR-7 | Company announcements, birthdays and work anniversaries | P1 |

### 1.3 Attendance and time
| ID | Requirement | Pri |
|---|---|---|
| ATT-1 | Web clock-in / clock-out, with optional geolocation and IP restriction | P0 |
| ATT-2 | Shifts, weekly offs, holiday calendars per location | P0 |
| ATT-3 | Attendance regularization requests (forgot to clock in) with manager approval | P0 |
| ATT-4 | Late / early / half-day rules, overtime | P1 |
| ATT-5 | Mobile clock-in with selfie / geofence | P1 |
| ATT-6 | Biometric device integration | P2 |
| ATT-7 | Timesheets against projects (for agencies / services firms) | P2 |

### 1.4 Leave
| ID | Requirement | Pri |
|---|---|---|
| LV-1 | Leave types (casual, sick, earned, unpaid, comp-off) with yearly / monthly accrual, carry-forward and caps | P0 |
| LV-2 | Apply, cancel, approve / reject (multi-level approvals optional) | P0 |
| LV-3 | Balance view, team leave calendar ("who's out") | P0 |
| LV-4 | Sandwich rule, encashment, negative balance | P1 |

### 1.5 Payroll (India first, built to add countries)
| ID | Requirement | Pri |
|---|---|---|
| PAY-1 | Salary structure templates (basic, HRA, allowances), CTC breakup | P1 |
| PAY-2 | Monthly pay run: pull attendance / leave / LOP, compute, review, lock | P1 |
| PAY-3 | Statutory: PF, ESI, PT, TDS (old/new regime), LWF | P1 |
| PAY-4 | Payslips (PDF, emailed), Form 16, bank transfer file | P1 |
| PAY-5 | Reimbursements and expense claims with receipts | P1 |
| PAY-6 | Investment declarations and proof submission | P2 |
| PAY-7 | Direct salary payout via banking partner | P2 |

### 1.6 Performance and engagement (lightweight)
| ID | Requirement | Pri |
|---|---|---|
| PRF-1 | Goals / OKRs per employee and team | P2 |
| PRF-2 | Review cycles (self, manager, 360) | P2 |
| PRF-3 | 1:1 notes, pulse surveys, kudos | P2 |

### 1.7 Hiring (ATS lite)
| ID | Requirement | Pri |
|---|---|---|
| HIR-1 | Job posts, careers page, candidate pipeline (kanban) | P2 |
| HIR-2 | Convert hired candidate into employee in one click | P2 |

### 1.8 Self-service, approvals and notifications
| ID | Requirement | Pri |
|---|---|---|
| SS-1 | Employee home: clock-in, leave balance, upcoming holidays, pending tasks | P0 |
| SS-2 | Unified approvals inbox for managers (leave, regularization, expenses) | P0 |
| SS-3 | Email + in-app notifications; Slack / Teams / WhatsApp later | P0 / P1 |
| SS-4 | Configurable approval workflows | P1 |

### 1.9 Reports and admin
| ID | Requirement | Pri |
|---|---|---|
| RPT-1 | Dashboards: headcount, attendance %, leave trends, attrition | P0 (basic) |
| RPT-2 | Export any list to CSV / Excel | P0 |
| RPT-3 | Audit log of admin and payroll changes | P1 |
| RPT-4 | Public REST API and webhooks | P2 |
| RPT-5 | Integrations: Tally / Zoho Books / QuickBooks, Slack, Google Calendar | P2 |

### 1.10 Billing (your SaaS's own billing)
| ID | Requirement | Pri |
|---|---|---|
| BIL-1 | 14-day free trial, per-employee-per-month plans, GST invoices | P0 |
| BIL-2 | Razorpay (India) / Stripe (global), upgrade / downgrade, seat proration | P0 |

---

## 2. Non-functional requirements

### Security and privacy
- Tenant isolation enforced in the database (Postgres row-level security or org_id on every query), not only in app code.
- Encryption in transit (TLS 1.2+) and at rest; extra field-level encryption for bank accounts, PAN, Aadhaar, salary.
- Role-based access checked server-side on every request; least privilege by default.
- MFA for admins; session timeout; rate limiting and brute-force protection.
- Audit trail for sensitive reads/writes (salary, bank details, payroll runs).
- Compliance: India DPDP Act 2023 (consent, data principal rights, breach reporting); GDPR if you sell abroad;
  aim for SOC 2 Type II once mid-market deals ask for it.
- Data retention and deletion policy; export of all org data on request.

### Reliability and data safety
- Availability target: 99.9% monthly.
- Automated daily backups + point-in-time recovery; RPO ≤ 15 min, RTO ≤ 4 h. Test restores.
- Payroll runs are idempotent and versioned; a locked pay run can never be silently changed.
- Background jobs (accruals, payslips, emails) retried safely with a dead-letter queue.

### Performance and scale
- Pages interactive in < 2 s on 4G; API p95 < 300 ms for normal reads.
- Pay run for 500 employees completes in < 60 s.
- Designed for 10,000 orgs / 1M employees without a re-architecture (indexed by org_id, async jobs).

### Usability (the main differentiator)
- A new company is live (employees invited, leave policy set, first clock-in) in **under 30 minutes**, no sales call.
- Sensible defaults for Indian labour rules; every setting has a default.
- Mobile-first for employees (clock-in, leave, payslip in ≤ 3 taps). Responsive web from 375 px; PWA, then native apps.
- WCAG 2.1 AA accessibility; keyboard navigable.
- Localisation-ready (dates, currency, number formats; Hindi and other languages later).

### Correctness and compliance accuracy
- Statutory calculations (PF, ESI, PT, TDS) covered by unit tests with known cases; rule tables versioned by financial year.
- All money stored as integers (paise), never floats.
- Timezone-correct attendance (store UTC, show in org / employee timezone).

### Maintainability and operations
- TypeScript end to end; CI runs typecheck, lint, tests and build on every PR.
- Structured logging, error tracking (Sentry), uptime monitoring, alerting.
- Feature flags per org for gradual rollouts.
- Infrastructure as code; separate staging and production.

### Business / SaaS
- Usage metering by active employee for billing.
- Product analytics (activation funnel: signup → invite → first leave / clock-in).
- In-app support chat and a help centre.
