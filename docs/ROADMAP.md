# Crewbase: 2-week launch plan

Hard deadline: 14 days. After that the work is marketing and cold email to startups.
Rule: if a feature isn't needed for a 20-person startup to run attendance and leave from day one, it waits.

Already done: landing page, app shell, dashboard / People / Attendance / Leave / Settings screens (sample data), light + dark theme.

## Week 1: make it real
| Day | Build | Done when |
|---|---|---|
| 1 | Supabase project, database tables, company data walled off (row-level security), deploy to Vercel | Empty app is live on a public URL |
| 2 | Sign-up / login (email + Google), create-company wizard with Indian defaults (Mon–Fri, 09:30–18:30, standard leave types, 2027 holidays) | A new company is set up in under 2 minutes |
| 3 | Roles (Owner/Admin, Manager, Employee) checked on the server; People: add / edit / deactivate employee, profile page | Admin adds people; employees see only their own data |
| 4 | Invite by email (Resend), CSV import of employees, departments, reporting manager | 30 people imported and invited in one go |
| 5 | Attendance: real clock in / out, late marking, my-week view, team view for managers | Clock-ins are saved and shown on the dashboard |
| 6–7 | Leave: leave types, balances, apply (full / half day), approve / reject, cancel, team calendar | A leave request goes employee → manager → approved, balance drops |

## Week 2: make it sellable
| Day | Build | Done when |
|---|---|---|
| 8 | Approvals inbox (leave + attendance corrections), "forgot to clock in" request | Manager clears everything from one screen |
| 9 | Email notifications (request raised / approved / rejected), dashboard on live data | No sample data left anywhere |
| 10 | Monthly attendance + leave report, export to Excel / CSV (this is what goes to the CA for payroll) | Admin downloads the month in one click |
| 11 | Settings: work week, shift timings, leave policy, holidays editable | Company can match its own policy |
| 12 | Landing page polish: pricing, "book a demo", demo company with sample data | You can send the link in a cold email |
| 13 | Testing on phone + desktop, both themes, error tracking (Sentry), backups on | Zero known blocking bugs |
| 14 | Buffer + launch: real domain, privacy policy and terms | Live and ready for first customers |

## Cut from the 2 weeks (do after you have customers)
- **Payroll and statutory (PF, ESI, PT, TDS):** the biggest and riskiest feature. Don't promise it in cold emails; say "monthly export for your CA, payroll coming soon".
- **In-app billing (Razorpay subscriptions):** for the first customers, send a Razorpay payment link or invoice by hand.
- Mobile app / PWA, selfie or geofenced clock-in, Slack integration
- Documents, onboarding / exit checklists, expenses, announcements
- Performance, hiring, SSO, API, Tally / Zoho integrations

## What to say in cold emails
"Attendance and leave for your team, set up in 10 minutes. Free up to 10 people. Your CA gets a clean monthly report."
