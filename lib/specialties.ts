import {
  COUPLES_PRICE_TEXT,
  getAcceptingTherapists,
  getTherapistsByConcern,
  getTherapistsByPopulation,
  type ConcernTag,
  type Population,
  type Therapist,
} from "@/lib/therapists";

export type SpecialtySlug =
  | "anxiety-therapy-ottawa"
  | "depression-therapy-ottawa"
  | "trauma-therapy-ottawa"
  | "grief-counselling-ottawa"
  | "stress-therapy-ottawa"
  | "self-esteem-therapy-ottawa"
  | "relationship-counselling-ottawa"
  | "life-transitions-therapy-ottawa"
  | "child-therapy-ottawa"
  | "teen-therapy-ottawa"
  | "adhd-therapy-ottawa"
  | "ocd-therapy-ontario"
  | "panic-attack-therapy-ontario"
  | "social-anxiety-therapy-ontario"
  | "perfectionism-therapy-ontario"
  | "addiction-counselling-ontario"
  | "immigrant-therapy-ontario"
  | "muslim-therapy-ontario"
  | "anger-therapy-ontario";

export type SpecialtyPageData = {
  slug: SpecialtySlug;
  /** Link label and breadcrumb name. */
  name: string;
  title: string;
  metaDescription: string;
  headline: string;
  subtext: string;
  topic: string;
  /**
   * Therapists are matched to the page by these verified tags in
   * lib/therapists.ts, so the list always follows the current roster.
   */
  concernTags: readonly ConcernTag[];
  /**
   * Set when the clinic has named who works with this, and no tag covers it.
   * The page lists only these people, and goes offline if none is taking clients.
   */
  therapistSlugs?: readonly string[];
  /**
   * Set on pages for an age group. The page then lists therapists who see that
   * group and goes offline (404, no links) if nobody does.
   */
  population?: Population;
  /** Wording for headings that would read oddly with `topic` filled in. */
  headings?: { whatItIs: string; therapists: string };
  /** Replaces the standard "what to expect" steps. */
  steps?: Array<{ title: string; body: string }>;
  whatItIs: [string, string];
  /** Everyday reasons people reach out. Not diagnostic criteria. */
  reasons?: { heading: string; items: string[] };
  /** What sessions can work on. Never promise an outcome here. */
  focus?: { heading: string; items: Array<{ title: string; body: string }> };
  /** Articles for this topic, led by how someone might say it. */
  guides?: { heading: string; items: Array<{ quote: string; label: string; href: string }> };
  /** Longer reading for pages that anchor a set of articles. */
  details?: Array<{
    heading: string;
    paragraphs: string[];
    link?: { href: string; label: string };
    source?: { href: string; label: string };
  }>;
  /** Ends the page with the booking form instead of a link to it. */
  booking?: { audience: "adhd"; heading: string; intro: string };
  /** Held out of search indexing and shared nav during the release freeze. */
  searchRelease?: "deferred";
  therapistIntro: string;
  faqs?: Array<{ question: string; answer: string }>;
  reading?: Array<{ href: string; label: string }>;
};

export const SPECIALTIES: SpecialtyPageData[] = [
  {
    slug: "anxiety-therapy-ottawa",
    name: "Anxiety Therapy in Ottawa",
    title: "Anxiety Therapy in Ottawa & Online in Ontario | Valisen",
    metaDescription:
      "Online anxiety therapy in Ottawa and across Ontario for worry, panic and overthinking. See which therapists can help, their fees, and book a free consultation.",
    headline: "Anxiety therapy in Ottawa",
    subtext:
      "Constant worry, racing thoughts and panic are hard to manage alone. Meet online with an anxiety therapist in Ottawa or anywhere in Ontario, starting with a free 20-minute consultation.",
    topic: "anxiety",
    concernTags: ["anxiety"],
    whatItIs: [
      "Anxiety shows up differently for everyone. For some it's a constant low-level hum of worry. For others it's panic that comes out of nowhere. It can affect sleep, work, relationships, and the everyday choices that used to feel easy.",
      "Therapy for anxiety isn't about forcing the feelings to disappear. It's about building tools to work with them, understanding where they come from, and gradually getting back the parts of your life anxiety has been taking up space in.",
    ],
    reasons: {
      heading: "When people reach out",
      items: [
        "Your mind keeps running through worst-case scenarios, even when things are fine",
        "You've had a panic attack, or you're afraid of having another",
        "You're putting off calls, plans or decisions because they make you anxious",
        "You can't fall asleep because your thoughts won't slow down",
        "Your body is tense, your stomach is upset, or your heart races for no clear reason",
        "You look like you're coping, and it's taking everything you have",
      ],
    },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        {
          title: "Spotting the pattern",
          body: "Working out what sets your anxiety off, what you tend to do next, and which of those habits quietly keep it going.",
        },
        {
          title: "Handling the moment",
          body: "Practical ways to steady yourself when worry spikes or panic starts, that you can use at work, at home or in public.",
        },
        {
          title: "Getting back to what you've been avoiding",
          body: "Taking on the situations you've been steering around, in small steps and at a pace you agree on with your therapist.",
        },
      ],
    },
    therapistIntro:
      "These therapists list anxiety among the concerns they work with and are accepting new clients.",
    details: [
      {
        heading: "Working with an anxiety therapist in Ottawa",
        paragraphs: [
          "Anxiety can look like racing thoughts at night, sudden panic attacks with a pounding heart, or social anxiety that makes meetings and everyday conversations exhausting. Working with an anxiety therapist in Ottawa gives you a structured space to understand the cycle and practise steadier responses between sessions.",
          "Because every session is online, you can meet from anywhere in Ottawa or across Ontario with no referral.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do I need an anxiety diagnosis to start therapy?",
        answer:
          "No. If worry or panic is getting in the way of your life, that's reason enough. Our therapists don't provide formal diagnoses, so if you need one, speak with your doctor or a psychologist.",
      },
      {
        question: "What kind of therapy is used for anxiety?",
        answer:
          "Cognitive Behavioural Therapy (CBT) is one of the best-studied approaches for anxiety. Our therapists also draw on DBT skills, mindfulness and solution-focused therapy. You can ask about their approach during the free consultation.",
      },
    ],
    reading: [
      { href: "/faq/do-i-have-anxiety", label: "Do I have anxiety? Signs of an anxiety disorder" },
      { href: "/faq/stress-vs-anxiety", label: "Stress or anxiety: what's the difference?" },
      { href: "/faq/could-it-be-adhd", label: "Can't focus: is it anxiety or ADHD?" },
    ],
  },
  {
    slug: "depression-therapy-ottawa",
    name: "Depression Therapy in Ottawa",
    title: "Depression Therapy in Ottawa & Online in Ontario | Valisen",
    metaDescription:
      "Online therapy for depression in Ottawa and across Ontario. See which therapists work with low mood and lost motivation, their fees, and how to start.",
    headline: "Depression therapy in Ottawa and across Ontario",
    subtext:
      "When even small things feel impossible, getting help should be simple. Meet online with a therapist who works with depression, from anywhere in Ontario, starting with a free 20-minute call.",
    topic: "depression",
    concernTags: ["depression"],
    whatItIs: [
      "Depression isn't just sadness. It's the heaviness that sits on everything: the loss of interest in things you used to love, the difficulty getting out of bed, the sense that nothing quite reaches you anymore. It's exhausting, and it doesn't always have an obvious cause.",
      "Therapy for depression gives you a space to explore what you're going through without pressure. Your therapist works alongside you to understand what's driving it and to find approaches that help, gradually and in a way that fits your life.",
    ],
    reasons: {
      heading: "When people reach out",
      items: [
        "You feel low, flat or numb most days",
        "Things you used to enjoy don't interest you",
        "Getting up, showering or answering messages takes real effort",
        "You're sleeping or eating much more or much less than usual",
        "You're hard on yourself, or feel like a burden to other people",
        "You've pulled away from friends and family",
      ],
    },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        {
          title: "Small steps that are doable now",
          body: "Finding one or two things you can manage this week, and building a routine back up from there.",
        },
        {
          title: "The way you talk to yourself",
          body: "Noticing harsh or hopeless thoughts, checking them against what's actually happening, and finding a fairer way to see things.",
        },
        {
          title: "What's underneath",
          body: "Making sense of losses, stress, relationships or older experiences that may be feeding how you feel.",
        },
      ],
    },
    therapistIntro:
      "These therapists list depression among the concerns they work with and are accepting new clients.",
    faqs: [
      {
        question: "Should I see a doctor or a therapist for depression?",
        answer:
          "Many people see both. A doctor can rule out medical causes, make a diagnosis and discuss medication. A therapist meets with you regularly to work on what you're going through. Our therapists don't prescribe medication.",
      },
      {
        question: "What if I'm having thoughts of suicide?",
        answer:
          "Please reach out now rather than waiting for an appointment. Call or text 9-8-8, Canada's suicide crisis helpline, any time, or call 911 if you're in immediate danger. Valisen isn't a crisis service.",
      },
    ],
    reading: [
      { href: "/anxiety-therapy-ottawa", label: "Anxiety therapy in Ottawa" },
      { href: "/faq/am-i-depressed", label: "Am I depressed? Signs to look for" },
      { href: "/faq/am-i-burnt-out", label: "Burnout or depression?" },
    ],
  },
  {
    slug: "trauma-therapy-ottawa",
    name: "Trauma Therapy in Ottawa",
    title: "Trauma Therapy in Ottawa & Online in Ontario | Valisen",
    metaDescription:
      "Online trauma therapy in Ottawa and across Ontario, at a pace you control. See which therapists work with trauma and PTSD, their approaches and their fees.",
    headline: "Trauma therapy in Ottawa and across Ontario",
    subtext:
      "Trauma changes how the world feels. Our therapists work at your pace, online, anywhere in Ontario. A free 20-minute consultation lets you see how it feels to talk with one before you commit.",
    topic: "trauma",
    concernTags: ["trauma"],
    whatItIs: [
      "Trauma can come from a single event or from ongoing difficult experiences. It can show up as flashbacks or numbness, hypervigilance or avoidance, or as a sense that your body still remembers something your mind has tried to set aside.",
      "Trauma therapy is careful and unhurried. The right therapist won't push you to revisit anything before you're ready. They work with you to build safety first, and to process what happened in a way that feels manageable.",
    ],
    reasons: {
      heading: "When people reach out",
      items: [
        "Memories, images or nightmares keep coming back",
        "You're always on alert, or startle easily",
        "You avoid places, people or conversations that remind you of what happened",
        "You feel numb, or cut off from people you care about",
        "Your reactions feel bigger than the situation in front of you",
        "Something from years ago still shapes how you live now",
      ],
    },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        {
          title: "Feeling steadier first",
          body: "Ways to calm your body and feel more in control, before you go anywhere near the hard memories.",
        },
        {
          title: "Understanding your reactions",
          body: "Seeing how your responses made sense at the time, and noticing when an old alarm is going off in the present.",
        },
        {
          title: "Processing what happened",
          body: "Working through the experience when you're ready. You decide how much to share, and you can slow down or stop at any time.",
        },
      ],
    },
    therapistIntro:
      "These therapists list trauma among the concerns they work with and are accepting new clients. Ask about each person's approach to trauma, such as EMDR-informed work, in your free consultation.",
    faqs: [
      {
        question: "Will I have to describe what happened in detail?",
        answer:
          "Not unless you want to. You can tell your therapist what's off-limits, and a lot of the early work focuses on how you're doing now.",
      },
      {
        question: "Can trauma therapy be done online?",
        answer:
          "Yes. All Valisen sessions are online. You'll need a private space where you feel safe, and your therapist will talk with you about what to do if a session feels like too much.",
      },
    ],
    reading: [
      { href: "/anxiety-therapy-ottawa", label: "Anxiety therapy in Ottawa" },
      { href: "/faq/trauma-signs", label: "How do I know if I have trauma or PTSD?" },
      { href: "/faq/therapy-approaches", label: "CBT, DBT and EMDR explained" },
    ],
  },
  {
    slug: "grief-counselling-ottawa",
    name: "Grief Counselling in Ottawa",
    title: "Grief Counselling in Ottawa & Online in Ontario | Valisen",
    metaDescription:
      "Online grief counselling in Ottawa and across Ontario after a death, a breakup or another loss. Meet the therapists, see their fees, and book a free call.",
    headline: "Grief counselling in Ottawa",
    subtext:
      "Grief doesn't follow a schedule, and you don't have to carry it by yourself. Talk with a therapist online from Ottawa or anywhere in Ontario, weeks or years after a loss. The first 20-minute call is free.",
    topic: "grief and loss",
    concernTags: ["grief"],
    whatItIs: [
      "Grief is one of the most universal human experiences and one of the loneliest. It can come after the loss of a person, a relationship, a role, or a future you were counting on. There's no right way to grieve, and your experience deserves room to be understood.",
      "Grief counselling gives you a space to feel what you're feeling without anyone trying to fix it. Your therapist walks with you through it, helping you make sense of what's happened, hold space for what's hard, and slowly find your footing again.",
    ],
    reasons: {
      heading: "When people reach out",
      items: [
        "Someone you love has died, recently or a long time ago",
        "You're grieving a divorce, a breakup or an estrangement",
        "You've lost a pregnancy, a pet, a job, your health or your home",
        "Someone close to you is seriously ill and you've already started to grieve",
        "The people around you have moved on, and you haven't",
        "You feel guilty, angry or relieved, and don't know who to say that to",
      ],
    },
    focus: {
      heading: "What grief counselling can help with",
      items: [
        {
          title: "Saying it out loud",
          body: "Talking about the person or the life you've lost with someone who won't change the subject, compare losses or tell you to stay strong.",
        },
        {
          title: "Getting through the days",
          body: "Sleep, work, parenting, paperwork and other people's questions. You can use sessions to plan for whatever this week is asking of you.",
        },
        {
          title: "Hard dates and reminders",
          body: "Birthdays, holidays and anniversaries can bring everything back. You can think ahead about how you'd like to spend them.",
        },
        {
          title: "Carrying it forward",
          body: "Finding ways to stay connected to who or what you lost while making room for the rest of your life, without a deadline for feeling better.",
        },
      ],
    },
    therapistIntro:
      "These therapists list grief among the concerns they work with and are accepting new clients.",
    details: [
      {
        heading: "Bereavement counselling after a death",
        paragraphs: [
          "Losing a parent, partner, child, sibling or friend can affect sleep, memory, work and relationships long after the funeral. Bereavement counselling gives you a consistent hour to speak openly without protecting the people around you from how hard it still is.",
          "In your first sessions, you and your therapist go at your pace—looking at what has changed, what the hardest parts of the week look like, and how you want to approach anniversaries and daily routines.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is it too soon, or too late, to start grief counselling?",
        answer:
          "Neither. Some people come in the first few weeks because they need somewhere to put it all. Others come years later, when a new loss or a big change brings it back.",
      },
      {
        question: "How do I know if I need counselling or just time?",
        answer:
          "Many people get through grief with support from family, friends or community. Counselling can help if the pain isn't easing at all, if you're struggling to get through daily life, or if you simply want someone outside your circle to talk to.",
      },
      {
        question: "Can I come with my partner or a family member?",
        answer:
          "Some of our therapists see couples, so you and a partner can come together after a shared loss. Ask about it in your free consultation.",
      },
      {
        question: "What if my culture or faith shapes how I grieve?",
        answer:
          "Bring as much or as little of that as you like. Your therapist won't assume what your traditions mean to you, and you can ask for someone who shares your language.",
      },
    ],
    reading: [
      { href: "/faq/is-my-grief-normal", label: "Is my grief normal?" },
      { href: "/faq/first-therapy-session", label: "What happens in a first session" },
    ],
  },
  {
    slug: "stress-therapy-ottawa",
    name: "Stress Therapy in Ottawa",
    title: "Stress & Burnout Therapy in Ottawa & Online | Valisen",
    metaDescription:
      "Online therapy for stress and burnout in Ottawa and across Ontario, with evening and weekend times. Compare therapists and fees, then book a free call.",
    headline: "Stress and burnout therapy in Ottawa and across Ontario",
    subtext:
      "Chronic stress wears on your sleep, your body and your relationships. Meet with a therapist online, with evening and weekend times, so getting help doesn't become one more thing to fit in.",
    topic: "stress and burnout",
    concernTags: ["stress-burnout"],
    whatItIs: [
      "Stress is supposed to come and go. When it doesn't, and the pressure keeps building, it changes how you function. You might feel exhausted but unable to rest, snappy without knowing why, or stuck in a loop of overthinking that won't let up.",
      "Therapy for stress isn't about adding another thing to your to-do list. It's about understanding what's draining you, finding what actually helps, and rebuilding the kind of capacity that lets you handle life without running on empty.",
    ],
    reasons: {
      heading: "When people reach out",
      items: [
        "You're tired all the time, and a weekend off doesn't fix it",
        "You dread work, or feel numb about a job you used to like",
        "You're caring for children, parents or both, with nothing left for yourself",
        "Small problems set you off",
        "You can't switch off, even on holiday",
        "You're thinking about taking leave, or planning your return",
      ],
    },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        {
          title: "Finding the real source",
          body: "Separating what's coming from the job or situation from what's coming from the standards you hold yourself to.",
        },
        {
          title: "Setting limits you can keep",
          body: "Working out what to say no to, how to say it, and how to sit with the discomfort afterward.",
        },
        {
          title: "Recovering properly",
          body: "Rest, sleep and routines that give you something back, built around the life you actually have.",
        },
      ],
    },
    therapistIntro:
      "These therapists list stress or burnout among the concerns they work with and are accepting new clients.",
    faqs: [
      {
        question: "Is burnout a medical diagnosis?",
        answer:
          "No. The World Health Organization describes burnout as an occupational phenomenon rather than a medical condition. It can overlap with depression and anxiety, so see your doctor if your symptoms are severe or don't improve.",
      },
      {
        question: "Can my therapist sign a note for sick leave?",
        answer:
          "Ask your employer or insurer who they accept notes from before you book. Many ask for one from a physician or nurse practitioner.",
      },
    ],
    reading: [
      { href: "/faq/am-i-burnt-out", label: "Am I burnt out, or is it something more?" },
      { href: "/faq/stress-vs-anxiety", label: "Stress or anxiety: what's the difference?" },
    ],
  },
  {
    slug: "self-esteem-therapy-ottawa",
    name: "Self-Esteem Therapy in Ottawa",
    title: "Self-Esteem Therapy in Ottawa & Online in Ontario | Valisen",
    metaDescription:
      "Online therapy for low self-esteem, perfectionism and people-pleasing in Ottawa and across Ontario. See who can help and book a free consultation.",
    headline: "Self-esteem therapy in Ottawa and across Ontario",
    subtext:
      "The way you talk to yourself shapes everything else. Work online with a therapist who can help you build a kinder, steadier relationship with yourself, starting with a free consultation.",
    topic: "self-esteem and self-worth",
    concernTags: ["self-esteem", "perfectionism-people-pleasing"],
    whatItIs: [
      "Low self-esteem is rarely about not being good enough. It's usually about messages you absorbed somewhere along the way that taught you to doubt yourself. Those messages can quietly run the show, affecting how you show up at work, in relationships, and in the choices you make about your own life.",
      "Therapy for self-esteem helps you notice those patterns, understand where they came from, and slowly build a different relationship with yourself. It's not about forced positivity. It's about clarity, self-respect, and learning to trust your own worth.",
    ],
    therapistIntro:
      "The therapists below list self-esteem, perfectionism and people-pleasing among the concerns they work with, and are accepting new clients.",
    details: [
      {
        heading: "When perfectionism and people-pleasing drive self-doubt",
        paragraphs: [
          "Low self-worth often shows up as holding yourself to standards you would never ask of someone else, or saying yes to keep the peace while feeling stretched thin. In therapy, you can look at where those habits came from and practise setting limits without harsh self-criticism.",
        ],
      },
    ],
    reading: [
      { href: "/resources/five-signs-of-perfectionism", label: "Five signs of perfectionism" },
      { href: "/faq/why-do-i-feel-lazy", label: "Why do I feel lazy, and so far behind everyone else?" },
      { href: "/faq/how-long-therapy", label: "How long does therapy take?" },
    ],
  },
  {
    slug: "relationship-counselling-ottawa",
    name: "Relationship Counselling in Ottawa",
    title: "Relationship, Couples & Marriage Counselling in Ottawa | Valisen",
    metaDescription:
      "Online relationship, couples and marriage counselling in Ottawa and Ontario, together or on your own. See therapists, fees and book a free call.",
    headline: "Relationship, couples and marriage counselling in Ottawa",
    subtext:
      "Come with your partner or on your own. Our therapists meet online with people across Ontario who are dealing with conflict, distance, broken trust or a big decision. The first 20-minute call is free.",
    topic: "relationship issues",
    concernTags: ["relationship-challenges", "couples-therapy"],
    whatItIs: [
      "Relationships are some of the most important parts of our lives, and some of the hardest to navigate. Conflict, disconnection, communication breakdowns, betrayal, or just slowly drifting apart can leave you feeling stuck and unsure what to do next.",
      "Relationship counselling can be done alone or with your partner. The right therapist helps you understand the patterns at play, communicate what you actually need, and decide what you want the next chapter to look like.",
    ],
    reasons: {
      heading: "When people reach out",
      items: [
        "You keep having the same argument, and it never gets resolved",
        "You live together but feel more like roommates",
        "There's been an affair or another breach of trust",
        "You disagree about money, parenting, in-laws or intimacy",
        "You're moving in together, getting married or having a baby, and want to prepare",
        "You're deciding whether to stay together, or working out how to separate",
        "You keep ending up in the same kind of relationship",
      ],
    },
    focus: {
      heading: "What counselling can look like",
      items: [
        {
          title: "With your partner",
          body: "Your therapist helps you slow a conflict down, hear what's underneath it, and practise talking about hard things without it turning into the usual fight. They won't pick a side.",
        },
        {
          title: "On your own",
          body: "You can work on a relationship even if the other person won't come. Sessions can focus on boundaries, communication, recurring patterns, or recovering after a breakup.",
        },
        {
          title: "Around a decision",
          body: "If you're unsure whether to stay, sessions can help you get clear on what you want before you act. The goal isn't always to stay together.",
        },
      ],
    },
    therapistIntro:
      "These therapists work with relationship concerns and are accepting new clients.",
    details: [
      {
        heading: "Marriage counselling in Ottawa",
        paragraphs: [
          "If the same arguments keep coming up, you feel distant or trust has been shaken, marriage counselling can give you a structured place to talk through what is happening. Meet by video with an Ottawa-based team—you can start together or use the free 20-minute call to ask about coming on your own.",
          "For couples looking from anywhere across the province, you can also explore our online couples therapy in Ontario page, or read more about rebuilding trust after an affair and parenting transitions together.",
        ],
        link: { href: "/online-couples-therapy-ontario", label: "Online couples therapy across Ontario" },
      },
    ],
    faqs: [
      {
        question: "Can I come without my partner?",
        answer:
          "Yes. Plenty of people start alone, either because their partner isn't ready or because they want to work on their own side of things first.",
      },
      {
        question: "How much does couples counselling cost?",
        answer:
          `Couples sessions are ${COUPLES_PRICE_TEXT}. That's the total for both of you, not per person. The first 20-minute phone consultation is free.`,
      },
      {
        question: "Does insurance cover couples counselling?",
        answer:
          "Some plans cover it and some don't, even when they cover individual therapy. Ask your insurer before you start, and ask whose plan the claim should go through.",
      },
      {
        question: "What if I don't feel safe in my relationship?",
        answer:
          "Couples counselling usually isn't the right place to start if your partner hurts, threatens or controls you. Book an individual consultation instead, and don't share the details with your partner if that could put you at risk. If you're in immediate danger, call 911.",
      },
    ],
    reading: [
      { href: "/faq/same-fight-over-and-over", label: "Why do we keep having the same fight?" },
      { href: "/faq/partner-wont-go-to-couples-therapy", label: "What if my partner won't go to couples therapy?" },
      { href: "/faq/couples-therapy-cost-ontario", label: "What couples therapy costs in Ontario" },
      { href: "/faq/first-therapy-session", label: "What happens in a first session" },
    ],
  },
  {
    slug: "life-transitions-therapy-ottawa",
    name: "Life Transitions Therapy in Ottawa",
    title: "Life Transitions Counselling & Therapy in Ottawa | Valisen",
    metaDescription:
      "Online life transitions counselling and therapy in Ottawa and Ontario: career change, moving, parenthood, separation or loss. Book a free call.",
    headline: "Life transitions counselling and therapy in Ottawa",
    subtext:
      "Big changes, even good ones, can leave you unsteady. Talk it through online with a therapist in Ottawa or anywhere in Ontario who can help you find your footing. The first 20-minute call is free.",
    topic: "life transitions and change",
    concernTags: ["life-transitions", "cultural-adjustment"],
    whatItIs: [
      "A new job, retirement, parenthood, moving cities or countries, ending a relationship or grief can change your routines and the role you play in other people's lives. Even transitions you chose can come with grief, anxiety, and a sense of being between two versions of yourself.",
      "Counselling during a life transition gives you space to sort out what you're losing, what you want to keep and which decisions need attention first—with online sessions for clients in Ottawa and throughout Ontario.",
    ],
    focus: {
      heading: "What counselling can help you work through",
      items: [
        {
          title: "Name what changed",
          body: "Untangle what shifted in your routines, identity or relationships, including cultural adjustment after a move.",
        },
        {
          title: "Choose one priority",
          body: "Separate urgent decisions from feelings that just need room, so everything doesn't feel like an emergency at once.",
        },
        {
          title: "Review what feels steadier",
          body: "Build practical next steps and boundaries for the chapter ahead, at a pace that fits your week.",
        },
      ],
    },
    therapistIntro:
      "These therapists list life transitions or cultural adjustment among the concerns they work with and are accepting new clients.",
    faqs: [
      {
        question: "Do I need to be in crisis to start life transitions counselling?",
        answer:
          "No. Many people start counselling during a career move, separation, relocation or return from leave simply to think clearly before big choices settle into habits.",
      },
      {
        question: "What if the change involves grief or a major loss?",
        answer:
          "Transitions and grief often overlap—even around changes you wanted. You and your therapist can make room for both in the same sessions, or focus more directly on bereavement support.",
      },
    ],
    reading: [
      { href: "/grief-counselling-ottawa", label: "Grief counselling in Ottawa" },
      { href: "/faq/dont-know-what-i-need", label: "What if I don't know what kind of therapy I need?" },
      { href: "/faq/how-often-therapy", label: "How often should I go to therapy?" },
    ],
  },
  {
    slug: "child-therapy-ottawa",
    name: "Child Therapy in Ottawa",
    title: "Child Therapist in Ottawa & Ontario (Ages 6+) | Valisen",
    metaDescription:
      "Online therapy for children from age 6, in Ottawa and across Ontario, in English or Mandarin. See who your child would meet, the fee, and book a free call.",
    headline: "Child therapy in Ottawa, online from home",
    subtext:
      "When your child is worried, angry, withdrawn or dreading school, it's hard to know what to do next. Meet online with a Registered Psychotherapist who works with children from age 6, in English or Mandarin.",
    topic: "child therapy",
    population: "children-6-plus",
    concernTags: [],
    headings: { whatItIs: "What child therapy looks like", therapists: "Who your child would meet" },
    whatItIs: [
      "Children don't always have words for what's wrong. It can come out as a sore stomach before school, an outburst over something small, or a child who loved soccer and now won't go.",
      "Therapy gives your child time with a trained adult who isn't a parent or a teacher. Sessions are shaped to your child's age, and you're part of the process. You know your child best, so your therapist will want to hear from you too.",
    ],
    reasons: {
      heading: "What parents often notice first",
      items: [
        "Worry that won't settle, or fear of things they used to manage",
        "Frequent outbursts of anger that are hard to calm",
        "Pulling away from friends or family",
        "Changes in sleep or eating",
        "Falling marks, or not wanting to go to school",
        "A hard time after a move, a separation, a loss or a new baby",
      ],
    },
    focus: {
      heading: "What sessions can help with",
      items: [
        {
          title: "Putting feelings into words",
          body: "Noticing what worry, anger or sadness feels like, and finding a way to say it before it boils over.",
        },
        {
          title: "Getting through hard moments",
          body: "Simple ways to calm down and cope that your child can practise at home and use at school.",
        },
        {
          title: "School, friends and focus",
          body: "Support with school stress, friendships, self-esteem, and the everyday challenges that can come with ADHD.",
        },
        {
          title: "Growing up between two cultures",
          body: "For children settling into a new country, or whose life at home and at school can feel like two different worlds.",
        },
      ],
    },
    steps: [
      {
        title: "A free call with you",
        body: "You tell us what you've been noticing and ask anything you like. Your child doesn't need to be on the call.",
      },
      {
        title: "Getting to know your child",
        body: "Your therapist learns what's been hard and what your child enjoys, and agrees with you on what to work on.",
      },
      {
        title: "Regular sessions and check-ins",
        body: "Sessions are by video from home. Your therapist agrees with you early on how you'll be kept in the loop.",
      },
    ],
    therapistIntro:
      "Not every therapist works with children. This page lists only the ones who do and who are accepting new clients.",
    faqs: [
      {
        question: "What ages do you see?",
        answer:
          "We see children from age 6, as well as teens and adults. If your child is younger than 6, your family doctor or 1Call1Click.ca, which connects families in Eastern Ontario with child and youth mental health services, can help you find the right place.",
      },
      {
        question: "Does online therapy work for a young child?",
        answer:
          "It suits some children better than others. Your child needs a quiet, private spot, a screen, and a parent nearby at home. Ask about it on the free call. If in-person care would suit your child better, we'll tell you.",
      },
      {
        question: "Will I be in the sessions?",
        answer:
          "That depends on your child's age and what they need. Your therapist will talk it through with you at the start, including what they'll share with you and what stays between them and your child.",
      },
      {
        question: "Do both parents need to agree?",
        answer:
          "For anyone under 18, we ask for written consent from a parent or legal guardian. If you're separated or share custody, tell us on the free call so we can confirm who makes health decisions for your child.",
      },
      {
        question: "Can you diagnose ADHD, autism or a learning disability?",
        answer:
          "No. Our therapists don't provide diagnoses or school assessments. A pediatrician, psychologist or psychiatrist can, and your child can start therapy with or without one.",
      },
    ],
    reading: [
      { href: "/faq/does-my-child-need-therapy", label: "Does my child need therapy? How to tell" },
      { href: "/teen-therapy-ottawa", label: "Therapy for teens" },
      { href: "/mandarin-speaking-therapists-ontario", label: "Therapy in Mandarin, including for children" },
    ],
  },
  {
    slug: "teen-therapy-ottawa",
    name: "Teen Therapy in Ottawa",
    title: "Teen Therapist in Ottawa & Online in Ontario | Valisen",
    metaDescription:
      "Online therapy for teens in Ottawa and across Ontario, in English or Mandarin. Help with anxiety, low mood, ADHD, school stress and identity. Free first call.",
    headline: "Teen therapy in Ottawa, online from home",
    subtext:
      "School, friends, family and figuring out who you are can all get heavy at once. Teens can talk by video with a Registered Psychotherapist, in English or Mandarin, from anywhere private in Ontario.",
    topic: "teen therapy",
    population: "teens",
    concernTags: [],
    headings: { whatItIs: "A place that's theirs", therapists: "Who teens can talk to" },
    whatItIs: [
      "Teenagers often carry a lot without saying so. From the outside it can look like irritability, sleeping all weekend, slipping marks or a door that stays shut.",
      "Therapy gives a teen someone to talk to who won't grade them, ground them or panic. They set the pace, and they have a real say in what gets worked on.",
    ],
    reasons: {
      heading: "When teens and parents reach out",
      items: [
        "Constant worry, panic, or dread about school",
        "Losing interest in friends, sports or things they used to love",
        "Being hard on themselves, or never feeling good enough",
        "Arguments at home that go nowhere",
        "Trouble focusing, starting work or keeping up, with or without an ADHD diagnosis",
        "Questions about identity, culture, sexuality or gender",
      ],
    },
    focus: {
      heading: "What teens can work on",
      items: [
        {
          title: "Anxiety and low mood",
          body: "Understanding what sets it off, and building ways to get through the day that fit a teenager's life.",
        },
        {
          title: "Pressure and perfectionism",
          body: "Marks, applications, sports and comparison online, and what to do when nothing feels good enough.",
        },
        {
          title: "Family and friendships",
          body: "Saying what they mean, handling conflict, and living between a family's expectations and their own.",
        },
        {
          title: "Identity",
          body: "Space to think about culture, sexuality or gender without being pushed toward an answer.",
        },
      ],
    },
    steps: [
      {
        title: "A free call",
        body: "A parent can call first, a teen can, or you can do it together. It's a chance to ask questions, not a commitment.",
      },
      {
        title: "Agreeing on privacy",
        body: "Before the first session, the therapist explains what stays private, what doesn't, and how parents will be involved.",
      },
      {
        title: "Regular sessions",
        body: "Sessions are by video, from any private spot with a good connection. Plans can change as things get easier or harder.",
      },
    ],
    therapistIntro:
      "Not every therapist works with teens. This page lists only the ones who do and who are accepting new clients.",
    faqs: [
      {
        question: "Will you tell my parents what I say?",
        answer:
          "Most of what you talk about stays between you and your therapist. There are limits: if you or someone else is in serious danger, or a child is being harmed, your therapist may have to tell someone. They'll explain all of this before you start, so nothing is a surprise.",
      },
      {
        question: "Does a parent have to agree?",
        answer:
          "We ask for written consent from a parent or legal guardian for clients under 18. Ontario has no set age for agreeing to your own therapy. What counts is whether you understand the decision. If involving a parent is difficult or unsafe for you, call us and we'll talk about your options.",
      },
      {
        question: "My teen doesn't want to go. What can I do?",
        answer:
          "Let them use the free call to ask their own questions, and let them have a say in who they talk to. Pushing hard rarely helps. If they still don't want to, you can talk to a therapist yourself about how to support them.",
      },
      {
        question: "Can you diagnose ADHD, anxiety or depression?",
        answer:
          "No. Our therapists don't provide diagnoses. A family doctor, pediatrician, psychologist or psychiatrist can. A teen can start therapy without one.",
      },
    ],
    reading: [
      { href: "/faq/does-my-child-need-therapy", label: "Does my child need therapy? How to tell" },
      { href: "/adhd-therapy-ottawa", label: "ADHD therapy for kids, teens and adults" },
      { href: "/child-therapy-ottawa", label: "Therapy for children from age 6" },
    ],
  },
  {
    slug: "adhd-therapy-ottawa",
    name: "ADHD Therapy in Ottawa",
    title: "ADHD Therapy in Ottawa & Online in Ontario | Valisen",
    metaDescription:
      "Online ADHD therapy for children 6+, teens and adults in Ottawa and across Ontario. Practical help with focus, emotions and self-esteem. Book a free call.",
    headline: "ADHD therapy in Ottawa and across Ontario",
    subtext:
      "ADHD affects more than attention. It can touch your mood, your relationships and how you see yourself. Meet online with a therapist who works with ADHD, from anywhere in Ontario.",
    topic: "ADHD",
    concernTags: ["adhd"],
    headings: { whatItIs: "Living with ADHD", therapists: "Therapists who work with ADHD" },
    whatItIs: [
      "Maybe you've been called lazy, careless or too much for as long as you can remember. Maybe your child is bright and kind and still comes home in trouble every week. Living with ADHD often means working twice as hard for things other people barely think about.",
      "Therapy doesn't cure ADHD, and it doesn't replace medication if you and your doctor decide that's right. It can help with the parts medication doesn't teach: routines that hold up, handling big emotions, and undoing years of harsh self-criticism.",
    ],
    reasons: {
      heading: "When people reach out",
      items: [
        "You start ten things, finish two, and feel guilty about the rest",
        "Deadlines only become real the night before",
        "Small frustrations turn into big reactions",
        "Your partner or family reads forgetfulness as not caring",
        "You were diagnosed as an adult and are rethinking a lot of your life",
        "Your child is struggling at school or melting down at home",
      ],
    },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        {
          title: "Systems that fit your brain",
          body: "Planning, starting and finishing things in ways you can keep up on a bad day, not only a good one.",
        },
        {
          title: "Big feelings",
          body: "Noticing frustration or rejection earlier, and having something to do with it before it takes over.",
        },
        {
          title: "How you talk to yourself",
          body: "Separating who you are from years of being told to try harder.",
        },
        {
          title: "Home and relationships",
          body: "Explaining ADHD to the people close to you, and sharing the load in a way that feels fair.",
        },
      ],
    },
    therapistIntro:
      "These therapists list ADHD among the concerns they work with and are accepting new clients. Each card shows the ages they see.",
    guides: {
      heading: "Start with what sounds like you",
      items: [
        { quote: "I know what to do and I still can't start.", label: "Why starting is so hard, and what to try", href: "/faq/why-cant-i-start-tasks" },
        { quote: "Is this ADHD, anxiety, or just me?", label: "Look-alikes, and how to get assessed in Ontario", href: "/faq/could-it-be-adhd" },
        { quote: "Everyone else has it together.", label: "Feeling lazy, ashamed or behind in life", href: "/faq/why-do-i-feel-lazy" },
        { quote: "I go from zero to a hundred.", label: "Big emotions, anger and fear of rejection", href: "/faq/adhd-emotional-regulation" },
        { quote: "My partner says I never listen.", label: "How ADHD affects relationships", href: "/faq/adhd-and-relationships" },
        { quote: "They're going to find out I'm faking it.", label: "Mistakes, burnout and accommodations at work", href: "/faq/adhd-at-work" },
      ],
    },
    details: [
      {
        heading: "What therapy can and can't do",
        paragraphs: [
          "Therapy can help you start and finish things, handle strong feelings, deal with anxiety or low mood, and stop treating every slip as a character flaw. It can also help the people around you understand what's going on.",
          "It can't cure ADHD, and we don't diagnose it or prescribe medication. A 2023 review of randomized trials found that Cognitive Behavioural Therapy (CBT) reduced ADHD symptoms, anxiety and low mood in adults with ADHD. The authors called their support for it cautiously optimistic, and that's how we'd put it too.",
        ],
        source: { href: "https://pubmed.ncbi.nlm.nih.gov/36794797/", label: "Liu et al., Psychology and Psychotherapy, 2023" },
      },
      {
        heading: "If you don't have a diagnosis",
        paragraphs: [
          "You can start therapy without one. If you want to be assessed, your family doctor or nurse practitioner is usually the first stop. Psychiatrists are covered by OHIP with a referral. Psychologists don't need a referral, but you or your benefits plan pay.",
          "Plenty of other things can look like ADHD, including anxiety, depression, burnout and poor sleep, so it's worth getting a proper assessment instead of relying on an online quiz.",
        ],
        link: { href: "/faq/could-it-be-adhd", label: "Could it be ADHD? Look-alikes, costs and what to bring" },
      },
      {
        heading: "ADHD with anxiety or depression",
        paragraphs: [
          "They often come together. In one large US survey, close to half of adults with ADHD also had an anxiety disorder that year, and more than a third had a mood disorder such as depression. You don't have to work out which came first. Tell your therapist about all of it.",
        ],
        source: { href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2859678/", label: "Kessler et al., American Journal of Psychiatry, 2006" },
      },
    ],
    booking: {
      audience: "adhd",
      heading: "Book your free ADHD consultation",
      intro: "Ask about fit, fees and what sessions would look like. You don't need a diagnosis or a referral.",
    },
    faqs: [
      {
        question: "Do you assess or diagnose ADHD?",
        answer:
          "No. A family doctor, pediatrician, psychiatrist or psychologist with ADHD training can assess and diagnose it. We offer therapy before, during or after that process.",
      },
      {
        question: "Do I need a diagnosis to start?",
        answer:
          "No. If focus, organization or emotions are getting in the way of your life, that's enough reason to talk to someone.",
      },
      {
        question: "Do you see children with ADHD?",
        answer:
          "Yes, from age 6. Not every therapist sees children, so check the ages on each therapist's card above.",
      },
      {
        question: "Does therapy help with ADHD?",
        answer:
          "It can. Canadian ADHD guidelines describe Cognitive Behavioural Therapy (CBT) as a useful addition to medical care for teens and adults. The research on children is less clear, so a plan for a child usually involves parents and school too.",
      },
    ],
    reading: [
      { href: "/child-therapy-ottawa", label: "Therapy for children from age 6" },
      { href: "/teen-therapy-ottawa", label: "Therapy for teens" },
      { href: "/self-esteem-therapy-ottawa", label: "Self-esteem therapy" },
    ],
  },
  {
    slug: "ocd-therapy-ontario",
    name: "OCD Therapy in Ontario",
    title: "OCD Therapy Online in Ontario | Valisen",
    metaDescription:
      "Online therapy for OCD, intrusive thoughts and compulsions, anywhere in Ontario. Meet the therapist who works with OCD, see her fee and book a free call.",
    headline: "OCD therapy in Ontario",
    subtext:
      "Intrusive thoughts, checking, and the search for certainty can eat up a whole day. Talk online with a therapist who works with OCD, from anywhere in Ontario.",
    topic: "OCD",
    concernTags: [],
    therapistSlugs: ["ryann-simpson"],
    searchRelease: "deferred",
    whatItIs: ["OCD has two parts. Obsessions are unwanted thoughts, images or urges that keep coming back. Compulsions are what you do to feel better or more certain, like checking, washing, counting, asking for reassurance, or going over things in your head.", "The relief usually doesn't last, so the loop starts again. Many people with OCD know their fear doesn't quite add up, and feel stuck anyway. Having an unwanted thought doesn't mean you want it or that you'd act on it."],
    reasons: { heading: "When people reach out", items: ["You check, wash, count or repeat things until it feels right", "You have disturbing thoughts you'd never want to act on, and you're scared of what they mean", "You ask for reassurance, feel better for a minute, then need to ask again", "You review conversations or memories in your head to be sure", "You avoid places, people or objects that set it off", "You're late, tired or behind because of rituals nobody else sees"] },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        { title: "Mapping the loop", body: "Working out what triggers it, what you do next, and what that costs you." },
        { title: "Responding differently", body: "Finding other ways to meet the doubt, in steps you and your therapist agree on." },
        { title: "Getting your time back", body: "Deciding what you'd do with the hours OCD takes, and working toward that." },
      ],
    },
    therapistIntro: "Ryann Simpson lists OCD among the concerns she works with and is accepting new clients.",
    faqs: [
      { question: "What kind of therapy is used for OCD?", answer: "Cognitive Behavioural Therapy (CBT) with exposure and response prevention, called ERP, is a well-studied treatment for OCD. It isn't something every therapist provides. Ask on your free call which methods your therapist uses for OCD and what training they have in them." },
      { question: "I'm embarrassed by my thoughts. Do I have to say them?", answer: "Not right away. You can start by saying the thoughts are hard to talk about. Intrusive thoughts about harm, sex or religion are common in OCD, and you choose when to share details." },
      { question: "Do you diagnose OCD?", answer: "No. A doctor or psychologist can assess and diagnose it. You can start therapy with us before or after that." },
    ],
    reading: [
      { href: "/anxiety-therapy-ottawa", label: "Anxiety therapy" },
      { href: "/perfectionism-therapy-ontario", label: "Therapy for perfectionism" },
      { href: "/faq/therapy-approaches", label: "Types of therapy, explained" },
    ],
  },
  {
    slug: "panic-attack-therapy-ontario",
    name: "Panic Attack Therapy in Ontario",
    title: "Panic Attack Therapy Online in Ontario | Valisen",
    metaDescription:
      "Online therapy for panic attacks and the fear of the next one, anywhere in Ontario. See which therapists work with panic, their fees, and book a free call.",
    headline: "Therapy for panic attacks in Ontario",
    subtext:
      "A panic attack is frightening, and so is waiting for the next one. Talk online with a therapist who works with panic, from anywhere in Ontario.",
    topic: "panic attacks",
    concernTags: [],
    therapistSlugs: ["tim-kahtava", "dayong-quan"],
    searchRelease: "deferred",
    whatItIs: ["A panic attack is a sudden rush of fear with strong body symptoms: a pounding heart, tight chest, shaking, dizziness, or feeling like you can't breathe. Many people think something is badly wrong with their body the first time.", "After that, the fear of another attack can become its own problem. You might watch your body for signs, sit near exits, or stop going places on your own. Therapy can work on both the attacks and the life you've started to plan around them."],
    reasons: { heading: "When people reach out", items: ["You've had an attack out of nowhere and you're scared it'll happen again", "You avoid driving, transit, crowds or meetings", "You always need to know where the exit is", "You've been checked by a doctor, and you're still afraid", "You only go certain places if someone comes with you", "You wake up at night with your heart racing"] },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        { title: "What panic is doing", body: "Understanding what happens in your body, so it's less of a mystery when it starts." },
        { title: "The moment itself", body: "Practising ways to ride out a wave instead of fighting it." },
        { title: "The places you've stopped going", body: "Going back to them gradually, at a pace you choose." },
      ],
    },
    therapistIntro: "These therapists work with anxiety, including panic, and are accepting new clients.",
    faqs: [
      { question: "How do I know it's panic and not my heart?", answer: "You can't always tell on your own. New, severe or unexplained chest pain, trouble breathing or fainting needs medical care, so call 911 or go to an emergency department. Once a doctor has ruled out other causes, therapy can help with the panic." },
      { question: "What if I have a panic attack during a session?", answer: "Tell your therapist. They'll slow down and stay with you while it passes. You're at home, and you can stop whenever you need to." },
      { question: "Can panic attacks happen without a reason?", answer: "Yes. They can come during stress, or when you're relaxed or even asleep. Therapy can help you look for patterns that aren't obvious yet." },
    ],
    reading: [
      { href: "/anxiety-therapy-ottawa", label: "Anxiety therapy" },
      { href: "/faq/do-i-have-anxiety", label: "Do I have anxiety?" },
      { href: "/faq/first-therapy-session", label: "What happens in a first session" },
    ],
  },
  {
    slug: "social-anxiety-therapy-ontario",
    name: "Social Anxiety Therapy in Ontario",
    title: "Social Anxiety Therapy Online in Ontario | Valisen",
    metaDescription:
      "Online therapy for social anxiety, anywhere in Ontario. For dreading meetings, replaying conversations and cancelling plans. Start with a free phone call.",
    headline: "Social anxiety therapy in Ontario",
    subtext:
      "The meeting you dread. The message you rewrite five times. Talk online with a therapist who works with anxiety and the self-doubt around it, from anywhere in Ontario.",
    topic: "social anxiety",
    concernTags: [],
    therapistSlugs: ["ryann-simpson", "meryem-ibrahim"],
    searchRelease: "deferred",
    whatItIs: ["Social anxiety is more than being shy. It's a strong fear of being judged, embarrassed or found out, and it can show up in meetings, on dates, at the gym, on the phone, or when you're eating in front of people.", "It often runs in three parts: worry before, watching yourself during, and replaying everything after. Many people with social anxiety want connection. They're worn out by what it takes to get there."],
    reasons: { heading: "When people reach out", items: ["You rehearse what you'll say, then replay it for days", "You turn down invitations and feel relieved, then lonely", "You stay quiet at work even when you know the answer", "You worry people can see you blush, sweat or shake", "You need a drink to get through social events", "Phone calls feel harder than they should"] },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        { title: "Before", body: "Noticing the predictions you make about how it will go, and testing how accurate they are." },
        { title: "During", body: "Shifting your attention from how you're coming across to the person in front of you." },
        { title: "After", body: "Letting a conversation end when it ends, instead of reviewing it all night." },
      ],
    },
    therapistIntro: "These therapists work with anxiety and are accepting new clients.",
    faqs: [
      { question: "What if talking to a therapist makes me anxious?", answer: "Say so at the start. You don't need to be good at talking about yourself, and you don't need to prepare. The first call is only 20 minutes." },
      { question: "Do I have to be on camera?", answer: "Sessions are usually by video. If the camera makes it hard to begin, tell us on your free call and ask your therapist what they can do. Ryann also offers phone sessions." },
      { question: "Is it social anxiety or am I just introverted?", answer: "Introverts often enjoy people and then need time alone. Social anxiety is driven by fear. If fear is deciding what you do, it's worth talking about." },
    ],
    reading: [
      { href: "/anxiety-therapy-ottawa", label: "Anxiety therapy" },
      { href: "/self-esteem-therapy-ottawa", label: "Self-esteem therapy" },
      { href: "/faq/first-therapy-session", label: "What happens in a first session" },
    ],
  },
  {
    slug: "perfectionism-therapy-ontario",
    name: "Perfectionism and People-Pleasing Therapy in Ontario",
    title: "Perfectionism & People-Pleasing Therapy in Ontario | Valisen",
    metaDescription:
      "Online therapy for perfectionism and people-pleasing across Ontario. For high standards, guilt about saying no, and harsh self-criticism. Free first call.",
    headline: "Therapy for perfectionism and people-pleasing",
    subtext:
      "Being the reliable one is exhausting. Talk online with a therapist who works with perfectionism, people-pleasing and self-criticism, from anywhere in Ontario.",
    topic: "perfectionism and people-pleasing",
    concernTags: ["perfectionism-people-pleasing"],
    searchRelease: "deferred",
    whatItIs: ["Perfectionism isn't only about neat work. It's feeling that you're only okay when you've done enough, and never quite getting there. It can look like overworking, and it can look like putting things off because you can't do them perfectly.", "People-pleasing often comes along with it. You say yes, keep the peace, and guess what everyone needs, until you're not sure what you want. Both usually started for a good reason. Therapy looks at what they cost you now."],
    reasons: { heading: "When people reach out", items: ["You say yes, then feel stretched or resentful", "You hold yourself to standards you'd never ask of a friend", "One mistake ruins a good week", "You put things off because they have to be right", "You apologize for things that aren't your fault", "People think you have it together, and you're worn out"] },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        { title: "Where the pressure comes from", body: "Looking at who taught you that you had to earn it, and whether that's still true." },
        { title: "Saying no", body: "Practising limits in real situations, and handling the guilt that follows." },
        { title: "Good enough", body: "Deciding on purpose where your effort goes, and where it can stop." },
      ],
    },
    therapistIntro: "These therapists list perfectionism and people-pleasing among the concerns they work with and are accepting new clients.",
    faqs: [
      { question: "Will I lose my drive?", answer: "That's a common fear. The work isn't about caring less. It's about choosing what deserves your full effort, and not punishing yourself over the rest." },
      { question: "Is perfectionism a diagnosis?", answer: "No. It's a pattern, and it can come with anxiety, low mood, OCD or burnout. You don't need a diagnosis to work on it." },
      { question: "I feel guilty taking up time. Is this serious enough?", answer: "Yes. That feeling is a good place to start." },
    ],
    reading: [
      { href: "/resources/five-signs-of-perfectionism", label: "Five signs of perfectionism" },
      { href: "/self-esteem-therapy-ottawa", label: "Self-esteem therapy" },
      { href: "/stress-therapy-ottawa", label: "Stress and burnout therapy" },
    ],
  },
  {
    slug: "addiction-counselling-ontario",
    name: "Addiction Counselling in Ontario",
    title: "Addiction Counselling Online in Ontario | Valisen",
    metaDescription:
      "Private online counselling for alcohol, drug use and the stress underneath it, anywhere in Ontario. In English or Mandarin. Start with a free phone call.",
    headline: "Addiction counselling in Ontario",
    subtext:
      "You don't have to hit a low point or have a plan to quit before you talk to someone. Private online counselling in English or Mandarin, from anywhere in Ontario.",
    topic: "addiction",
    concernTags: ["addiction"],
    searchRelease: "deferred",
    whatItIs: ["Substance use often starts as something that works. It takes the edge off, helps you sleep, or gets you through the evening. Over time it can start to run things, and you may find yourself hiding it, bargaining with it, or needing more.", "Counselling looks at the use and at what's underneath, like stress, loneliness, low mood or things you'd rather not feel. You can come if you want to stop, cut down, or work out what you want."],
    reasons: { heading: "When people reach out", items: ["You keep setting limits and breaking them", "You use it to sleep, relax or get through social events", "You hide how much from people close to you", "You've stopped before and gone back", "Someone you love has told you they're worried", "You're not sure it's a problem, and you keep wondering"] },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        { title: "What it does for you", body: "Being honest about what you get from it, so you can find something else for that job." },
        { title: "Urges and triggers", body: "Planning for the times, places and feelings that make it hardest." },
        { title: "After a slip", body: "Working out what happened and what to change, without starting from shame." },
      ],
    },
    therapistIntro: "Dayong Quan lists addiction among the concerns he works with and is accepting new clients.",
    faqs: [
      { question: "Is this a rehab or detox program?", answer: "No. It's outpatient counselling by video. We don't provide detox, medication or residential care. If you need those, your doctor or ConnexOntario (1-866-531-2600, free, day and night) can point you to them." },
      { question: "Is it safe to stop on my own?", answer: "Not always. If you drink heavily every day, or take benzodiazepines, stopping suddenly can be dangerous. Talk to a doctor first. If someone has a seizure, is confused, or can't be woken, call 911." },
      { question: "Will you tell my employer or family?", answer: "Your sessions are confidential, with legal limits such as serious and immediate risk of harm. Your therapist explains those limits before you start." },
    ],
    reading: [
      { href: "/stress-therapy-ottawa", label: "Stress and burnout therapy" },
      { href: "/depression-therapy-ottawa", label: "Depression therapy" },
      { href: "/mandarin-speaking-therapists-ontario", label: "Therapy in Mandarin" },
    ],
  },
  {
    slug: "immigrant-therapy-ontario",
    name: "Therapy for Immigrants and Newcomers in Ontario",
    title: "Therapy for Immigrants & Newcomers in Ontario | Valisen",
    metaDescription:
      "Online therapy for newcomers, immigrants and people living between two cultures, anywhere in Ontario. In English, Arabic or Mandarin. Free first phone call.",
    headline: "Therapy for immigrants and newcomers",
    subtext:
      "A new country can ask a lot of you, even years later. Talk online with a therapist who works with cultural adjustment, in English, Arabic or Mandarin, from anywhere in Ontario.",
    topic: "cultural adjustment",
    concernTags: ["cultural-adjustment"],
    searchRelease: "deferred",
    headings: { whatItIs: "Living between two cultures", therapists: "Who works with cultural adjustment" },
    whatItIs: ["Moving countries can mean losing your language, your status, your people and your routines all at once, while everyone tells you how lucky you are. It's possible to be grateful and grieving at the same time.", "For people who grew up here, it can look different: one set of rules at home, another outside, and a feeling of not fully belonging to either. Therapy can make room for all of it, without asking you to pick a side."],
    reasons: { heading: "When people reach out", items: ["You feel lonely here, and guilty for saying so", "Your work here doesn't match who you were back home", "You worry about family you left behind", "You and your kids are growing up in different cultures", "You're tired of explaining your background", "You feel too foreign here and too Canadian there"] },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        { title: "What you left", body: "Making space for what you miss, without having to justify the move." },
        { title: "What's expected of you", body: "Sorting out family duties, your own wishes, and where they clash." },
        { title: "Who you're becoming", body: "Deciding what you want to keep, change or let go of." },
      ],
    },
    therapistIntro: "These therapists list cultural adjustment among the concerns they work with and are accepting new clients.",
    faqs: [
      { question: "Can I do therapy in my own language?", answer: "We offer therapy in Mandarin and Arabic as well as English. You can switch between languages in a session. We also have a French-speaking therapist, listed on our French page." },
      { question: "Will therapy affect my immigration status?", answer: "We can't give immigration advice, so ask a licensed consultant or lawyer about your own case. Your sessions are confidential, with legal limits your therapist explains before you start." },
      { question: "My family doesn't believe in therapy. Is that a problem?", answer: "No. You don't need to tell anyone you're coming. Many people start for that exact reason." },
    ],
    reading: [
      { href: "/arabic-speaking-therapists-ontario", label: "Therapy in Arabic" },
      { href: "/mandarin-speaking-therapists-ontario", label: "Therapy in Mandarin" },
      { href: "/life-transitions-therapy-ottawa", label: "Therapy for life changes" },
    ],
  },
  {
    slug: "muslim-therapy-ontario",
    name: "Muslim Therapy in Ontario",
    title: "Muslim Therapist Online in Ontario | Valisen",
    metaDescription:
      "Online therapy with a Muslim therapist, anywhere in Ontario. Faith-integrated Islamic counselling in English or Arabic, for adults and couples. Free first call.",
    headline: "A Muslim therapist, online in Ontario",
    subtext:
      "Talk to someone who doesn't need your faith explained. Faith-integrated counselling in English or Arabic, for adults and couples, from anywhere in Ontario.",
    topic: "Muslim clients",
    concernTags: [],
    therapistSlugs: ["meryem-ibrahim"],
    searchRelease: "deferred",
    headings: { whatItIs: "Therapy that makes room for your faith", therapists: "Who you'll talk to" },
    whatItIs: ["You can have strong faith and still feel anxious, low or stuck. Some people have been told to pray more. Others have had a therapist who treated their religion as the problem. Neither one helps much.", "Meryem offers faith-integrated Islamic counselling alongside practical therapy such as CBT and DBT skills. You decide how much faith comes into it. Some people want it at the centre, and some only want it understood."],
    reasons: { heading: "When people reach out", items: ["You've been told your anxiety is weak faith", "You want to talk about family pressure without your family being judged", "You're thinking about marriage, or your marriage is struggling", "You feel guilt or shame that won't lift", "Your own relationship with faith is changing", "You'd rather speak with a Muslim woman"] },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        { title: "What's weighing on you", body: "Starting with the anxiety, grief, stress or conflict, in your own words." },
        { title: "Faith, on your terms", body: "Looking at how your beliefs and values connect with what you're facing." },
        { title: "Skills you can use", body: "Practical ways to cope, set limits and talk things through." },
      ],
    },
    therapistIntro: "Meryem Ibrahim offers faith-integrated Islamic counselling and is accepting new clients.",
    faqs: [
      { question: "Do I have to be very religious?", answer: "No. You don't need to prove anything. Questions, doubts and mixed feelings are welcome." },
      { question: "Is this religious advice?", answer: "No. It's psychotherapy, not religious rulings. For those, you'd speak with a scholar or imam you trust." },
      { question: "What are Meryem's qualifications?", answer: "Meryem Ibrahim is a Registered Psychotherapist (Qualifying) with the College of Registered Psychotherapists of Ontario. Qualifying means she's registered and practising under clinical supervision." },
    ],
    reading: [
      { href: "/arabic-speaking-therapists-ontario", label: "Therapy in Arabic" },
      { href: "/anxiety-therapy-ottawa", label: "Anxiety therapy" },
      { href: "/immigrant-therapy-ontario", label: "Therapy for immigrants and newcomers" },
    ],
  },
  {
    slug: "anger-therapy-ontario",
    name: "Anger Therapy in Ontario",
    title: "Anger Therapy Online in Ontario | Valisen",
    metaDescription:
      "Online therapy for anger, irritability and short temper, for children, teens and adults anywhere in Ontario. In English or Mandarin. Free first phone call.",
    headline: "Therapy for anger in Ontario",
    subtext:
      "If you snap, then regret it, you can work on what happens in between. Online therapy for adults, teens and children from age 6, anywhere in Ontario.",
    topic: "anger",
    concernTags: [],
    therapistSlugs: ["rachel-chen"],
    searchRelease: "deferred",
    headings: { whatItIs: "What anger can be telling you", therapists: "Who you'll talk to" },
    whatItIs: ["Anger isn't bad. It tells you something feels unfair, scary or too much. It becomes a problem when it comes out bigger than you meant, or when you hold it in until it leaks out another way.", "Under anger there's often something harder to say, like hurt, shame, worry or exhaustion. In children, it can be the only way they have to show that something's wrong."],
    reasons: { heading: "When people reach out", items: ["You snap at people you love, then feel awful", "Small things set you off", "You stew for days and never say why", "Your child has meltdowns that seem to come from nowhere", "Someone has told you they're walking on eggshells", "You grew up around anger and you don't want to pass it on"] },
    focus: {
      heading: "What you can work on in sessions",
      items: [
        { title: "The early signs", body: "Learning what your body does before you blow, while there's still time to choose." },
        { title: "What's underneath", body: "Finding words for the hurt or worry that anger is covering." },
        { title: "Repair", body: "Saying sorry in a way that works, and asking for what you need sooner." },
      ],
    },
    therapistIntro: "Rachel Chen lists anger among the concerns she works with and is accepting new clients.",
    faqs: [
      { question: "Is this an anger management certificate or court program?", answer: "No. This is private therapy, not a court-ordered program. If you need a certificate or a specific program, check what's accepted before you book." },
      { question: "Can my child come for anger?", answer: "Yes, from age 6. You can have the free call on your own first and explain what you've been seeing." },
      { question: "What if I've hurt someone, or I'm afraid I might?", answer: "If anyone is in danger now, call 911. If you're worried about hurting someone, say so on the call so we can point you to the right support, which may be a specialized program." },
    ],
    reading: [
      { href: "/child-therapy-ottawa", label: "Therapy for children from age 6" },
      { href: "/relationship-counselling-ottawa", label: "Relationship counselling" },
      { href: "/stress-therapy-ottawa", label: "Stress and burnout therapy" },
    ],
  },
];

/** Therapists shown on a specialty page. */
export function therapistsForSpecialty(specialty: SpecialtyPageData): Therapist[] {
  if (specialty.therapistSlugs) {
    return getAcceptingTherapists().filter((therapist) => specialty.therapistSlugs!.includes(therapist.slug));
  }
  return specialty.population
    ? getTherapistsByPopulation(specialty.population)
    : getTherapistsByConcern(specialty.concernTags);
}

/** These pages are live only while someone on the team can take the client. */
export function isSpecialtyLive(specialty: SpecialtyPageData): boolean {
  return (!specialty.population && !specialty.therapistSlugs) || therapistsForSpecialty(specialty).length > 0;
}

export function getLiveSpecialties(): SpecialtyPageData[] {
  return SPECIALTIES.filter(isSpecialtyLive);
}

/** Specialties included in sitemap, shared navigation and related topic lists. */
export function getIndexableSpecialties(): SpecialtyPageData[] {
  return getLiveSpecialties().filter((specialty) => specialty.searchRelease !== "deferred");
}

export function getSpecialty(slug: SpecialtySlug) {
  return SPECIALTIES.find((specialty) => specialty.slug === slug);
}
