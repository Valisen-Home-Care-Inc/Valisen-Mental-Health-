# OHIP physician psychotherapy waitlist

Public page: `/ohip-psychotherapy` · API: `/api/ohip-waitlist`, `/api/ohip-waitlist/withdraw` ·
Staff view: `/admin/checkpoints/ohip-waitlist` · Migration: `supabase/migrations/20261205000000_ohip_waitlist.sql`

## Status

Built and tested with synthetic data. **Real submissions are disabled** (`OHIP_WAITLIST_ENABLED` is not
`true`). While disabled, the form is visible but inactive and tells visitors to call the clinic.

Technical safeguards are not, on their own, PHIPA compliance. The clinic's privacy officer must confirm
the items below before enabling.

## Requirements before enabling in production

1. **Backend approval.** The waitlist uses the clinic's existing Supabase project (already used for the CRM).
   Confirm that the project is approved for personal health information: data residency (region), the
   provider's data processing agreement, access controls on the Supabase dashboard (MFA, least privilege),
   and backups.
2. **Apply the migration by hand** in Supabase (`20261205000000_ohip_waitlist.sql`). It creates two
   RLS-locked tables reachable only through service-role functions.
3. **Encryption key.** Generate `OHIP_WAITLIST_ENCRYPTION_KEY` (32 random bytes, base64), store it only in
   Netlify environment variables, and keep an offline escrow copy. Without it, stored data cannot be read.
4. **Retention schedule.** Decide how long active and withdrawn registrations are kept once the pathway
   opens or closes, and who deletes them. The code removes identifiers immediately on full withdrawal but
   does not yet run scheduled purges.
5. **Privacy policy.** Review the new "OHIP Physician Psychotherapy Waitlist" section.
6. **Turnstile** keys must be set (already required for other forms).
7. Then set `OHIP_WAITLIST_ENABLED=true` and redeploy. Submit one synthetic registration, confirm it in the
   staff view, then withdraw it.

## Staff workflow (admin page)

`/admin/checkpoints/ohip-waitlist` lets staff set each person's stage (New, Contacted, Referral received,
Appointment booked, Closed), label sign-ups as tests (excluded from the waitlist and counts), remove a person on
request (identifiers deleted, consent withdrawal logged) and permanently delete entries labelled as tests.
This needs the second migration, `supabase/migrations/20261208000000_ohip_waitlist_admin.sql`, applied by hand in
the Supabase SQL editor. Until it is applied, the list still loads and edits show a "needs the database update"
message.

## What is collected

Full name, email, phone, preferred contact method, physician-referral status, Ontario-residency
confirmation, and one required consent that covers both waitlist administration and messages about
private psychotherapy (clinic decision, 2026-12-05; see the legal note below). No health card number, symptoms or medical history.

## Safeguards in the code

- Field-level AES-256-GCM encryption (record- and field-bound) before data leaves the server, plus the
  database's own at-rest encryption. Email duplicate detection uses an HMAC blind index.
- Same-origin check, JSON-only, 6 KB body cap, honeypot, Cloudflare Turnstile, per-IP rate limit
  (5 per 10 minutes), strict server-side validation.
- No personal data in logs, URLs, analytics or ad tags. The staff alert email to info@ carries only the time and an
  admin link. The registrant gets a confirmation at their own address with next steps and their private manage link
  (no name, phone or referral status). The page is excluded from site analytics and
  Google Ads tags and served with a strict CSP and `no-referrer`.
- Consent ledger: every grant, decline and withdrawal is stored with the wording version and a SHA-256 of
  the exact wording. Private-service messages can be unsubscribed from separately at any time
  without affecting the waitlist.
- Withdrawal: a random token shown once after registration (only its hash is stored), delivered in the URL
  fragment so it never reaches server logs. Options: unsubscribe from private-service messages, or leave the waitlist
  (identifiers deleted). People without the link can contact the clinic.

## Legal note on the combined consent

At the clinic's direction, consent to private-service messages is part of the single required waitlist
consent. Canada's anti-spam law (CASL) expects consent to commercial messages to be requested separately,
and PHIPA restricts marketing uses of health information. Have privacy counsel review this wording before
enabling real submissions. Keep the unsubscribe path working regardless.

## Physician referrals for this pathway

Accepted by fax at 1-343-633-0032, marked "OHIP physician psychotherapy — waitlist". The existing Ocean
eReferral form is for private psychotherapy only. When a separate Ocean service is configured and verified
for this pathway, set `OCEAN_OHIP_PHYSICIAN_PSYCHOTHERAPY_EREFERRAL_URL` in `lib/siteConfig.ts`.

## Local testing

```
OHIP_WAITLIST_ENABLED=true
OHIP_WAITLIST_STORE=memory
OHIP_WAITLIST_ENCRYPTION_KEY=<32 random bytes, base64>
```

Use synthetic data only. Memory mode is ignored in production.
