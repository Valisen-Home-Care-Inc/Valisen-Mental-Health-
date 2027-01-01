import { COUPLES_PRICE_TEXT, getAcceptingTherapists, seesCouples, type Therapist } from "@/lib/therapists";

export type CouplesPageSlug =
  | "online-couples-therapy-ontario"
  | "affair-recovery-counselling-ontario"
  | "new-parents-couples-therapy-ontario"
  | "mandarin-couples-therapy-ontario";

type Link = { href: string; label: string };

export type CouplesPageData = {
  slug: CouplesPageSlug;
  /** Link label and breadcrumb name. */
  name: string;
  linkText: string;
  title: string;
  metaDescription: string;
  h1: string;
  native?: { text: string; lang: string };
  lead: string;
  topic: string;
  /** Only therapists who offer this language are shown. The page is live only while one does. */
  language?: string;
  recognise: { heading: string; intro: string; items: string[] };
  /** The main reading on the page. Never promise an outcome here. */
  sections: Array<{ heading: string; paragraphs: string[]; points?: Array<{ title: string; body: string }> }>;
  /** What a study found, with its limits, and a link to it. */
  research?: { heading: string; paragraphs: string[]; source: Link };
  faqs: Array<{ question: string; answer: string }>;
  reading: Link[];
  bookingHeading: string;
  bookingIntro: string;
  /** Shown under the contact fields. */
  bookingPrivacy?: string;
};

export const COUPLES_FAQS = [
  {
    question: "How much does couples therapy cost?",
    answer: `Couples sessions are ${COUPLES_PRICE_TEXT}. That's the total for both of you, not per person. The first 20-minute phone consultation is free.`,
  },
  {
    question: "Is couples therapy covered by OHIP or insurance?",
    answer:
      "OHIP doesn't cover private couples therapy. Some workplace and student plans cover couples sessions and some don't, even when they cover individual therapy. Before your first paid session, ask your insurer whether couples sessions are covered and whose plan the claim should go through.",
  },
];

export const COUPLES_PAGES: CouplesPageData[] = [
  {
    slug: "online-couples-therapy-ontario",
    name: "Online Couples Therapy in Ontario",
    linkText: "Online couples therapy",
    title: "Online Couples Therapy in Ontario | Fees & Free Call | Valisen",
    metaDescription:
      "Couples therapy by video, anywhere in Ontario. $225 for 50 minutes, total for both of you. See who you'd meet and book a free 20-minute call.",
    h1: "Online couples therapy, anywhere in Ontario",
    lead: "Sit down together on your own couch and talk with a therapist by video. You don't need a referral, and you don't both need to be sure about it yet.",
    topic: "Couples therapy",
    recognise: {
      heading: "Does any of this sound like you two?",
      intro: "You don't need to be in a crisis to come. Being tired of the same thing happening again is reason enough.",
      items: [
        "You could write out your next argument word for word",
        "One of you gets louder and the other goes quiet",
        "You talk about groceries, bills and pickups, and not much else",
        "You've stopped bringing things up because it isn't worth the fight",
        "Trust has been shaken, and it hasn't settled",
        "One of you isn't sure about staying",
      ],
    },
    sections: [
      {
        heading: "What you do in a couples session",
        paragraphs: [
          "Your therapist isn't there to decide who's right. They help you slow a conversation down enough to see what happens between you, usually while it's happening.",
        ],
        points: [
          {
            title: "Find the pattern",
            body: "One person pushes to talk, the other pulls away, and both feel alone. Naming that cycle gives you something to work on together instead of blaming each other.",
          },
          {
            title: "Say the harder thing",
            body: "Under \"you never help\" there's often something like \"I feel like I'm doing this by myself.\" Sessions give you room to say that part, and to hear it.",
          },
          {
            title: "Try it differently at home",
            body: "You and your therapist agree on small things to practise between sessions, then talk honestly about how they went.",
          },
        ],
      },
      {
        heading: "How it works by video",
        paragraphs: [
          "You need a phone, tablet or computer with a camera, a steady connection and a room where you can both talk freely. One screen you can both sit in front of is enough. Headphones or a fan outside the door help if there are kids or roommates around.",
          "Couples can choose 50 or 75 minutes. A longer session gives you more time to get through a hard conversation without stopping halfway.",
          "If you'd be joining from two different places, tell us when you book so your therapist can confirm it works. Your therapist needs to know where each of you is during the session.",
        ],
      },
      {
        heading: "If one of you isn't sure",
        paragraphs: [
          "That's common. One person is often ready long before the other. Only one of you needs to book the free call, and you can use it to ask the questions your partner would want answered.",
          "You don't have to agree on the goal either. You might want to stay together while your partner wants to work out whether to. Say so at the start, so your therapist can help you talk about that first.",
        ],
      },
    ],
    research: {
      heading: "Is online as good as sitting in an office?",
      paragraphs: [
        "In one trial, 30 couples were randomly assigned to do the same six-session program either face to face or by video. Relationship satisfaction improved in both groups, and the results didn't differ between them. Couples also rated their connection with the therapist about the same.",
        "It was a small study of one program, so it can't tell you how therapy will go for you. It does suggest that a screen doesn't have to get in the way.",
      ],
      source: { href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8855148/", label: "Kysely et al., Frontiers in Psychology, 2022" },
    },
    faqs: [
      {
        question: "Do we need to be married?",
        answer:
          "No. We see couples who are dating, living together, engaged, married or separated. Couples of any gender or orientation are welcome.",
      },
      {
        question: "Will the therapist take sides?",
        answer:
          "No. Your therapist is there for both of you. They may challenge each of you at different times. If you ever feel ganged up on, say so in the session.",
      },
      {
        question: "How many sessions will we need?",
        answer:
          "It depends on what brings you in and how long it's been going on. Ask your therapist early on what they'd suggest, and check in together after a few sessions about whether it's helping.",
      },
      {
        question: "What if my partner won't come?",
        answer:
          "You can start on your own. Individual sessions can focus on how you respond, what you need and what you want to do next. You can pick \"Individual Therapy\" on the consultation form.",
      },
    ],
    reading: [
      { href: "/faq/same-fight-over-and-over", label: "Why do we keep having the same fight?" },
      { href: "/faq/partner-wont-go-to-couples-therapy", label: "What if my partner won't go to couples therapy?" },
      { href: "/faq/couples-therapy-cost-ontario", label: "What couples therapy costs in Ontario" },
    ],
    bookingHeading: "Book your free couples consultation",
    bookingIntro: "Send your details, then pick a time for your call. Only one of you needs to do this.",
  },
  {
    slug: "affair-recovery-counselling-ontario",
    name: "Affair Recovery Counselling in Ontario",
    linkText: "Counselling after an affair",
    title: "Affair Recovery & Infidelity Counselling in Ontario | Valisen",
    metaDescription:
      "Found out about an affair, or had one? Talk with a therapist online, together or alone, anywhere in Ontario. You don't have to decide today. Free first call.",
    h1: "Counselling after an affair",
    lead: "You don't have to decide today whether to stay or go. Talk with a therapist by video from anywhere in Ontario, together or on your own.",
    topic: "Couples therapy after infidelity",
    recognise: {
      heading: "Where you might be right now",
      intro: "An affair can be physical, emotional or entirely online. If it broke an agreement between you, it counts.",
      items: [
        "You found the messages and can't stop replaying them",
        "You can't eat, sleep or get through a workday",
        "You ended it, and don't know how to help your partner now",
        "Everyone says leave, and you're not sure you want to",
        "You ask the same questions every night and still don't feel better",
        "It happened a long time ago, and it still comes up in every fight",
      ],
    },
    sections: [
      {
        heading: "What you can work on together",
        paragraphs: [
          "Couples often want to jump straight to forgiving or straight to leaving. There's usually work to do before either one.",
        ],
        points: [
          {
            title: "Getting through the first weeks",
            body: "Agreeing on what happens now: contact with the other person, where everyone sleeps, what the kids are told, and how to stop a 2 a.m. conversation from getting worse.",
          },
          {
            title: "Understanding what happened",
            body: "Making room for hard questions and honest answers. Looking at what led up to the affair explains it. It doesn't excuse it, and it doesn't make it the hurt partner's fault.",
          },
          {
            title: "Deciding what comes next",
            body: "Some couples rebuild. Some separate. Therapy can help you make that decision with a clearer head, and your therapist won't make it for you.",
          },
        ],
      },
      {
        heading: "If you were the one who was hurt",
        paragraphs: [
          "Shock, anger, numbness and wanting to know every detail can all show up in the same hour. You aren't overreacting, and \"just get over it\" isn't a plan.",
          "You can come on your own first. Some people want a place to think before they sit in a session with their partner.",
        ],
      },
      {
        heading: "If you were the one who had the affair",
        paragraphs: [
          "You might feel guilt, relief, grief or all three, and you may be desperate to move on. Your partner is probably not there yet. Sessions can help you answer questions honestly and stay in the room when it's uncomfortable.",
          "If there's something your partner doesn't know, ask your therapist how they handle private information before you share it. Therapists differ on this in couples work, and it's better to know at the start.",
        ],
      },
    ],
    research: {
      heading: "Do couples get better after an affair?",
      paragraphs: [
        "Some do. In a trial of couples therapy with 134 couples, 19 were dealing with an affair. They started out more distressed than the others. When the affair had been revealed before or during therapy, those couples showed greater gains in satisfaction than couples with no affair.",
        "Nineteen couples is a very small group, so read it as a reason for some hope. It isn't a prediction about your relationship.",
      ],
      source: { href: "https://pubmed.ncbi.nlm.nih.gov/15709841/", label: "Atkins et al., Journal of Consulting and Clinical Psychology, 2005" },
    },
    faqs: [
      {
        question: "How soon after finding out should we start?",
        answer:
          "There's no required wait. Some people reach out within days because they need help getting through the week. Others wait until things are calmer. If you aren't ready to be in a session together, one of you can start alone.",
      },
      {
        question: "Do we have to want to stay together?",
        answer:
          "No. You can come to work out whether to stay, to rebuild, or to separate with less damage. Tell your therapist if the two of you want different things.",
      },
      {
        question: "Does an emotional affair count?",
        answer:
          "If it broke the trust or the agreements between you, it's worth talking about. You don't have to settle on a label before you call.",
      },
      {
        question: "Will what we say stay private?",
        answer:
          "Yes, with a few legal limits, such as when someone is in serious danger. Your therapist explains those limits at the start, and how they handle things one partner tells them alone.",
      },
    ],
    reading: [
      { href: "/faq/after-discovering-an-affair", label: "What to do in the first weeks after discovering an affair" },
      { href: "/faq/partner-wont-go-to-couples-therapy", label: "What if my partner won't go to couples therapy?" },
      { href: "/trauma-therapy-ottawa", label: "Individual trauma therapy" },
    ],
    bookingHeading: "Talk to someone when you're ready",
    bookingIntro: "Send your details, then choose a time from the openings shown. Come together or on your own.",
    bookingPrivacy:
      "Use an email and phone number that only you check. You don't need to mention the affair on this form.",
  },
  {
    slug: "new-parents-couples-therapy-ontario",
    name: "Couples Therapy for New Parents in Ontario",
    linkText: "Couples therapy for new parents",
    title: "Couples Therapy for New Parents, Online in Ontario | Valisen",
    metaDescription:
      "A great team for the baby, and distant with each other? Couples therapy by video across Ontario, so you don't need a sitter. Free 20-minute call.",
    h1: "Couples therapy for new parents",
    lead: "You love your baby, and you miss each other. Meet with a therapist by video from home, anywhere in Ontario. No sitter, no drive.",
    topic: "Couples therapy for new parents",
    recognise: {
      heading: "What it can look like after a baby",
      intro: "You can be good parents and still be having a hard time as a couple.",
      items: [
        "You keep score of who slept more",
        "One of you carries the whole list in your head",
        "Every conversation is about feeding, naps or money",
        "You disagree about sleep training, screens or whose family helps",
        "Touch feels like one more demand, or like it's disappeared",
        "One of you went back to work, and you both feel you got the harder deal",
      ],
    },
    sections: [
      {
        heading: "What you can work on",
        paragraphs: ["You won't get more hours in the day from therapy. You can get better at talking about the hours you have."],
        points: [
          {
            title: "Sharing the load",
            body: "Getting past \"just tell me what to do\" by looking at who notices, plans and remembers, as well as who does the task.",
          },
          {
            title: "Fighting less at 3 a.m.",
            body: "Deciding ahead of time which conversations wait until morning, and how to come back to them so they don't get dropped.",
          },
          {
            title: "Finding each other again",
            body: "Small ways to feel like partners as well as co-parents, and an honest talk about intimacy at a pace that suits you both.",
          },
        ],
      },
      {
        heading: "Fitting sessions around a baby",
        paragraphs: [
          "Book for a nap, after bedtime or on a weekend, depending on your therapist's openings. It's fine if you need to feed or settle the baby partway through.",
          "Private time helps, though. If you can, line up one session with someone else on baby duty, even if they're just in the next room.",
        ],
      },
      {
        heading: "When it might be more than stress",
        paragraphs: [
          "Depression and anxiety are common around pregnancy and birth, and partners can have them too. If either of you feels low, panicky, numb or unlike yourself for more than two weeks, tell your doctor, midwife or public health nurse. Individual therapy can help alongside couples sessions.",
          "If either of you has thoughts of suicide or of harming the baby, get help now. Call or text 9-8-8 any time, or call 911 if someone is in immediate danger.",
        ],
      },
    ],
    research: {
      heading: "Is it normal for a relationship to change after a baby?",
      paragraphs: [
        "Yes. One study followed 218 couples over their first eight years of marriage. On average, relationships dipped suddenly after a first baby, by a small to medium amount, and mothers and fathers changed about equally. Couples without children declined too, but more gradually.",
        "That's an average of married couples in the United States. Yours may look different.",
      ],
      source: { href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2702669/", label: "Doss et al., Journal of Personality and Social Psychology, 2009" },
    },
    faqs: [
      {
        question: "Can the baby be in the room?",
        answer:
          "Yes. It's fine to have a baby asleep or feeding nearby. For older children who understand what you're saying, it's better if someone else is with them.",
      },
      {
        question: "Can we come before the baby arrives?",
        answer:
          "Yes. Pregnancy can be a good time to talk about nights, leave, money, family help and what you each expect from the other.",
      },
      {
        question: "Our kids are older. Is it too late?",
        answer:
          "No. Some couples notice the distance years later, once life slows down enough to feel it. The same sessions and fees apply.",
      },
      {
        question: "Do you do parenting advice?",
        answer:
          "Couples sessions focus on the two of you, including how you handle parenting disagreements. If you're worried about your child, we also offer therapy for children from age 6.",
      },
    ],
    reading: [
      { href: "/faq/same-fight-over-and-over", label: "Why do we keep having the same fight?" },
      { href: "/life-transitions-therapy-ottawa", label: "Individual therapy for life changes" },
      { href: "/child-therapy-ottawa", label: "Therapy for children from age 6" },
    ],
    bookingHeading: "Book a free call, between naps",
    bookingIntro: "It takes about two minutes. Only one of you needs to do it.",
  },
  {
    slug: "mandarin-couples-therapy-ontario",
    name: "Mandarin Couples Therapy in Ontario",
    linkText: "Couples therapy in Mandarin",
    title: "Mandarin Couples Therapy in Ontario | 普通话婚姻咨询 | Valisen",
    metaDescription:
      "Couples therapy in Mandarin or English, by video across Ontario. 安大略省普通话婚姻与伴侣咨询，线上进行，首次20分钟电话免费。",
    h1: "Couples therapy in Mandarin, across Ontario",
    native: { text: "安大略省普通话婚姻与伴侣咨询", lang: "zh-Hans" },
    lead: "Some things are hard to say in a second language. Talk together by video in Mandarin, English or both, with a therapist registered in Ontario.",
    topic: "Couples therapy in Mandarin",
    language: "Mandarin",
    recognise: {
      heading: "What you might want to talk about",
      intro: "You can talk in whichever language fits the moment, and switch halfway through a sentence.",
      items: [
        "One of you settled into Canada faster than the other",
        "Parents or in-laws have a say in decisions you'd rather make together",
        "You disagree about school, discipline or which language to speak at home",
        "Work, money or a long-distance stretch has pulled you apart",
        "You argue in one language and shut down in the other",
        "You haven't told anyone in the family that things are hard",
      ],
    },
    sections: [
      {
        heading: "What sessions can help you talk about",
        paragraphs: ["Your therapist helps you hear each other. They won't tell you which culture's way is right."],
        points: [
          {
            title: "Family expectations",
            body: "How to respect your parents and still make decisions as a couple, including money, childcare and who lives with you.",
          },
          {
            title: "Life after a move",
            body: "Careers that restarted, friends left behind, and roles at home that changed without anyone choosing it.",
          },
          {
            title: "The arguments that repeat",
            body: "What each of you is really asking for when the same fight starts again, and how to say it so the other person can hear it.",
          },
        ],
      },
      {
        heading: "Is it private?",
        paragraphs: [
          "Yes. Your therapist won't tell your family, employer or community. There are a few legal limits, such as when someone is in serious danger, and they're explained at the start.",
        ],
      },
      {
        heading: "When you have different first languages",
        paragraphs: [
          "If one of you is more comfortable in Mandarin and the other in English, tell us when you book. Your therapist can plan how to use both languages so nobody ends up interpreting for the other.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you offer couples therapy in Cantonese?",
        answer: "Not at the moment. Couples sessions on this page are in Mandarin or English.",
      },
      {
        question: "Can we fill in the form in Chinese?",
        answer:
          "Yes, you can write in Chinese in the notes. The form itself is in English. You can also call 613-707-0333 and we'll help in English.",
      },
      {
        question: "Can only one of us come?",
        answer: "Yes. You can start alone in Mandarin or English and invite your partner later.",
      },
    ],
    reading: [
      { href: "/mandarin-speaking-therapists-ontario", label: "All Mandarin-speaking therapists" },
      { href: "/faq/same-fight-over-and-over", label: "Why do we keep having the same fight?" },
      { href: "/faq/couples-therapy-cost-ontario", label: "What couples therapy costs in Ontario" },
    ],
    bookingHeading: "Book your free call · 预约免费电话",
    bookingIntro: "Send your details and our team will arrange your call. 表格为英文，您可以在备注中用中文填写。",
  },
];

/** Accepting therapists who see couples and list couples work in their profile. */
export function therapistsForCouplesPage(page: Pick<CouplesPageData, "language">): Therapist[] {
  return getAcceptingTherapists().filter(
    (therapist) =>
      seesCouples(therapist) &&
      therapist.matching.concernTags.includes("couples-therapy") &&
      (!page.language || therapist.languages.includes(page.language)),
  );
}

/** A page drops out of the site when nobody can offer it. */
export function getLiveCouplesPages(): CouplesPageData[] {
  return COUPLES_PAGES.filter((page) => therapistsForCouplesPage(page).length > 0);
}

export function getCouplesPage(slug: CouplesPageSlug): CouplesPageData {
  return COUPLES_PAGES.find((page) => page.slug === slug)!;
}
