# Gorkha Fight Tournament

A responsive tournament poster and fighter registration site for 29–31 January 2027.

## Run locally

Install Node.js 20 or later, then run `npm start`. Open http://localhost:3000.

Set `PORT` to change the port and `HOST` to change the listening address. The default is loopback only.

## Registrations

Successful submissions are stored as JSON Lines in `data/registrations.jsonl` beside the server. Each entry includes a reference and submission timestamp. The data directory is excluded from version control and is not served as a website asset.

For a public launch, host the Node server with persistent storage, arrange organizer access to the registration file, and establish a retention and privacy process for participant details. Static-only hosting cannot save registrations.

## Assets

The tournament artwork and partner marks were adapted from the shared Google Drive tournament poster. Event details follow that poster and the requested dates.
