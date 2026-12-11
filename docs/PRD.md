# PRD: Crewbase

## 1. One-liner
Crewbase helps founders and HR teams at 10–200 person Indian startups run people ops (employees, attendance, leave, later payroll)
without spreadsheets, WhatsApp approvals or a 3-week enterprise HRMS rollout.

## 2. Problem
- Who has it: founders, office managers and first HR hires at startups and SMBs in India (10–200 employees).
- What they do today: Google Sheets for attendance and leave, WhatsApp / email for approvals, a CA for payroll; or Keka / Darwinbox / greytHR, which feel heavy, sales-led and expensive for their size.
- Why that hurts: hours lost every month-end, leave balance disputes, payroll errors, no single source of truth.

## 3. Core action
> An employee clocks in or applies for leave, and their manager approves it, in under a minute.

## 4. MVP features (max 5)
| # | User story | Priority |
|---|---|---|
| 1 | As an admin I can create my company and invite employees (one by one or CSV) so that everyone is in one directory | Must |
| 2 | As an employee I can clock in / out from the web so that attendance is tracked without sheets | Must |
| 3 | As an employee I can apply for leave and see my balance; as a manager I can approve it | Must |
| 4 | As an admin I can see a dashboard: who's in, who's on leave, pending approvals | Must |
| 5 | As an admin I can set leave types, holidays and work week with sensible defaults | Should |

## 5. Non-goals (not in MVP)
- Payroll and statutory compliance (P1: after we have 20 paying orgs on attendance + leave)
- Performance reviews, hiring / ATS, expenses
- Native mobile apps (responsive web / PWA first)
- Biometric integrations, SSO / SAML, public API

## 6. Screens (MVP)
| Screen | Route | Spec file |
|---|---|---|
| Landing | `/` | `screens/landing.md` |
| Sign in / up | `/sign-in` | (from auth provider) |
| Dashboard (home) | `/app` | `screens/dashboard.md` |
| People | `/app/people` | `screens/people.md` |
| Attendance | `/app/attendance` | `screens/attendance.md` |
| Leave | `/app/leave` | `screens/leave.md` |
| Settings | `/app/settings` | `screens/settings.md` |

## 7. Data model (rough)
```
Organization(id, name, country, timezone, currency, plan, created_at)
Membership(id, org_id, user_id, role: owner|admin|manager|employee)
Employee(id, org_id, user_id?, code, name, email, title, department_id, manager_id, location_id, join_date, status)
Department(id, org_id, name) · Location(id, org_id, name, timezone)
AttendanceRecord(id, org_id, employee_id, date, clock_in_at, clock_out_at, status, source)
LeaveType(id, org_id, name, yearly_quota, accrual, carry_forward_max)
LeaveRequest(id, org_id, employee_id, leave_type_id, from, to, half_day, reason, status, approver_id, decided_at)
Holiday(id, org_id, location_id?, date, name)
AuditLog(id, org_id, actor_id, action, entity, entity_id, diff, created_at)
```

## 8. Pricing
- Free: up to 10 employees, attendance + leave
- Growth: ₹99 / employee / month: unlimited employees, approvals workflows, reports, exports
- Payroll add-on (later): + ₹60 / employee / month

## 9. Success metric
A new org invites ≥ 5 employees and records a first approved leave within 24 hours of signup. 20 paying orgs in 90 days.
