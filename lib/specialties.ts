import {
  COUPLES_PRICE_TEXT,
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
  | "adhd-therapy-ottawa";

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
      "Constant worry, racing thoughts and panic are hard to manage alone. Meet online with a therapist who works with anxiety, from anywhere in Ontario, starting with a free 20-minute consultation.",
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
    headline: "Depression therapy in Ottawa",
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
    headline: "Trauma therapy in Ottawa",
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
      "Grief doesn't follow a schedule, and you don't have to carry it by yourself. Talk with a therapist online from anywhere in Ontario, weeks or years after a loss. The first 20-minute call is free.",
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
    headline: "Stress and burnout therapy in Ottawa",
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
    headline: "Self-esteem therapy in Ottawa",
    subtext:
      "The way you talk to yourself shapes everything else. Work online with a therapist who can help you build a kinder, steadier relationship with yourself, starting with a free consultation.",
    topic: "self-esteem and self-worth",
    concernTags: ["self-esteem", "perfectionism-people-pleasing"],
    whatItIs: [
      "Low self-esteem is rarely about not being good enough. It's usually about messages you absorbed somewhere along the way that taught you to doubt yourself. Those messages can quietly run the show, affecting how you show up at work, in relationships, and in the choices you make about your own life.",
      "Therapy for self-esteem helps you notice those patterns, understand where they came from, and slowly build a different relationship with yourself. It's not about forced positivity. It's about clarity, self-respect, and learning to trust your own worth.",
    ],
    therapistIntro:
      "The therapist below lists self-esteem, perfectionism and people-pleasing among the concerns they work with, and is accepting new clients.",
    reading: [
      { href: "/resources/five-signs-of-perfectionism", label: "Five signs of perfectionism" },
      { href: "/faq/why-do-i-feel-lazy", label: "Why do I feel lazy, and so far behind everyone else?" },
      { href: "/faq/how-long-therapy", label: "How long does therapy take?" },
    ],
  },
  {
    slug: "relationship-counselling-ottawa",
    name: "Relationship Counselling in Ottawa",
    title: "Relationship & Couples Counselling in Ottawa | Valisen",
    metaDescription:
      "Online relationship counselling in Ottawa and across Ontario, for couples or on your own. See which therapists work with couples and book a free call.",
    headline: "Relationship and couples counselling in Ottawa",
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
    title: "Life Transitions Therapy in Ottawa & Online | Valisen",
    metaDescription:
      "Online therapy for big life changes in Ottawa and across Ontario: moving, career change, parenthood, separation or retirement. Book a free consultation.",
    headline: "Life transitions therapy in Ottawa",
    subtext:
      "Big changes, even good ones, can leave you unsteady. Talk it through online with a therapist who can help you find your footing. The first 20-minute call is free.",
    topic: "life transitions and change",
    concernTags: ["life-transitions", "cultural-adjustment"],
    whatItIs: [
      "Career changes, becoming a parent, moving cities, ending a relationship, grief, retirement: life transitions reshape who you are and how you see your future. Even transitions you chose can come with grief, anxiety, and a sense of being between two versions of yourself.",
      "Therapy during a transition gives you a space to process the change without judgment. Your therapist helps you make sense of what you're losing, what you're gaining, and how to step into the next chapter with more steadiness and clarity.",
    ],
    therapistIntro:
      "These therapists list life transitions or cultural adjustment among the concerns they work with and are accepting new clients.",
    reading: [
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
    headline: "ADHD therapy in Ottawa",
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
];

/** Therapists shown on a specialty page. */
export function therapistsForSpecialty(specialty: SpecialtyPageData): Therapist[] {
  return specialty.population
    ? getTherapistsByPopulation(specialty.population)
    : getTherapistsByConcern(specialty.concernTags);
}

/** Pages for an age group are live only while someone sees that group. */
export function isSpecialtyLive(specialty: SpecialtyPageData): boolean {
  return !specialty.population || therapistsForSpecialty(specialty).length > 0;
}

export function getLiveSpecialties(): SpecialtyPageData[] {
  return SPECIALTIES.filter(isSpecialtyLive);
}

export function getSpecialty(slug: SpecialtySlug) {
  return SPECIALTIES.find((specialty) => specialty.slug === slug);
}
