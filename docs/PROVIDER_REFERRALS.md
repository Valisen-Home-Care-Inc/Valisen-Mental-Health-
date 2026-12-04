# Healthcare provider referrals

The public entry point remains /referrals. It provides links to the current clinician roster, referral PDF guide, printable form and physician-office poster. The poster uses a QR code for the public referral page.

## Release setup

- Apply the secure provider coordination migration to the approved database. It preserves historical records and extends the existing referral table with status tracking and an audit trail.
- Create a separately authenticated database account for each authorized coordinator. Grant membership in `valisen_referral_coordinator`. Use an approved encrypted database client. The shared growth dashboard contains an access instruction page.
- Set `SECURE_PROVIDER_REFERRALS_ENABLED=true` only after approved staff access, storage, notification and bot verification work in staging.
- Set `REFERRAL_OCEAN_URL` to Valisen’s verified HTTPS listing and `REFERRAL_SECURE_FAX` to its verified medical fax number. Unconfigured channels stay hidden.
- Configure the existing server-only Supabase and Turnstile settings. The server stores authorized coordination submissions in the restricted queue. Any configured email alert contains a generic notification without patient details. Clinical narratives and documents belong in an approved medical referral channel.
- Approve the updated privacy disclosure and review historic referral retention. Earlier deliveries may still exist in the legacy email inbox. Follow clinic authorization and retention policy for those records.

For local verification, run the referral unit tests and `node scripts/referral-storage-qa.mjs <path-to-pglite-dist-index.js>`. Run the referral browser script on a credential-free or synthetic staging instance. Confirm receipt and staff access through approved synthetic test accounts before publishing the online form.
