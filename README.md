# One Bite Humnabad

Website, table requests and staff dashboard. Node 22.13+, no npm packages.

## Run
    cp .env.example .env      # set ADMIN_PASSWORD (12+ characters)
    npm start                 # http://localhost:3000 , staff: /admin
    npm test

## Database
SQLite at `data/onebite.db`, created from `migrations/001_init.sql` on first start.
Add schema changes as `migrations/002_*.sql`. Back up with `sqlite3 data/onebite.db ".backup backup.db"`.

## Photos
Put owner-approved images in `public/photos/`, then add `/photos/name.jpg` in Admin, Content.

## Deploy (only when you decide to)
Needs an always-on Node host with a persistent disk (for example a small VPS or a paid disk plan).
Serverless or ephemeral hosts will lose bookings. Serve over HTTPS, set `SECURE_COOKIES=1`,
`TRUST_PROXY=1` behind a proxy, and `DB_PATH` on the persistent disk. Start with `npm start`.

## Confirm with the owner before launch
| Fact | Current value | Source |
|---|---|---|
| Address | Gada Complex, opp. IB, Humnabad | Snapchat place page, Restaurant Guru |
| Phone | 097411 68873 (Snapchat) vs 084970 22031 (Restaurant Guru) | conflicting |
| Hours | 11 AM to 10 PM daily | same two listings |
| Menu | dish types only, no prices | listing and reviews on Restaurant Guru |
| Instagram | @onebitehumnabad | search result; page not read (blocks automated access) |
| Website | none found | |
| Photos | placeholders | none with permission |

Also confirm booking slots (11:00 to 21:30), 20-guest limit and table capacity (not enforced),
then set `PREVIEW_MODE=0`. No SMS/email alerts: staff check the dashboard.
Decide how long to keep customer names and numbers.
