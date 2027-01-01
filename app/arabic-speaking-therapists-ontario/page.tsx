import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LanguageActions, LanguageHero, Say, faqSchema } from "@/components/LanguagePageParts";
import Quiz from "@/components/site/Quiz";
import SiteShell from "@/components/site/SiteShell";
import StickyBook from "@/components/site/StickyBook";
import TherapistStrip from "@/components/site/TherapistStrip";
import { stripPeople } from "@/components/site/team";
import { Closing, Questions } from "@/components/site/ui";
import { MATCHING_FORM_URL, getConsultationRequestUrl } from "@/lib/intake";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import {
  CONSULTATION_DURATION_MINUTES,
  COUPLES_PRICE_TEXT,
  THERAPY_SESSION_DURATION_MINUTES,
  getTherapistsByLanguage,
  joinList,
  seesCouples,
} from "@/lib/therapists";

const PATH = "/arabic-speaking-therapists-ontario";
const therapists = getTherapistsByLanguage("Arabic");
const onlyTherapist = therapists.length === 1 ? therapists[0].slug : undefined;

export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: "Arabic-Speaking Therapists in Ottawa & Ontario | Valisen",
  description:
    "Online therapy in Arabic with registered therapists, in Ottawa and across Ontario. Compare therapists and fees, and book a free call. علاج نفسي بالعربية",
  absoluteTitle: true,
});

const fees = therapists.map((therapist) => therapist.therapySessionPriceMaximum);
const lowest = Math.min(...fees);
const highest = Math.max(...fees);
const feeText = lowest === highest ? `$${lowest}` : `$${lowest} to $${highest}`;
const feeTextArabic = lowest === highest ? `${lowest} دولارًا كنديًا` : `بين ${lowest} و${highest} دولارًا كنديًا`;

const coupleNames = therapists.filter(seesCouples).map((therapist) => therapist.name.split(" ")[0]);

const FAQS = [
  {
    question: "Which Arabic dialect do the therapists speak?",
    answer:
      "Ask in your free consultation. It's a good chance to hear how you understand each other before you book a paid session.",
  },
  {
    question: "Can I switch between Arabic and English?",
    answer:
      "Yes. Every therapist on this page also works in English, and you can move between the two in the same session.",
  },
  ...(coupleNames.length > 0
    ? [
        {
          question: "Do you offer couples therapy in Arabic?",
          answer: `Yes, with ${joinList(coupleNames)}. Couples sessions are ${COUPLES_PRICE_TEXT}, total for both partners.`,
        },
      ]
    : []),
  {
    question: "Do I have to live in Ottawa?",
    answer:
      "No. Valisen is based in Ottawa, but every session is by video. You can join from anywhere in Ontario, including Toronto, Mississauga, London and Windsor.",
  },
];

const ARABIC_STEPS = [
  "أرسلوا طلبًا عبر الموقع أو اتصلوا بنا. النموذج باللغة الإنجليزية، ويمكنكم أن تكتبوا في الخانة الأخيرة أنكم تفضلون جلسات بالعربية.",
  `تحدثوا مع المعالِجة في مكالمة هاتفية مجانية مدتها ${CONSULTATION_DURATION_MINUTES} دقيقة.`,
  "إذا شعرتم بالارتياح، احجزوا جلستكم الأولى.",
];

/** From each person's own profile in lib/therapists.ts. Add one per new clinician. */
const NOTES: Record<string, string> = {
  "salima-chehardine": "Salima has over 10 years of experience in mental health. She works in Arabic, French and English, and also supports people with PTSD and work burnout.",
  "meryem-ibrahim": "Arabic is Meryem's first language. She has worked with immigrants and refugees, and offers faith-integrated Islamic counselling to people who ask for it.",
};

export default function ArabicTherapyPage() {
  if (therapists.length === 0) notFound();

  return (
    <SiteShell sticky={<StickyBook label="Book a free call" href={onlyTherapist ? getConsultationRequestUrl(onlyTherapist, "website") : MATCHING_FORM_URL} />}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema(FAQS, "en-CA")) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Therapists", path: "/therapists" },
            { name: "Arabic-speaking therapists", path: PATH },
          ])),
        }}
      />
      <LanguageHero
        therapistSlug={onlyTherapist}
        title="Arabic-speaking therapists in Ottawa and across Ontario"
        native={{ text: "علاج نفسي باللغة العربية في أونتاريو", lang: "ar", dir: "rtl" }}
        lead={<p>Talk about what you&apos;re going through in the language you think and feel in. Sessions are online with registered therapists, and the first {CONSULTATION_DURATION_MINUTES}-minute call is free.</p>}
        bookLabel="Book a free consultation"
        callLabel="Call 613-707-0333"
        aside={<p><a href="#arabic" lang="ar" dir="rtl" className="vs-link">معلومات بالعربية</a></p>}
      />

      <section className="vs-navy" aria-labelledby="arabic-therapists">
        <div className="vs-sec" style={{ paddingBottom: 32 }}><h2 id="arabic-therapists" className="vs-h2">Meet the therapists</h2></div>
        <TherapistStrip people={stripPeople(therapists)} />
        <div className="vs-sec vs-stack s" style={{ paddingTop: 28, paddingBottom: 48 }}>{therapists.map((therapist) => NOTES[therapist.slug] ? <p key={therapist.slug} className="vs-p s">{NOTES[therapist.slug]}</p> : null)}</div>
      </section>

      <section id="arabic" lang="ar" dir="rtl" className="vs-light" aria-labelledby="arabic-heading">
          <div className="vs-sec vs-stack m vs-own">
            <h2 id="arabic-heading">
              العلاج النفسي باللغة العربية
            </h2>
            <div className="vs-stack s">
              <p>
                قد يكون الحديث عن مشاعركم أسهل بلغتكم الأم. يمكنكم مقابلة معالِجة تتحدث العربية عبر الفيديو من منزلكم،
                في أوتاوا أو في أي مكان في أونتاريو.
              </p>
              <p>
                تقدّم {therapists.map((therapist, index) => (
                  <Fragment key={therapist.slug}>
                    {index > 0 ? " و" : ""}
                    <bdi lang="en">{therapist.name}</bdi>
                  </Fragment>
                ))}{" "}
                جلسات بالعربية
                للبالغين الذين يمرون بالقلق أو الاكتئاب أو الصدمات النفسية أو الحزن بعد الفقدان أو صعوبات في العلاقات.
              </p>
              <p>
                لا نفترض شيئًا عن دينكم أو بلدكم أو عائلتكم. أنتم من يقرر ما تودون الحديث عنه. وإذا كان الإيمان مهمًا في
                حياتكم، يمكن أن يكون جزءًا من الجلسات إن رغبتم في ذلك.
              </p>
            </div>

            <h3>كيف تبدؤون؟</h3>
            <ol>
              {ARABIC_STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>

            <h3>الرسوم والتأمين</h3>
            <p>
              رسوم الجلسة الفردية {feeTextArabic} لمدة {THERAPY_SESSION_DURATION_MINUTES} دقيقة. لا يغطي تأمين أونتاريو
              الصحي (<bdi lang="en">OHIP</bdi>) هذه الجلسات الخاصة، لكن كثيرًا من خطط التأمين الإضافية تغطي جزءًا منها أو
              كلها. اسألوا شركة التأمين عن تفاصيل خطتكم.
            </p>

            <LanguageActions
              therapistSlug={onlyTherapist}
              bookLabel="احجزوا استشارة مجانية"
              callLabel="اتصلوا بنا"
              look="navy"
            />
            <p>
              نحن لسنا خدمة طوارئ. إذا كانت لديكم أفكار انتحارية أو كنتم تمرون بأزمة، اتصلوا بالرقم{" "}
              <bdi className="whitespace-nowrap">9-8-8</bdi> أو أرسلوا إليه رسالة نصية في أي وقت. وفي حالة الخطر المباشر، اتصلوا بالرقم{" "}
              <bdi>911</bdi>.
            </p>
          </div>
        </section>

      <Say heading="Your language, your own story">
<p>
                You may use English all day at work or school and still find that some things only come out right in
                Arabic: an argument with your mother, a memory from childhood, the exact word for how tired you are.
                Working in Arabic means you don&apos;t have to translate first.
              </p>
<p>
                Arabic speakers come from many countries, faiths and families. Your therapist won&apos;t guess what
                yours is like, or decide what your culture should mean to you. You choose what to bring in. If faith is
                part of how you cope, it can be part of the conversation. If it isn&apos;t, it doesn&apos;t have to come
                up.
              </p>
      </Say>

      <Quiz />

      <Say heading="If you're worried about privacy">
<p>
                In a close community, it&apos;s normal to wonder who might find out. What you say in therapy is
                confidential. There are a few legal limits, such as when someone is in serious danger, and your
                therapist will explain them at the start.
              </p>
<p>
                Because sessions are online, nobody will see you in a waiting room. If you think you may know your
                therapist socially, tell us and we&apos;ll suggest someone else.
              </p>
      </Say>

      <Questions light items={FAQS} heading="Fees and common questions">
        <p className="vs-p">
          Individual sessions in Arabic are {feeText} for {THERAPY_SESSION_DURATION_MINUTES} minutes. Many extended
          health plans cover part or all of the fee. We can bill {directBillingProviderNames()} directly for eligible
          services, and give you an official receipt for other insurers. OHIP doesn&apos;t cover private therapy.{" "}
          <Link href="/insurance" className="vs-link">How insurance works</Link> ·{" "}
          <Link href="/faq/therapy-cost-ottawa" className="vs-link">Therapy costs in Ottawa and Ontario</Link>
        </p>
      </Questions>

      <Closing title="Start with a free 20-minute call" actions={<LanguageActions therapistSlug={onlyTherapist} bookLabel="Book a free consultation" callLabel="Call 613-707-0333" />}>
        20 minutes, by phone. You decide after.
      </Closing>
    </SiteShell>
  );
}
