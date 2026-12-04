# Public website audit and URL migration baseline

**Observation window:** December 3–4, 2026, Toronto. The pre-release website is hosted at [valisenmentalhealth.com](https://valisenmentalhealth.com/). This inventory records production responses before release. A candidate build must be checked separately.

## Crawl and indexing

- The production sitemap returned valid XML with 46 unique URLs. All 46 returned HTTP 200, included one H1 in the initial document, and had nonempty, distinct titles and descriptions. Their `lastmod` timestamps were identical. Generate accurate modification dates from content records or omit them. [Production sitemap](https://valisenmentalhealth.com/sitemap.xml)
- **32 of 46 sitemap entries declared the wrong canonical.** The FAQ hub and all 21 FAQ articles pointed to the .ca FAQ hub. About, Services and all eight Ottawa specialty pages pointed to the homepage. The consultation page, outside the sitemap, also pointed to the homepage. [FAQ article](https://valisenmentalhealth.com/faq/how-to-book) · [Specialty page](https://valisenmentalhealth.com/anxiety-therapy-ottawa)
- Of the sitemap entries, 16 referenced a default social image that returned 404. Another 29 omitted the Open Graph image. The donation page used its own image endpoint. [Missing image](https://valisenmentalhealth.com/og-image.jpg)
- Structured data parsed successfully across the sampled HTML. The clinician profile pages exposed the shared Organization graph only. The directory also returned ItemList, the resource article included Article and BreadcrumbList, and the FAQ articles included FAQPage and Article. Per-page clinical claims and authorship require human review. [Clinician profile](https://valisenmentalhealth.com/therapists/tim-kahtava) · [Resource article](https://valisenmentalhealth.com/resources/five-signs-of-perfectionism)
- Production robots.txt allowed public pages, disallowed `/api/`, `/admin/` and `/c/`, and advertised the HTTPS apex sitemap. HTTP and HTTPS-www requests for `/insurance` each returned a single 301 to the HTTPS apex same path. Preserve the verified host behavior. [Production robots.txt](https://valisenmentalhealth.com/robots.txt)
- Both retired-clinician profile URLs returned 200 and declared indexable canonicals. The main directory, homepage and provider portal advertised five clinicians and French. Preserve surviving clinician URLs. Retire both withdrawn profiles with a true 404 or 410 and remove their links. [Directory](https://valisenmentalhealth.com/therapists) · [Provider portal](https://valisenmentalhealth.com/referrals)
- The provider portal exposed a PDF guide. Its form consent stated that patient referral details were sent to the general-purpose mailbox. Change delivery, patient consent wording, and staff handling together before enabling a replacement pathway. The live portal offered a telephone number and a general email address. Neither a verified clinical fax destination nor Valisen’s specific Ocean listing was visible. Obtain those details from the clinic’s referral coordinator. [Provider portal](https://valisenmentalhealth.com/referrals) · [Referral guide](https://valisenmentalhealth.com/referrals/guide) · [Ocean directory listings](https://support.cognisantmd.com/hc/en-us/articles/115003525492-Find-or-Add-Your-Clinic-to-the-Ocean-Provider-Network)
- The pre-release site had a public contribution page and Stripe handoff. Preserve its public route, thank-you route and existing webhook. This audit opened the read-only pages only. [Contribution page](https://valisenmentalhealth.com/donate)

## Jane and patient access

A fresh raw GET of Jane’s public booking page included the following staff and treatment configuration. The suffixes below are client-side fragments. HTTP 200 for the shared landing page alone cannot establish that a specific practitioner can be selected. [Valisen’s Jane booking page](https://valisenmentalhealth.janeapp.com/)

| Clinician | Jane suffix in repository | Fresh public booking data |
| --- | --- | --- |
| Tim Kahtava | `#/staff_member/5` | Staff ID 5 and name present |
| Dayong Quan | `#/staff_member/7` | Staff ID 7 and name present |
| Ryann Simpson | `#/staff_member/8` | Staff ID 8 and name present |
| Meryem Ibrahim | `#/staff_member/9` | ID absent. Route new clients through clinic coordination pending staff confirmation |

Jane listed free video and telephone consultations of 20 minutes each for IDs 5, 7 and 8. It displayed a $200, 50-minute couples service and hid the price for the 50-minute individual service. Clinical suitability and the clinic’s own verified scope still determine the services to advertise. Staff must confirm current individual treatment pricing and Meryem’s booking setup in Jane before release. No appointments, referrals, payments or test patients were created. [Public Jane booking](https://valisenmentalhealth.janeapp.com/)

## URL-by-URL disposition

The table covers all 46 sitemap locations, public links discovered in server-rendered navigation, existing campaign and preview variant pages, and an intentionally absent page. It contains 100 distinct URL paths. “Self” includes the normalized trailing slash for the homepage. The last column gives the continuity requirement for each pre-existing route, for comparison with the candidate release. For legacy booking aliases, preserve supported query parameters and the clinic's referral attribution as appropriate.

| Pre-release path | Sitemap | Observed HTTP | Observed canonical | Migration requirement |
| --- | --- | --- | --- | --- |
| `/` | Yes | 200 | Self | Retain URL |
| `/about` | Yes | 200 | Homepage | Retain URL |
| `/ads-preview` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/adhd` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/anxiety` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/arabic` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/cbt` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/couples` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/depression` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/female-muslim-therapist` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/free-consultation` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/keyword-map` | — | 200 | — | Retain, exclude from indexing |
| `/ads-preview/mandarin` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/muslim-marriage` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/muslim-therapy` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/ocd` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/online-therapy` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/panic` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/perfectionism` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/psychotherapists` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/social-anxiety` | — | 200 | Homepage | Retain, exclude from indexing |
| `/ads-preview/trauma` | — | 200 | Homepage | Retain, exclude from indexing |
| `/anxiety-therapy-ottawa` | Yes | 200 | Homepage | Retain URL |
| `/book-consultation` | — | 307 → 200 | Homepage | `/consultation?source=legacy_booking` |
| `/consultation` | — | 200 | Homepage | Retain URL |
| `/depression-therapy-ottawa` | Yes | 200 | Homepage | Retain URL |
| `/donate` | Yes | 200 | Self | Retain URL |
| `/donate/thank-you` | — | 200 | /donate | Retain, exclude from indexing |
| `/faq` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/am-i-burnt-out` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/am-i-depressed` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/does-insurance-cover-therapy` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/do-i-have-anxiety` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/dont-know-what-i-need` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/first-therapy-session` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/how-long-therapy` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/how-often-therapy` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/how-to-book` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/how-to-find-therapist` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/is-my-grief-normal` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/languages-offered` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/rp-vs-rsw` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/stress-vs-anxiety` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/tax-deductible-therapy` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/therapist-credentials` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/therapy-approaches` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/therapy-cost-ottawa` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/trauma-signs` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/what-is-valisen` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/faq/which-plans-cover-rps` | Yes | 200 | Wrong .ca FAQ | Retain URL |
| `/get-matched` | — | 307 → 200 | Homepage | `/consultation` (existing alias) |
| `/grief-counselling-ottawa` | Yes | 200 | Homepage | Retain URL |
| `/insurance` | Yes | 200 | Self | Retain URL |
| `/life-transitions-therapy-ottawa` | Yes | 200 | Homepage | Retain URL |
| `/privacy-policy` | Yes | 200 | Self | Retain URL |
| `/quiz` | — | 200 | Self | Retain, exclude from indexing |
| `/referrals` | Yes | 200 | Self | Retain URL |
| `/referrals/guide` | — | 200 | — | Retain URL |
| `/referrals/privacy-policy` | — | 200 | Self | Retain referral privacy access |
| `/referrals/therapists/dayong-quan` | — | 200 | Self | Retain provider profile or permanently redirect to the same clinician |
| `/referrals/therapists/meryem-ibrahim` | — | 200 | Self | Retain provider profile or permanently redirect to the same clinician |
| `/referrals/therapists/ryann-simpson` | — | 200 | Self | Retain provider profile or permanently redirect to the same clinician |
| `/referrals/therapists/tim-kahtava` | — | 200 | Self | Retain provider profile or permanently redirect to the same clinician |
| `/referrals/therapists/wilfred-bengnwi` | — | 200 | Self | 404 or 410 |
| `/relationship-counselling-ottawa` | Yes | 200 | Homepage | Retain URL |
| `/resources` | Yes | 200 | Self | Retain URL |
| `/resources/five-signs-of-perfectionism` | Yes | 200 | Self | Retain URL |
| `/self-esteem-therapy-ottawa` | Yes | 200 | Homepage | Retain URL |
| `/services` | Yes | 200 | Homepage | Retain URL |
| `/stress-therapy-ottawa` | Yes | 200 | Homepage | Retain URL |
| `/terms` | Yes | 200 | Self | Retain URL |
| `/thank-you` | — | 200 | /consultation | Retain, exclude from indexing |
| `/therapists` | Yes | 200 | Self | Retain URL |
| `/therapists/dayong-quan` | Yes | 200 | Self | Retain URL |
| `/therapists/meryem-ibrahim` | Yes | 200 | Self | Retain URL |
| `/therapists/ryann-simpson` | Yes | 200 | Self | Retain URL |
| `/therapists/tim-kahtava` | Yes | 200 | Self | Retain URL |
| `/therapists/wilfred-bengnwi` | Yes | 200 | Self | 404 or 410 |
| `/trauma-therapy-ottawa` | Yes | 200 | Homepage | Retain URL |
| `/valisen-url-audit-missing` | — | 404 | Homepage | 404 or 410 |
| `/welcome` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/adhd` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/anxiety` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/arabic` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/cbt` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/couples` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/depression` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/female-muslim-therapist` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/free-consultation` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/mandarin` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/muslim-marriage` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/muslim-therapy` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/ocd` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/online-therapy` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/panic` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/perfectionism` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/psychotherapists` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/social-anxiety` | — | 200 | Self | Retain, exclude from indexing |
| `/welcome/thank-you` | — | 200 | /welcome | Retain, exclude from indexing |
| `/welcome/trauma` | — | 200 | Self | Retain, exclude from indexing |

## Additional route families and verification limits

The existing `/booking/[code]`, `/c/[code]`, `/google-ads/*`, private administration and API handlers also carry application behavior. Preserve their route contracts. Audit their redirects, authentication, event counting and integrations against a local or dedicated staging system. Requests that identify operational QR placements or start an attributed campaign journey can affect live statistics. This crawl excluded such requests, private routes, checkout sessions, webhooks and form submissions.

The sitemap gave no Search Console impressions, selected Google canonicals or indexing decisions. A release owner with property access should submit the new sitemap after approval, inspect homepage, existing specialty, FAQ, clinician, referral and new OHIP URLs, and compare declared and Google-selected canonicals. Check retired URLs, Core Web Vitals, crawl errors and Page indexing after launch. [Google URL Inspection](https://support.google.com/webmasters/answer/9012289) · [Google Sitemaps report](https://support.google.com/webmasters/answer/7451001)
