import Image from "next/image";
import Link from "next/link";
import Quiz from "@/components/site/Quiz";
import SiteShell from "@/components/site/SiteShell";
import StickyBook from "@/components/site/StickyBook";
import { feeText, firstName, siteProfile } from "@/components/site/team";
import { BookingHelp } from "@/components/site/LiveCopy";
import { BookPill, CallPill, HeadingSub } from "@/components/site/ui";
import { getTherapistIntakeUrl } from "@/lib/intake";
import { getLanguagePagesFor } from "@/lib/languagePages";
import { COUPLES_SESSIONS, getActiveTherapists, joinList, regulatoryCollege, seesCouples, type Therapist } from "@/lib/therapists";

const COLLEGE = {
  CRPO: "College of Registered Psychotherapists of Ontario",
  OCSWSSW: "Ontario College of Social Workers and Social Service Workers",
} as const;

export default function TherapistProfile({ therapist }: { therapist: Therapist }) {
  const profile = siteProfile(therapist);
  const first = firstName(therapist);
  const last = therapist.name.slice(first.length + 1);
  const bookable = !therapist.comingSoon && therapist.acceptingNewClients;
  const intakeHref = getTherapistIntakeUrl(therapist.slug);
  const book = (look: "acc" | "ink", placement: "profile" | "final_primary") =>
    bookable ? (
      <BookPill href={intakeHref} look={look} page="therapist_profile" placement={placement} therapistId={therapist.slug}>Book with {first}</BookPill>
    ) : (
      <Link href="/therapists" className={`vs-pill ${look}`}>See who&apos;s taking new clients</Link>
    );
  const others = getActiveTherapists().filter((item) => item.slug !== therapist.slug);
  const languagePages = getLanguagePagesFor(therapist);

  return (
    <SiteShell bookingHref={bookable ? intakeHref : undefined} sticky={bookable ? <StickyBook label={`Book with ${first}`} href={intakeHref} page="therapist_profile" therapistId={therapist.slug} /> : undefined}>
      <section className="vs-navy">
        <div className="vs-prof">
          <div className="tx0">
            <Link href="/therapists" className="bk0" style={{ fontSize: 17, fontWeight: 600, textUnderlineOffset: 5, textDecoration: "underline", padding: "12px 0" }}>All therapists</Link>
            <div className="vs-stack s">
              <h1><span>{first}</span> <span>{last}</span><span className="vs-sr">, </span><HeadingSub>{therapist.credentials}</HeadingSub></h1>
              <p className="vs-h3 s" style={{ color: "var(--accent-soft)", maxWidth: "23em" }}>{therapist.headline}</p>
              <p className="vs-p" style={{ maxWidth: "30em" }}>{therapist.cardStatement}</p>
              {profile.native && !therapist.languageSection ? <p lang="zh" style={{ fontSize: 24, fontWeight: 600 }}>{profile.native}</p> : null}
            </div>
            <div className="vs-act">{book("acc", "profile")}<CallPill page="therapist_profile" /></div>
          </div>
          <div className="ph">
            {therapist.photo ? <Image src={therapist.photo} alt={`${therapist.name}, ${therapist.credentialSummary}`} fill sizes="(max-width: 900px) 100vw, 45vw" priority style={{ objectPosition: profile.heroPosition }} /> : null}
          </div>
        </div>
      </section>

      <section className="vs-acc" aria-label="At a glance">
        <div className="vs-sec" style={{ paddingTop: 44, paddingBottom: 32 }}>
          <dl className="vs-facts">
            <div><dt>Speaks</dt><dd>{joinList(therapist.languages)}</dd></div>
            <div><dt>Sees</dt><dd>{profile.sees}</dd></div>
            <div><dt>{therapist.therapySessionDurationMinutes} minutes</dt><dd>{feeText(therapist)}{seesCouples(therapist) ? <small>Couples, ${COUPLES_SESSIONS[0].price}</small> : null}</dd></div>
            <div><dt>Where</dt><dd>{profile.where}</dd></div>
          </dl>
        </div>
      </section>

      <section>
        <div className="vs-sec vs-duo ln">
          <h2 className="vs-h2 s">A grounded place to begin</h2>
          <div className="vs-stack s">
            {therapist.intro.map((paragraph) => <p key={paragraph} className="vs-lead">{paragraph}</p>)}
            {languagePages.length > 0 ? (
              <p className="vs-p s">
                More about{" "}
                {languagePages.map((page, index) => <span key={page.path}>{index === 0 ? "" : " and "}<Link href={page.path} className="vs-link">{page.label.charAt(0).toLowerCase() + page.label.slice(1)}</Link></span>)}.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {therapist.languageSection ? (
        <section className="vs-navy">
          <div className="vs-sec vs-duo ln">
            <div className="vs-stack s">
              <h2 className="vs-h2 s">{therapist.languageSection.heading}</h2>
              <p lang="zh-Hans" className="vs-h3 s" style={{ letterSpacing: 0, color: "var(--accent-soft)" }}>{therapist.languageSection.mandarinHeading}</p>
            </div>
            <div className="vs-stack s">{therapist.languageSection.paragraphs.map((paragraph) => <p key={paragraph} className="vs-p">{paragraph}</p>)}</div>
          </div>
        </section>
      ) : null}

      <section className="vs-light">
        <div className="vs-sec vs-stack">
          <h2 className="vs-h2 s">Therapy for {therapist.primaryConcerns}</h2>
          <div className="vs-rows">{therapist.areasOfSupport.map((area) => <div key={area.title} className="vs-row"><h3>{area.title}</h3><p>{area.description}</p></div>)}</div>
        </div>
      </section>

      <section>
        <div className="vs-sec vs-stack" style={{ gap: 88 }}>
          <div className="vs-duo ln">
            <h2 className="vs-h2 s">What sessions feel like</h2>
            <div className="vs-stack s">
              <p className="vs-lead"><strong>{therapist.therapyStyle.summary}</strong></p>
              {therapist.therapyStyle.paragraphs.map((paragraph) => <p key={paragraph} className="vs-p">{paragraph}</p>)}
              <p className="vs-p s">{first} draws on: {therapist.therapyStyle.tags.join(", ")}.</p>
            </div>
          </div>
          <div className="vs-duo ln">
            <h2 className="vs-h2 s">Professional background</h2>
            <dl className="vs-rows">
              <div className="vs-row c">
                <dt>College</dt>
                <dd>{COLLEGE[regulatoryCollege(therapist)]}{therapist.registration ? `, no. ${therapist.registration.number}` : ""}. <Link href="/faq/therapist-credentials" className="vs-link">Check it yourself</Link></dd>
              </div>
              {therapist.credentialsList.map((item) => <div key={item.label} className="vs-row c"><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
            </dl>
          </div>
          <div className="vs-duo ln">
            <h2 className="vs-h2 s">Session details</h2>
            <div className="vs-stack s">
              <dl className="vs-rows">{therapist.logistics.map((item) => <div key={item.label} className="vs-row c"><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
              <p className="vs-p s">
                Paying with benefits? Read <Link href="/insurance" className="vs-link">how insurance works at Valisen</Link> or{" "}
                <Link href="/faq/therapy-cost-ottawa" className="vs-link">what therapy costs in Ottawa</Link>. You can also{" "}
                <Link href="/faq/therapist-credentials" className="vs-link">check any therapist&apos;s registration</Link> yourself.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="vs-acc">
        <div className="vs-sec vs-stack m">
          <h2 className="vs-hb">Talk first, for free</h2>
          <p className="vs-lead">Your first consultation is 20 minutes, by phone, and costs nothing. Ask about the approach, the fee and your insurance, then decide.</p>
          <div className="vs-p s vs-stack s"><h3 className="vs-h3 s">Not sure if this therapist is the right fit?</h3><p>Send your consultation preferences and our team will coordinate the next step with you.</p><BookingHelp /></div>
          <div className="vs-act">{book("ink", "final_primary")}<Link href="/insurance" className="vs-pill line">Check your insurance</Link></div>
        </div>
      </section>

      <Quiz page="therapist_profile" />

      <section className="vs-light" aria-labelledby="others">
        <div className="vs-sec vs-stack m">
          <h2 id="others" className="vs-h2 s">Or meet someone else</h2>
          <div className="vs-oth">
            {others.map((other) => (
              <Link key={other.slug} href={other.profileUrl}>
                <span className="im"><Image src={other.photo ?? other.avatar ?? ""} alt="" width={480} height={600} sizes="(max-width: 900px) 180px, 260px" style={{ objectPosition: siteProfile(other).position }} /></span>
                <b>{other.name}</b>
                <span className="l">{joinList(other.languages)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
