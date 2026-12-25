import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FeaturedTherapists from "@/components/FeaturedTherapists";
import Footer from "@/components/Footer";
import {
  BODY_TEXT,
  LanguageActions,
  LanguageHero,
  QuestionList,
  SECTION_HEADING,
  TEXT_LINK,
  faqSchema,
} from "@/components/LanguagePageParts";
import NavBar from "@/components/NavBar";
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

/** Why each person might be a fit, from their own profile in lib/therapists.ts. */
const NOTES: Record<string, string> = {
  "meryem-ibrahim":
    "Arabic is Meryem's first language. She has worked with immigrants and refugees, and offers faith-integrated Islamic counselling to people who ask for it.",
  "salima-chehardine":
    "Salima has over 10 years of experience in mental health. She works in Arabic, French and English, and also supports people with PTSD and work burnout.",
};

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

export default function ArabicTherapyPage() {
  if (therapists.length === 0) notFound();

  return (
    <>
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
      <NavBar />
      <main>
        <LanguageHero
          therapistSlug={onlyTherapist}
          title={
            <>
              Arabic-speaking therapists in{" "}
              <em className="font-normal italic text-teal-dark">Ottawa and across Ontario</em>
            </>
          }
          native={{ text: "علاج نفسي باللغة العربية في أونتاريو", lang: "ar", dir: "rtl" }}
          lead={
            <p>
              Talk about what you&apos;re going through in the language you think and feel in. Sessions are online with
              registered therapists, and the first {CONSULTATION_DURATION_MINUTES}-minute call is free.
            </p>
          }
          bookLabel="Book a free consultation"
          callLabel="Call 613-707-0333"
          aside={
            <p>
              <a href="#arabic" lang="ar" dir="rtl" className={TEXT_LINK}>معلومات بالعربية</a>
            </p>
          }
        />

        <section className="bg-canvas py-16 md:py-24" aria-labelledby="arabic-therapists">
          <div className="container-v">
            <h2 id="arabic-therapists" className={SECTION_HEADING}>Meet the therapists</h2>
            <p className={`mt-4 max-w-[680px] ${BODY_TEXT}`}>
              Both the profession and the fee can matter for insurance, so check them against your plan. When you send
              your request, write &ldquo;Arabic&rdquo; in the notes.
            </p>
            <div className="mt-8">
              <FeaturedTherapists therapists={therapists} display={(therapist) => ({ note: NOTES[therapist.slug] })} />
            </div>
          </div>
        </section>

        <section className="bg-white py-16 md:py-24" aria-labelledby="arabic-why">
          <div className="container-v grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <h2 id="arabic-why" className={SECTION_HEADING}>Your language, your own story</h2>
            <div className={`space-y-5 ${BODY_TEXT}`}>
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
            </div>
          </div>
        </section>

        <section className="bg-[#E2F0EB] py-16 md:py-24" aria-labelledby="arabic-privacy">
          <div className="container-v grid gap-10 md:grid-cols-2">
            <div>
              <h2 id="arabic-privacy" className={SECTION_HEADING}>If you&apos;re worried about privacy</h2>
            </div>
            <div className={`space-y-5 ${BODY_TEXT}`}>
              <p>
                In a close community, it&apos;s normal to wonder who might find out. What you say in therapy is
                confidential. There are a few legal limits, such as when someone is in serious danger, and your
                therapist will explain them at the start.
              </p>
              <p>
                Because sessions are online, nobody will see you in a waiting room. If you think you may know your
                therapist socially, tell us and we&apos;ll suggest someone else.
              </p>
            </div>
          </div>
        </section>

        <section id="arabic" lang="ar" dir="rtl" className="scroll-mt-24 bg-canvas py-16 md:py-24" aria-labelledby="arabic-heading">
          <div className="container-v max-w-[900px]">
            <h2 id="arabic-heading" className="text-[30px] font-semibold leading-[1.4] text-ink md:text-[40px]">
              العلاج النفسي باللغة العربية
            </h2>
            <div className="mt-5 space-y-5 text-[18px] leading-[2] text-ink-secondary">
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

            <h3 className="mt-10 text-[23px] font-semibold text-ink">كيف تبدؤون؟</h3>
            <ol className="mt-4 list-decimal space-y-3 ps-6 text-[18px] leading-[2] text-ink-secondary marker:font-semibold marker:text-teal-dark">
              {ARABIC_STEPS.map((step) => (
                <li key={step} className="ps-1">{step}</li>
              ))}
            </ol>

            <h3 className="mt-10 text-[23px] font-semibold text-ink">الرسوم والتأمين</h3>
            <p className="mt-3 text-[18px] leading-[2] text-ink-secondary">
              رسوم الجلسة الفردية {feeTextArabic} لمدة {THERAPY_SESSION_DURATION_MINUTES} دقيقة. لا يغطي تأمين أونتاريو
              الصحي (<bdi lang="en">OHIP</bdi>) هذه الجلسات الخاصة، لكن كثيرًا من خطط التأمين الإضافية تغطي جزءًا منها أو
              كلها. اسألوا شركة التأمين عن تفاصيل خطتكم.
            </p>

            <LanguageActions
              therapistSlug={onlyTherapist}
              bookLabel="احجزوا استشارة مجانية"
              callLabel="اتصلوا بنا"
              className="mt-8"
            />
            <p className="mt-8 border-s-2 border-gold ps-4 text-[16px] leading-[1.9] text-ink-secondary">
              نحن لسنا خدمة طوارئ. إذا كانت لديكم أفكار انتحارية أو كنتم تمرون بأزمة، اتصلوا بالرقم{" "}
              <bdi className="whitespace-nowrap">9-8-8</bdi> أو أرسلوا إليه رسالة نصية في أي وقت. وفي حالة الخطر المباشر، اتصلوا بالرقم{" "}
              <bdi>911</bdi>.
            </p>
          </div>
        </section>

        <section className="bg-white py-16 md:py-24" aria-labelledby="arabic-questions">
          <div className="container-v">
            <h2 id="arabic-questions" className={`mb-8 ${SECTION_HEADING}`}>Fees and common questions</h2>
            <p className={`mb-8 max-w-[760px] ${BODY_TEXT}`}>
              Individual sessions in Arabic are {feeText} for {THERAPY_SESSION_DURATION_MINUTES} minutes. Many extended
              health plans cover part or all of the fee. We can bill {directBillingProviderNames()} directly for eligible
              services, and give you an official receipt for other insurers. OHIP doesn&apos;t cover private therapy.{" "}
              <Link href="/insurance" className={TEXT_LINK}>How insurance works</Link>
            </p>
            <QuestionList faqs={FAQS} />
          </div>
        </section>

        <section className="bg-[#0C3B3D] py-16 text-white md:py-20">
          <div className="container-v flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="max-w-[560px] font-serif text-[32px] font-medium leading-tight md:text-[42px]">
              Start with a free 20-minute call
            </h2>
            <LanguageActions dark therapistSlug={onlyTherapist} bookLabel="Book a free consultation" callLabel="Call 613-707-0333" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
