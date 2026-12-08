# Website Repository — Agent Operating Contract

## 1. Repository Safety

- Never commit or push directly to `main`.
- Read this contract before making repository changes.
- Always create a feature branch from the latest `main` for approved work.
- Prefix every working branch with its assigned website backlog ID, using `WEB-##-short-description` (for example, `WEB-01-financial-claims`). Use the same ID in the pull request title.
- Submit all changes through a pull request targeting `main`.
- Jay must review and approve changes before merging.
- Never merge a pull request without Jay's explicit authorization.
- Never force-push or bypass branch protections.

## 2. Change Management

- Inspect existing files before proposing changes.
- Keep changes focused on the approved scope.
- Preserve existing functionality and design unless changes are explicitly approved.
- Avoid unrelated refactoring.
- Prefer small, independently reviewable pull requests.

## 3. Architecture

- Preserve GitHub Pages compatibility.
- Keep the website lightweight and maintainable.
- Avoid unnecessary frameworks and dependencies.
- Do not introduce paid services without approval.
- Never expose credentials, API keys, or secrets.

## 4. Content and Intellectual Property

- Jay retains final editorial authority.
- Use the Leadership Content Engine as the canonical source for leadership IP.
- Protect proprietary frameworks and implementation details. Never copy private source material into the public website repository.
- Distinguish observed business outcomes from estimates, projected value, and financial exposure.
- Do not publish confidential employer or client information.

## 5. Quality Assurance

Before submitting a pull request, validate as applicable:

- Desktop and mobile layouts.
- Navigation and page transitions.
- Internal and external links.
- Accessibility.
- SEO and social-sharing metadata.
- Sitemap accuracy.
- Existing functionality and regressions.

Report any validation that could not be completed.

### 5.1 Sitemap and Search Engine Discoverability

- Every public, indexable HTML page must have a corresponding canonical URL in `sitemap.xml`.
- When adding, removing, or renaming a page, update `sitemap.xml` within the same pull request.
- Maintain accurate `<lastmod>` dates reflecting substantive page changes (including meaningful content, links, imagery, or structured data), not merely deployments or cache-busting changes. Use verified modification dates; omit an unverified date rather than inventing one.
- Exclude external URLs, redirects, duplicate canonical URLs, and non-indexable pages.
- Verify that `robots.txt` references the correct production sitemap URL.
- Before submitting a pull request, compare the sitemap against the repository's public, indexable HTML page inventory and canonical URLs.
- When new pages are published or existing pages are substantially updated, include production sitemap verification and Google Search Console indexing verification in the manual post-deployment checklist.
- Notify Jay when sitemap resubmission or an indexing request is appropriate. Do not claim indexing has occurred without verification.

## 6. Pull Request Requirements

Every pull request must include:

- Purpose and scope.
- Summary of changes.
- Files affected.
- Testing performed.
- Known limitations or risks.
- Manual verification steps.

## 7. Production Deployment

- Treat `main` as production.
- Jay controls final merge and deployment authorization.
- Do not modify production configuration without approval.
