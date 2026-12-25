# One Bite Humnabad

Website concept and booking-request backend for One Bite Humnabad. The home page includes sourced public-listing review excerpts and listing photos; the menu page embeds user-uploaded menu images with source links and an outdated-menu warning.

## Preview on Cloudflare Pages (static)

This repository now includes a static preview build so you can see the website on Cloudflare Pages without setting up a server or database.

- **Build command:** `npm run build:preview`
- **Build output directory:** `dist`
- **Root directory:** `/`
- **Build system:** install dependencies is not required; the project uses Node.js built-ins.
- **Node version:** 22.13 or newer.

In Cloudflare Pages, connect this repository and use the settings above. The build creates the home, menu, food-order, gallery, visit and table-request preview pages. The public-page preview banner has been removed from the site template. However, this static build still cannot receive order submissions or table requests.

**Important:** This static build is not a production ordering system: food-order submission is disabled, table requests are not connected, and `/admin` is unavailable on static hosting. Do not send customers to this static build for live ordering. Do not describe orders or bookings as live or accept customer information through this preview. Third-party photos and customer review excerpts need appropriate rights/attribution and owner approval before commercial launch; the menu images are user-uploaded and may be outdated.

## Local checks

```sh
npm run build:preview
npm run check
npm test
```

Open `dist/index.html` for a quick visual check, or serve the `dist` directory with any static file server to test navigation.

## Existing Node.js booking backend

The Node.js server uses `node:http` and the built-in SQLite module. It accepts food-order requests at `/order`, stores them in the database, and shows the staff queue at `/admin/orders` after sign-in. The order form requires a name, Indian mobile number, and order details; a message/special instructions field is optional. Staff can update order status. A request is not an accepted order until the restaurant confirms it. To run it locally, use Node 22.13 or newer:

```sh
cp .env.example .env
# Set ADMIN_PASSWORD to a unique password of at least 12 characters.
npm start
``

Then visit `http://localhost:3000`; the staff login is at `/admin`. The database is created at `data/onebite.db` and applies `migrations/001_init.sql` plus `migrations/002_orders.sql` for persistent order requests.

**Do not deploy the existing Node/SQLite server as if it were a Cloudflare Pages application.** Cloudflare Pages static hosting does not run this Node HTTP server or provide a persistent local SQLite file. To make real bookings, food orders, and staff management work on Cloudflare Pages, the backend must be adapted to Pages Functions/Workers and Cloudflare D1, with migrations and secure environment bindings. That platform migration is not included in this static preview build.

## Business information to confirm

Public listings conflict on the phone number, so neither should be treated as owner-confirmed. Confirm all details with the restaurant before launch.

| Detail | Current draft | Status |
|---|---|---|
| Address | Gada Complex, opposite IB, Humnabad, Karnataka, India | Public listing; confirm with owner |
| Phone | 097411 68873 and 084970 22031 | Conflicting listings; confirm correct number |
| Hours | 11:00 AM–10:00 PM daily | Public listings; confirm with owner |
| Menu and prices | A few dish types; prices omitted | Incomplete; confirm actual menu |
| Instagram | @onebitehumnabad | Public search result; confirm account |
| Photos | Placeholder gallery | Replace only with owner-approved photos |

Booking hours, table capacity, availability, customer-data retention, and any confirmation/notification process must be agreed with the owner before enabling real booking requests.

## Security and launch notes

- Set `PREVIEW_MODE=0` only after the owner approves the public content and the production platform is correctly configured.
- Use HTTPS and secure cookies on the Node deployment.
- Keep `.env`, database files, customer booking data, and secrets out of Git.
- No paid services, publication, or restaurant outreach are authorized by this repository change.
