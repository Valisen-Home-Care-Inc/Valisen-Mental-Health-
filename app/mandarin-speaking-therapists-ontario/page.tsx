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
import { getLiveCouplesPages } from "@/lib/couplesPages";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import {
  CONSULTATION_DURATION_MINUTES,
  THERAPY_SESSION_DURATION_MINUTES,
  getTherapistsByLanguage,
} from "@/lib/therapists";

const PATH = "/mandarin-speaking-therapists-ontario";
const COUPLES_PATH = "/mandarin-couples-therapy-ontario";
const therapists = getTherapistsByLanguage("Mandarin");
const onlyTherapist = therapists.length === 1 ? therapists[0].slug : undefined;

export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: "Mandarin-Speaking Therapist in Ottawa & Ontario | Valisen",
  description:
    "Online counselling in Mandarin for adults, couples, teens and children 6+, in Ottawa and across Ontario. Book a free call. 安大略省中文心理咨询（普通话）",
  absoluteTitle: true,
});

/** From each person's own profile in lib/therapists.ts. Add one per new clinician. */
const NOTES: Record<string, string> = {
  "dayong-quan":
    "Dayong trained in both China and Canada: a master's in psychology from East China Normal University and a master's in counselling psychology from Yorkville University. He has practised meditation for more than 20 years and brings mindfulness into his work.",
  "rachel-chen":
    "Rachel sees children from age 6, teens, adults and couples. She trained in counselling psychology at the University of Ottawa, and her own experience is part of why she cares about supporting new and settled immigrants.",
};

const seesChildren = therapists.some((therapist) => therapist.matching.populations.includes("children-6-plus"));

const fees = Array.from(new Set(therapists.map((therapist) => therapist.therapySessionPriceMaximum)));

const TOPICS = [
  {
    title: "Starting over in a new country",
    body: "Missing people back home, working below your training, or feeling like you don't quite belong in either place.",
  },
  {
    title: "Family expectations",
    body: "Caring for parents, raising children between two cultures, or living with choices your family doesn't agree with.",
  },
  {
    title: "Work and study pressure",
    body: "Long hours, exams, job searches, and the feeling that you can't afford to slow down.",
  },
  {
    title: "Anxiety, low mood and sleep",
    body: "Worry that won't switch off, losing interest in things, or lying awake at night.",
  },
  {
    title: "Alcohol, gambling or other habits",
    body: "When something you use to cope has started to cause problems of its own.",
  },
  ...(seesChildren
    ? [
        {
          title: "Children and teens",
          body: "School pressure, worry, anger or ADHD, and growing up with one language at home and another at school.",
        },
      ]
    : []),
];

const FAQS = [
  ...(seesChildren
    ? [
        {
          question: "Do you see children in Mandarin?",
          answer:
            "Yes, from age 6. Your child can speak English, Mandarin or both in sessions, and you can talk with the therapist in Mandarin. Anyone under 18 needs written consent from a parent or guardian.",
        },
      ]
    : []),
  {
    question: "Do you offer sessions in Cantonese?",
    answer:
      "Not at the moment. Sessions on this page are in Mandarin or English. Call us if you need another language and we'll tell you honestly whether we can help.",
  },
  {
    question: "Will my family, school or employer find out?",
    answer:
      "Your therapist won't tell them without your permission. There are a few legal limits to confidentiality, such as when someone is in serious danger, and your therapist explains them at the start.",
  },
  {
    question: "Does seeing a therapist mean something is seriously wrong?",
    answer:
      "No. Many people come because of stress, a decision or a difficult stretch. You don't need a diagnosis or a doctor's referral.",
  },
  {
    question: "Can I use my student or workplace insurance?",
    answer:
      `Many plans cover a Registered Psychotherapist (RP), but not all do. Ask your insurer before your first paid session. We can bill ${directBillingProviderNames()} directly for eligible services, and we give you an official receipt for other insurers.`,
  },
];

const CHINESE_STEPS = [
  "在线提交申请，或致电 613-707-0333。申请表为英文，您可以在最后一栏注明“普通话”。",
  `与咨询师进行 ${CONSULTATION_DURATION_MINUTES} 分钟的免费电话沟通。`,
  "如果感觉合适，再预约第一次正式咨询。",
];

export default function MandarinTherapyPage() {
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
            { name: "Mandarin-speaking therapists", path: PATH },
          ])),
        }}
      />
      <NavBar />
      <main>
        <LanguageHero
          therapistSlug={onlyTherapist}
          title={
            <>
              Counselling in Mandarin, in{" "}
              <em className="font-normal italic text-teal-dark">Ottawa and across Ontario</em>
            </>
          }
          native={{ text: "安大略省中文心理咨询（普通话）", lang: "zh-Hans" }}
          lead={
            <p>
              Meet online with a Mandarin-speaking therapist who is registered in Ontario. You can talk in Mandarin,
              English or a mix of both, and the first {CONSULTATION_DURATION_MINUTES}-minute call is free.
            </p>
          }
          bookLabel="Book a free consultation"
          callLabel="Call 613-707-0333"
          aside={
            <p>
              <a href="#chinese" lang="zh-Hans" className={TEXT_LINK}>阅读中文介绍</a>
            </p>
          }
        />

        <section className="bg-canvas py-16 md:py-24" aria-labelledby="mandarin-therapist">
          <div className={`container-v grid gap-10 lg:items-start ${therapists.length === 1 ? "lg:grid-cols-[1.1fr_0.9fr]" : ""}`}>
            <div>
              <h2 id="mandarin-therapist" className={SECTION_HEADING}>Who you&apos;ll talk to</h2>
              <div className="mt-7">
                <FeaturedTherapists therapists={therapists} display={(therapist) => ({ note: NOTES[therapist.slug] })} />
              </div>
            </div>
            <div className={`${therapists.length === 1 ? "space-y-5 lg:pt-[88px]" : "grid gap-x-12 gap-y-5 border-t border-black/[0.08] pt-8 lg:grid-cols-[0.6fr_1fr_1fr]"} ${BODY_TEXT}`}>
              <h3 className="text-[18px] font-semibold text-ink">New to counselling in Canada?</h3>
              <p>
                In Ontario, &ldquo;Registered Psychotherapist&rdquo; is a protected title. It means your therapist is
                registered with a professional college, the College of Registered Psychotherapists of Ontario, which sets
                standards and handles complaints. You can look up any registrant on the college&apos;s website.
              </p>
              <p>
                A session is a private {THERAPY_SESSION_DURATION_MINUTES}-minute video conversation. Your therapist
                doesn&apos;t prescribe medication or lecture you on what to do. You decide together what to work on and
                how often to meet.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 md:py-24" aria-labelledby="mandarin-topics">
          <div className="container-v grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
            <h2 id="mandarin-topics" className={SECTION_HEADING}>What people talk about</h2>
            <dl className="grid gap-x-12 sm:grid-cols-2">
              {TOPICS.map((topic) => (
                <div key={topic.title} className="border-t border-black/[0.08] py-5">
                  <dt className="font-serif text-[21px] font-medium text-ink">{topic.title}</dt>
                  <dd className="mt-2 text-[15.5px] leading-7 text-ink-secondary">{topic.body}</dd>
                </div>
              ))}
              {getLiveCouplesPages().some((page) => `/${page.slug}` === COUPLES_PATH) ? (
                <div className="border-t border-black/[0.08] py-5">
                  <dt className="font-serif text-[21px] font-medium text-ink">Your relationship</dt>
                  <dd className="mt-2 text-[15.5px] leading-7 text-ink-secondary">
                    Repeated arguments, distance, or in-laws and family decisions.{" "}
                    <Link href={COUPLES_PATH} className={TEXT_LINK}>Couples therapy in Mandarin</Link>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </section>

        <section id="chinese" lang="zh-Hans" className="scroll-mt-24 bg-[#E7EFE9] py-16 md:py-24" aria-labelledby="chinese-heading">
          <div className="container-v max-w-[900px]">
            <h2 id="chinese-heading" className="text-[30px] font-semibold leading-[1.4] text-ink md:text-[40px]">
              用普通话谈心里的事
            </h2>
            <div className="mt-5 space-y-5 text-[17px] leading-[1.95] text-ink-secondary">
              <p>
                用母语表达感受，往往更自然，也更准确。Valisen 提供普通话线上心理咨询。无论您住在渥太华还是安大略省的其他城市，都可以在家中通过视频进行。
              </p>
              {therapists.some((therapist) => therapist.slug === "dayong-quan") ? (
                <p>
                  咨询师 Dayong Quan 是安大略省注册心理治疗师（Registered Psychotherapist），提供普通话和英语咨询。他拥有华东师范大学心理学硕士学位和加拿大约克维尔大学咨询心理学硕士学位。他的咨询方向包括焦虑、抑郁、压力与职业倦怠、成瘾相关困扰、文化适应以及人生转变。
                </p>
              ) : null}
              {therapists.some((therapist) => therapist.slug === "rachel-chen") ? (
                <p>
                  咨询师 Rachel Chen 是安大略省注册心理治疗师（Registered Psychotherapist），提供普通话和英语咨询，毕业于渥太华大学，获咨询心理学教育硕士学位。她为6岁以上儿童、青少年、成人和伴侣提供咨询，方向包括焦虑、抑郁、注意缺陷多动障碍（ADHD）、自尊、完美主义、愤怒情绪、亲密关系与家庭问题，以及学业和工作压力。她也十分关注新移民和已定居移民的心理需要。
                </p>
              ) : null}
              <p>咨询内容会为您保密。法律规定的少数例外情况，咨询师会在开始时向您说明。</p>
            </div>

            {seesChildren ? (
              <>
                <h3 className="mt-10 text-[22px] font-semibold text-ink">儿童和青少年心理咨询</h3>
                <p className="mt-3 text-[17px] leading-[1.95] text-ink-secondary">
                  孩子在学校说英语，回到家说中文，有些心事不知道该怎么开口。我们为6岁以上的儿童和青少年提供普通话或英语的线上咨询，家长也可以用普通话与咨询师沟通。首次免费电话由家长参加即可，孩子不必在场。未满18岁的来访者需要父母或法定监护人的书面同意。
                </p>
                <p className="mt-3 text-[17px] leading-[1.95]">
                  <Link href="/child-therapy-ottawa" className={TEXT_LINK}>儿童心理咨询（英文页面）</Link>
                </p>
              </>
            ) : null}

            <h3 className="mt-10 text-[22px] font-semibold text-ink">如何开始</h3>
            <ol className="mt-4 list-decimal space-y-2 ps-6 text-[17px] leading-[1.95] text-ink-secondary marker:font-semibold marker:text-teal-dark">
              {CHINESE_STEPS.map((step) => (
                <li key={step} className="ps-1">{step}</li>
              ))}
            </ol>

            <h3 className="mt-10 text-[22px] font-semibold text-ink">费用与保险</h3>
            <p className="mt-3 text-[17px] leading-[1.95] text-ink-secondary">
              个人咨询每次 {THERAPY_SESSION_DURATION_MINUTES} 分钟，费用为 {fees.join(" 或 ")} 加元。安大略省健康保险（OHIP）不包括此项私人服务。许多雇主或学校提供的附加医疗保险可报销部分或全部费用，具体请向您的保险公司确认。
            </p>

            <LanguageActions therapistSlug={onlyTherapist} bookLabel="预约免费咨询" callLabel="致电 613-707-0333" className="mt-8" />
            <p className="mt-8 border-s-2 border-gold ps-4 text-[15.5px] leading-[1.9] text-ink-secondary">
              Valisen 不提供紧急服务。如果您有自杀的念头或正处于危机之中，请随时拨打 9-8-8 或向该号码发送短信。如有紧急危险，请拨打 911。
            </p>
          </div>
        </section>

        <section className="bg-canvas py-16 md:py-24" aria-labelledby="mandarin-questions">
          <div className="container-v">
            <h2 id="mandarin-questions" className={`mb-5 ${SECTION_HEADING}`}>Fees and common questions</h2>
            <p className={`mb-8 max-w-[760px] ${BODY_TEXT}`}>
              Individual sessions in Mandarin are {fees.map((fee) => `$${fee}`).join(" or ")} for{" "}
              {THERAPY_SESSION_DURATION_MINUTES} minutes. OHIP doesn&apos;t cover private therapy.{" "}
              <Link href="/insurance" className={TEXT_LINK}>How insurance works</Link>
            </p>
            <QuestionList faqs={FAQS} />
          </div>
        </section>

        <section className="bg-[#123F40] py-16 text-white md:py-20">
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
