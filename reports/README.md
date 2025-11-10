# Audit Reports

This directory contains automated quality audit reports for In The Pocket.

## Running Audits

### Prerequisites
Ensure the development server is running on `http://localhost:5000` or set `AUDIT_URL` environment variable.

### Available Audits

#### Image Audit
Scans all React components for missing alt text, missing width/height, and large image files.

```bash
tsx scripts/audit-images.ts
```

Output: `reports/images/images.txt`

#### Accessibility Audit (axe-core)
Runs accessibility checks on all main routes.

```bash
tsx scripts/audit-axe.ts
```

Output: `reports/axe/{route}/{timestamp}-axe.json`

#### Link Checker
Checks for broken internal and external links.

```bash
tsx scripts/audit-links.ts
```

Output: `reports/links/link-check.txt`

#### Lighthouse Audits
Runs performance, accessibility, SEO, and best practices audits.

**Note:** Requires Chromium and proper environment setup. Run via:

```bash
CHROME_PATH=$(which chromium) tsx scripts/audit-lighthouse.ts
```

Output: `reports/lighthouse/{route}/{timestamp}-{desktop|mobile}.html`

#### Quick Single-Page Audit

```bash
CHROME_PATH=$(which chromium) tsx scripts/audit-lighthouse-quick.ts <route-name> <route-path>
```

Example:
```bash
CHROME_PATH=$(which chromium) tsx scripts/audit-lighthouse-quick.ts home /
```

### Running All Audits

```bash
tsx scripts/audit-images.ts && \
CHROME_PATH=$(which chromium) tsx scripts/audit-lighthouse.ts && \
tsx scripts/audit-axe.ts && \
tsx scripts/audit-links.ts
```

## Viewing Reports

- **Images**: Text report at `reports/images/images.txt`
- **Lighthouse**: HTML reports at `reports/lighthouse/{route}/`
- **Axe**: JSON reports at `reports/axe/{route}/`
- **Links**: Text report at `reports/links/link-check.txt`

Admin users can view reports via the Admin Reports page at `/admin/reports`.

## Target Scores

- **Lighthouse**: ≥90 for Performance, Accessibility, Best Practices, SEO
- **Axe**: No critical accessibility violations
- **Links**: No broken internal links
- **Images**: All images with alt text and explicit dimensions
