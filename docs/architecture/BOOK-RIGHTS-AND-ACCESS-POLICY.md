# Book Rights and Access Policy — KitabGhar

- **Document ID**: `KG-RIGHTS-01`
- **Date**: `2026-12-16`

## 1. Separation of Metadata and Full-Text Access
A catalog record in `ebooks` does **not** imply downloadable or readable full-text rights. Every edition carries an explicit `access_status`, `rights_status`, and `license_info`.

## 2. Supported Access States
- `catalog_only`: Metadata and provider reference link (`source_url`) only. No `Start reading` or download button is rendered; backend file endpoints return `403`.
- `preview_available`: Links to external provider preview (`preview_url`) when permitted.
- `free_authorized`: Public-domain or zero-price edition with stored file on KitabGhar (`GET /api/v1/books/:id/file` authorized).
- `purchased` / `subscription` / `licensed` / `approved`: Requires authenticated user entitlement (`PersonalLibrary`, active `Subscription`, or `admin`) verified in `readerService.assertReaderEntitlement` and `bookRightsService.canUserReadOrDownloadBook`.
- `pending_verification` / `unavailable`: Blocked from public reading/download pending verification.

## 3. Regional Copyright Notice (Project Gutenberg / Gutendex)
`bookRightsService.evaluateExternalRights` explicitly marks non-copyrighted Gutendex records as `us_public_domain_verify_region` rather than assuming US public-domain status grants automatic distribution clearance in India or other jurisdictions.
