# Clinic infrastructure release

Review branch **clinic-infrastructure-phase**, based on release revision **b71bc7b**. The existing checkout contains other work in progress. This branch uses the newer release as its base, which includes the deployed booking, quiz, checkpoint, campaign and Stripe donation work. Local-only previews and experimental assets remain in the original checkout.

## Before a production release

1. Record the current Netlify deploy ID, database migration list, runtime settings and redirect configuration. Keep a database backup in the approved clinical environment. Review the migration in staging first.
2. Confirm the release facts with the four clinicians and their public colleges, including registered titles and clinical scope. Confirm Sun Life eligibility rules, private session prices, approved coverage wording and the actual Jane service fees. Live Jane public data showed staff IDs 5, 7 and 8. Meryem uses the intake pathway until Jane enables and confirms her public booking destination.
3. Confirm the OceanMD destination and medical fax. Enter the verified settings from [Provider referrals](PROVIDER_REFERRALS.md). Confirm any permission to publish the ProMed relationship before adding names or logos. Verify physician credentials, current CPSO details, consent to publication, insured service eligibility and referral protocol before publishing an individual physician profile.
4. Have authorized clinic staff and the privacy lead review the new disclosures, data residency and subprocessors, retention, consent and booking workflows. Have a clinician review the new service and FAQ copy. The code records only real clinical approval.
5. Apply the three new migrations in order on a staging database. Compare the booked named and pooled slot behaviour before and after retiring the old clinician's availability. Keep historical bookings and referral records.
6. Run `npm ci`, `npm test`, `npm run lint` and `npm run build`. Run synthetic browser checks against a local or approved staging origin. Verify real staging configuration for Turnstile, notifications, Stripe test mode, Jane links and signed Ads attribution. Never send fabricated clinical records to production workflows.
7. Obtain explicit approval before production release. Apply approved schema changes and publish the approved build. Enable the two newly gated forms separately after the corresponding integrations and authorized access pass staging and the staff workflow is ready.

## OHIP queue operations

Enable with `OHIP_WAITLIST_ENABLED=true`, a separate random `OHIP_WAITLIST_SECRET` of at least 32 characters, the approved server-only Supabase settings and matching Turnstile keys. Scope Turnstile to approved hostnames. Use only the hosting provider’s trusted ingress and retain its client-IP header. The app and database fail closed when a verification or storage operation fails. Rate limiting stores keyed hashes that expire from the throttle table on subsequent traffic.

Grant `valisen_waitlist_coordinator` only to individual authorized PostgreSQL staff accounts using the clinic’s approved encrypted admin client. The waitlist is under `clinic_intake`. Monitor the durable `ohip_notifications` queue or subscribe through a clinic-approved server listener to `valisen_waitlist_intake`. These alerts contain no patient details. Keep monitoring even during deployment or after restoring service.

Review `ohip_waitlist` in a restricted clinical environment. Mark records as `contacted` when you reach the person and `handed_off` after transfer through the approved clinical system. Acknowledge alerts after reviewing them. For withdrawals, use the administrative phone pathway, verify identity privately and delete the verified entry. The audit trail stores the opaque record ID, staff login, action and time. Rejoin creates a new consent record. Apply the clinic-approved retention and purge schedule to old queue, notification and audit records. Keep exports within an approved clinical system using minimum necessary fields and authorized access.

## Analytics and rollout

Third-party marketing tags and patient-level Ads conversion emission are disabled. First-party attribution, campaign routes and the internal reporting workflow remain. Validate campaign measurement with the marketing owner before changing bidding or enabling any future aggregate measurement. Consultation, referrals, quizzes and the OHIP waitlist use restricted browser policies. The referral and OHIP forms deliver to database queues.

The public audit contains the per-URL migration map. The two booking aliases use permanent 301s and preserve query parameters. The discontinued clinician’s profile and provider profile return 404. Service pages, FAQ articles and current therapist URLs retain their established paths. The deployed apex HTTPS and www redirects are implemented by the host. Preserve them and the existing Search Console verification at cutover.

## Rollback

Disable the two forms if approved submissions or staff coordination fail. Retain already received entries and alert the authorized coordinators. Restore the last vetted application build using the hosting provider, review legacy email delivery and marketing tag behaviour before restoring those paths, and retain additive intake tables and records. The departed clinician's old capacity must stay retired. Review database backups and remediation with the privacy lead before any destructive change.

## Search Console after launch

Submit /sitemap.xml. Inspect homepage, the therapist directory, current clinician pages, representative existing specialty and FAQ pages, provider referrals and /ohip-therapy. Compare declared and selected canonicals. Request reindexing for changed priority pages after confirming a live 200 response, self-canonical and server-rendered content. Check page indexing, redirects and mobile/Core Web Vitals reports after deployment. Verify previews, thank-you pages and administrative screens remain excluded. Use Search Console and first-party aggregate reports to monitor trends.

## Local verification

- Built the production bundle using a public synthetic Turnstile site key. Unit tests ran against mocks and both database workflow checks used isolated in-memory PostgreSQL.
- The browser script checks every sitemap URL for HTTP 200, a self-canonical and an H1. It exercises the mobile menu, directory filters and comparison, waitlist error and retry, and unauthenticated access. Referrals were tested separately with synthetic success and failure. The PDF routes returned actual PDF files.
- Reviewed Chrome and Edge layouts from mobile through desktop. Use `scripts/clinic-phase-browser-qa.mjs` and `scripts/referrals-qa.mjs` for replication. A local browser check does not establish care delivery, processor approvals, field Core Web Vitals, search indexing or live booking capacity.
