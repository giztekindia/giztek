# GIZTEK business website

A responsive corporate website for GIZTEK IT Asset Management, Mumbai, built with HTML, CSS, and vanilla JavaScript. The contact form submits to a small Express API and delivers enquiries by email through SMTP.

## Run locally

Requires Node.js 20 or newer.

```sh
npm install
cp .env.example .env
# Fill in the SMTP and contact settings in .env
npm start
```

Open [http://localhost:3000](http://localhost:3000). The public website can be viewed without SMTP settings, but contact submissions need valid SMTP configuration to be delivered.

## Contact form configuration

Copy `.env.example` to `.env` and set the SMTP credentials and recipient. Use an app password or a dedicated SMTP credential where available; do not commit real secrets. The site serves the static frontend and `/api/contact` from the same Express server.

The API validates submitted fields, limits the JSON body size, uses a honeypot field, and rate-limits submissions. Health check: `GET /api/health`.

## Deployment

Deploy the repository to a Node.js host that supports Node 20+, install dependencies with `npm install`, and start with `npm start`. Configure the environment variables from `.env.example` in the hosting provider's dashboard. Set `SMTP_SECURE=true` when your mail provider requires implicit TLS (commonly port 465); for STARTTLS, use the provider's recommended port and `SMTP_SECURE=false` (commonly port 587). Ensure the deployed service has HTTPS enabled.

The WhatsApp action is configured for **+91 81083 02603**. Update the number in `public/index.html` if the business WhatsApp number changes.
