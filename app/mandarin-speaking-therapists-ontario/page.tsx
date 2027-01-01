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
import { getLiveCouplesPages } from "@/lib/couplesPages";
import { MATCHING_FORM_URL, getConsultationRequestUrl } from "@/lib/intake";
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

/** From each person's own profile in lib/therapists.ts. Add one per new clinician. */
const NOTES: Record<string, string> = {
  "rachel-chen": "Rachel sees children from age 6, teens, adults and couples. She trained in counselling psychology at the University of Ottawa, and her own experience is part of why she cares about supporting new and settled immigrants.",
  "dayong-quan": "Dayong trained in both China and Canada: a master's in psychology from East China Normal University and a master's in counselling psychology from Yorkville University. He has practised meditation for more than 20 years and brings mindfulness into his work.",
};

export default function MandarinTherapyPage() {
  if (therapists.length === 0) notFound();
  const couplesLive = getLiveCouplesPages().some((page) => `/${page.slug}` === COUPLES_PATH);

  return (
    <SiteShell sticky={<StickyBook label="Book a free call" href={onlyTherapist ? getConsultationRequestUrl(onlyTherapist, "website") : MATCHING_FORM_URL} />}>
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
      <LanguageHero
        therapistSlug={onlyTherapist}
        title="Counselling in Mandarin, in Ottawa and across Ontario"
        native={{ text: "安大略省中文心理咨询（普通话）", lang: "zh-Hans" }}
        lead={<p>Meet online with a Mandarin-speaking therapist who is registered in Ontario. You can talk in Mandarin, English or a mix of both, and the first {CONSULTATION_DURATION_MINUTES}-minute call is free.</p>}
        bookLabel="Book a free consultation"
        callLabel="Call 613-707-0333"
        aside={<p><a href="#chinese" lang="zh-Hans" className="vs-link">阅读中文介绍</a></p>}
      />

      <section className="vs-navy" aria-labelledby="mandarin-therapist">
        <div className="vs-sec" style={{ paddingBottom: 32 }}><h2 id="mandarin-therapist" className="vs-h2">Who you&apos;ll talk to</h2></div>
        <TherapistStrip people={stripPeople(therapists)} />
        <div className="vs-sec vs-stack s" style={{ paddingTop: 28, paddingBottom: 48 }}>{therapists.map((therapist) => NOTES[therapist.slug] ? <p key={therapist.slug} className="vs-p s">{NOTES[therapist.slug]}</p> : null)}</div>
      </section>

      <section id="chinese" lang="zh-Hans" className="vs-light" aria-labelledby="chinese-heading">
        <div className="vs-sec vs-stack m vs-own">
          <h2 id="chinese-heading">
            用普通话谈心里的事
          </h2>
          <div className="vs-stack s">
            <p>
              用母语表达感受，往往更自然，也更准确。Valisen 提供普通话线上心理咨询。无论您住在渥太华还是安大略省的其他城市，都可以在家中通过视频进行。
            </p>
            {therapists.some((therapist) => therapist.slug === "rachel-chen") ? (
              <p>
                咨询师 Rachel Chen 是安大略省注册心理治疗师（Registered Psychotherapist），提供普通话和英语咨询，毕业于渥太华大学，获咨询心理学教育硕士学位。她为6岁以上儿童、青少年、成人和伴侣提供咨询，方向包括焦虑、抑郁、注意缺陷多动障碍（ADHD）、自尊、完美主义、愤怒情绪、亲密关系与家庭问题，以及学业和工作压力。她也十分关注新移民和已定居移民的心理需要。
              </p>
            ) : null}
            {therapists.some((therapist) => therapist.slug === "dayong-quan") ? (
              <p>
                咨询师 Dayong Quan 是安大略省注册心理治疗师（Registered Psychotherapist），提供普通话和英语咨询。他拥有华东师范大学心理学硕士学位和加拿大约克维尔大学咨询心理学硕士学位。他的咨询方向包括焦虑、抑郁、压力与职业倦怠、成瘾相关困扰、文化适应以及人生转变。
              </p>
            ) : null}
            <p>咨询内容会为您保密。法律规定的少数例外情况，咨询师会在开始时向您说明。</p>
          </div>

          {seesChildren ? (
            <>
              <h3>儿童和青少年心理咨询</h3>
              <p>
                孩子在学校说英语，回到家说中文，有些心事不知道该怎么开口。我们为6岁以上的儿童和青少年提供普通话或英语的线上咨询，家长也可以用普通话与咨询师沟通。首次免费电话由家长参加即可，孩子不必在场。未满18岁的来访者需要父母或法定监护人的书面同意。
              </p>
              <p>
                <Link href="/child-therapy-ottawa" className="vs-link">儿童心理咨询（英文页面）</Link>
              </p>
            </>
          ) : null}

          <h3>如何开始</h3>
          <ol>
            {CHINESE_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <h3>费用与保险</h3>
          <p>
            个人咨询每次 {THERAPY_SESSION_DURATION_MINUTES} 分钟，费用为 {fees.join(" 或 ")} 加元。安大略省健康保险（OHIP）不包括此项私人服务。许多雇主或学校提供的附加医疗保险可报销部分或全部费用，具体请向您的保险公司确认。
          </p>

          <LanguageActions therapistSlug={onlyTherapist} bookLabel="预约免费咨询" callLabel="致电 613-707-0333" look="navy" />
          <p>
            Valisen 不提供紧急服务。如果您有自杀的念头或正处于危机之中，请随时拨打 9-8-8 或向该号码发送短信。如有紧急危险，请拨打 911。
          </p>
        </div>
      </section>

      <section aria-labelledby="mandarin-topics">
        <div className="vs-sec vs-stack">
          <h2 id="mandarin-topics" className="vs-h2">What people talk about</h2>
          <div className="vs-rows">
            {TOPICS.map((topic) => <div key={topic.title} className="vs-row"><h3>{topic.title}</h3><p>{topic.body}</p></div>)}
            {couplesLive ? (
              <div className="vs-row">
                <h3>Your relationship</h3>
                <p>Repeated arguments, distance, or in-laws and family decisions. <Link href={COUPLES_PATH} className="vs-link">Couples therapy in Mandarin</Link></p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <Quiz />

      <Say heading="New to counselling in Canada?">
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
      </Say>

      <Questions light items={FAQS} heading="Fees and common questions">
        <p className="vs-p">
          Individual sessions in Mandarin are {fees.map((fee) => `$${fee}`).join(" or ")} for {THERAPY_SESSION_DURATION_MINUTES} minutes. OHIP doesn&apos;t cover private therapy.{" "}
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
