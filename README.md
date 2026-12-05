# Peak Slip

Peak Slip is a personal peak-flow log. You set a personal best, then you type the number a meter already showed. The desk stores that value, the percent of the best, and a band: steady, slip, or care.

A number under 50 percent of the personal best is marked **care**. Today's page says **seek care**. Peak Slip does not recommend an inhaler dose and does not diagnose asthma.

**Not medical advice.** This is not a medical device and not a substitute for a clinician.

`bandEnabled` controls the job. When the flag is on, `PEAK_BAND` rewrites stored percents and bands from the current personal best. When it is off, the job records a skip and leaves stored bands unchanged. Saving a number still labels it immediately.

Staff can run the office. Staff cannot edit roles and cannot delete accounts. Those two permissions stay with admins.

The seeded member has a personal best of 480 and one dawn reading of 190, which is 40 percent and marked care.

## Stack

Next.js 15, TypeScript, Tailwind CSS, Prisma, SQLite, bcryptjs, and jose. Roles and a Job table are included. The only job type is `PEAK_BAND`.

## Setup

```bash
cd apps/breath-log-agent
npm install
npx prisma migrate deploy
npm run db:seed
npm run build
npm run jobs
```

`npm run jobs` processes due `PEAK_BAND` rows from the command line. The office jobs page can do the same.

## Logins

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@peakslip.test | Admin12345! |
| Staff | staff@peakslip.test | Staff12345! |
| Member | user@peakslip.test | User12345! |

## Pages

Public: `/`, `/about`, `/features`, `/pricing`, `/blog`, `/blog/[slug]`, `/contact`, `/privacy`, `/terms`, `/login`, `/register`, `/faq`, `/how-it-works`, `/disclaimer`, `/zones`, `/sessions`, `/meter`, `/accessibility`, `/server-error`.

Desk: `/dashboard`, `/today`, `/readings`, `/readings/new`, `/readings/[id]`, `/readings/[id]/edit`, `/timeline`, `/care`, `/efforts`, `/bands`, `/best`, `/compare`, `/export`, `/guide`, `/notifications`, `/profile`, `/settings`.

Office: `/admin`, `/admin/readings`, `/admin/readings/new`, `/admin/readings/[id]`, `/admin/readings/[id]/edit`, `/admin/users`, `/admin/users/new`, `/admin/users/[id]`, `/admin/roles`, `/admin/roles/[id]`, `/admin/permissions`, `/admin/jobs`, `/admin/jobs/[id]`, `/admin/audit`, `/admin/settings`, `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]`, `/admin/contacts`, `/admin/contacts/[id]`, `/admin/notifications`, `/admin/testimonials`, `/admin/pricing`, `/admin/media`.

Also `/forbidden` and CSV at `/api/readings/export`. There is no `/500` route.

## Contact

Imran Ahmed  
Email: me@imrandev.bd  
GitHub: https://github.com/imranbru99
