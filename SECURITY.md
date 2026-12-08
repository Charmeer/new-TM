# Security Policy

## Supported Versions

Only the latest `main` branch of TravelMind is actively supported with security updates.

## Reporting a Vulnerability

Please report security issues privately by emailing the project maintainers or opening a private security advisory on GitHub instead of posting public issues with exploit details.

Include:
- Affected component (`artifacts/travelmind`, `artifacts/api-server`, or `backend`)
- Reproduction steps or proof of concept
- Potential impact

## Security Controls

- All secrets and API keys must be supplied via environment variables (never committed to git).
- `AUTH_SESSION_SECRET` must be set to a random >=32-character secret in production.
- `ADMIN_API_KEY` is required (`X-Admin-Key` header) for administrative `/cache/*` endpoints.
- Dependencies are pinned and audited before release.
