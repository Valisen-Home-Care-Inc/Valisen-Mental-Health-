import type { Dimension } from "@/lib/quiz";

export const CLINIC_JANE_BOOKING_URL =
  "https://valisenmentalhealth.janeapp.com/";
/** Clinic-wide range, including the planned lower-priced therapist. */
export const THERAPY_SESSION_PRICE_MINIMUM = 160;
export const THERAPY_SESSION_PRICE_MAXIMUM = 190;
/** Standard fee for active therapists other than Meryem Ibrahim. */
export const CURRENT_THERAPIST_SESSION_PRICE = 190;
export const MERYEM_IBRAHIM_SESSION_PRICE = 160;
export const THERAPY_SESSION_DURATION_MINUTES = 50;
/** Couples sessions, total for both partners. Clinic-confirmed December 20, 2026. */
export const COUPLES_SESSIONS = [
  { minutes: 50, price: 225 },
  { minutes: 75, price: 295 },
] as const;
/** The standard 50-minute couples fee, used on ads and check-in pages. */
export const COUPLES_SESSION_PRICE = COUPLES_SESSIONS[0].price;
/** "$225 for 50 minutes or $295 for 75 minutes" */
export const COUPLES_PRICE_TEXT = COUPLES_SESSIONS.map(
  (session) => `$${session.price} for ${session.minutes} minutes`,
).join(" or ");
export const CONSULTATION_PRICE = 0;
export const CONSULTATION_DURATION_MINUTES = 20;
export const THERAPY_PRICE_RANGE = `$${THERAPY_SESSION_PRICE_MINIMUM}–$${THERAPY_SESSION_PRICE_MAXIMUM} per ${THERAPY_SESSION_DURATION_MINUTES} minutes`;
export const SESSION_RATE = `$${CURRENT_THERAPIST_SESSION_PRICE} per ${THERAPY_SESSION_DURATION_MINUTES} minutes`;
export const MERYEM_IBRAHIM_SESSION_RATE = `$${MERYEM_IBRAHIM_SESSION_PRICE} per ${THERAPY_SESSION_DURATION_MINUTES} minutes`;
export const CONSULTATION_LABEL = `Free ${CONSULTATION_DURATION_MINUTES}-minute consultation`;

/* ────────────────────────────────────────────────────────────────────────
 * Matching metadata (used by lib/matching.ts)
 *
 * Every value here must be VERIFIED — i.e. directly supported by the
 * therapist's own profile content below (specialties, areasOfSupport, bio
 * pronouns). Never add a tag a therapist hasn't listed.
 * `lastVerifiedAt` records when the metadata was last checked against the
 * profile content in this file.
 * ──────────────────────────────────────────────────────────────────────── */

/** User-selectable concern areas. Each maps to verified therapist experience. */
export type ConcernTag =
  | "anxiety"
  | "depression"
  | "stress-burnout"
  | "relationship-challenges"
  | "couples-therapy"
  | "trauma"
  | "adhd"
  | "perfectionism-people-pleasing"
  | "self-esteem"
  | "addiction"
  | "cultural-adjustment"
  | "life-transitions"
  | "grief";

export type Population = "children-6-plus" | "teens" | "adults-18-plus" | "couples";

export type MatchingProfile = {
  /** Sourced from the pronouns used in the therapist's own bio text. */
  gender: "man" | "woman";
  /** Concern areas verifiably listed in this therapist's specialties/areas of support. */
  concernTags: ConcernTag[];
  /** Quiz dimensions this therapist verifiably works with. */
  dimensions: Dimension[];
  /** Who this therapist sees. Every current therapist sees adults. */
  populations: Population[];
  /** ISO date the metadata above was last verified against this profile. */
  lastVerifiedAt: string;
};

export type SupportArea = {
  title: string;
  description: string;
};

export type DetailItem = {
  label: string;
  value: string;
};

export type Therapist = {
  slug: string;
  name: string;
  credentials: string;
  /** Clinic-supplied college registration; string preserves leading zeroes. */
  registration?: { college: "CRPO" | "OCSWSSW"; number: string };
  credentialSummary: string;
  initials: string;
  availability: string;
  acceptingNewClients: boolean;
  profileUrl: string;
  consultationBookingUrl: string;
  usesClinicBookingFallback: boolean;
  janeStaffId?: string;
  consultationPrice: number;
  consultationDurationMinutes: number;
  consultationFormat: "Phone";
  therapySessionPriceMinimum: number;
  therapySessionPriceMaximum: number;
  therapySessionDurationMinutes: number;
  formats: Array<"Virtual" | "Telephone">;
  jurisdictions: string[];
  populationsServed: string[];
  approachStyles: Array<"Practical / structured" | "Reflective / exploratory">;
  rate: string;
  primaryConcerns: string;
  headline: string;
  cardStatement: string;
  specialties: string[];
  languages: string[];
  sessionTypes: string[];
  photo?: string;
  /** Small face-centred square crop for circular avatars (derived from `photo`). */
  avatar?: string;
  photoPosition?: string;
  carouselPhotoPosition?: string;
  featureLabel?: string;
  comingSoon?: boolean;
  /** Verified metadata consumed by the quiz matching engine. */
  matching: MatchingProfile;
  featuredHero: {
    badge: string;
    headline: string;
    description: string;
    secondaryLine?: string;
    ctaLabel: string;
  };
  intro: string[];
  areasOfSupport: SupportArea[];
  therapyStyle: {
    summary: string;
    paragraphs: string[];
    tags: string[];
  };
  credentialsList: DetailItem[];
  logistics: DetailItem[];
  languageSection?: {
    eyebrow: string;
    heading: string;
    mandarinHeading: string;
    paragraphs: string[];
  };
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
};

function standardLogistics(
  sessionFormat = "Virtual therapy available across Ontario",
  provinceEligibility = "Ontario residents",
  sessionRate = SESSION_RATE,
): DetailItem[] {
  return [
    { label: "Session Fee", value: sessionRate },
    {
      label: "Free Consultation",
      value: `Free ${CONSULTATION_DURATION_MINUTES}-minute phone call. Request it online or call Valisen if you need help choosing a therapist`,
    },
    { label: "Session Format", value: sessionFormat },
    { label: "Session Length", value: `${THERAPY_SESSION_DURATION_MINUTES} minutes` },
    { label: "Availability", value: "Accepting new clients" },
    { label: "Receipts", value: "Receipts provided for insurance reimbursement where applicable" },
    { label: "Next Step", value: "Use the button below to request your free consultation." },
    { label: "Province Eligibility", value: provinceEligibility },
  ];
}

/** The clinic's chosen order, used everywhere the team is listed. */
const THERAPIST_DISPLAY_ORDER = [
  "rachel-chen",
  "salima-chehardine",
  "ryann-simpson",
  "tim-kahtava",
  "dayong-quan",
  "meryem-ibrahim",
];

export const therapists: Therapist[] = [
  {
    slug: "dayong-quan",
    name: "Dayong Quan",
    registration: { college: "CRPO", number: "13374" },
    credentials: "Registered Psychotherapist, MACP",
    credentialSummary: "Registered Psychotherapist",
    initials: "DQ",
    photo: "/dayong-quan.jpg",
    avatar: "/avatars/dayong-quan.jpg",
    comingSoon: false,
    availability: "Accepting new clients",
    acceptingNewClients: true,
    profileUrl: "/therapists/dayong-quan",
    consultationBookingUrl:
      "https://valisenmentalhealth.janeapp.com/#/staff_member/7",
    usesClinicBookingFallback: false,
    janeStaffId: "7",
    consultationPrice: CONSULTATION_PRICE,
    consultationDurationMinutes: CONSULTATION_DURATION_MINUTES,
    consultationFormat: "Phone",
    therapySessionPriceMinimum: CURRENT_THERAPIST_SESSION_PRICE,
    therapySessionPriceMaximum: CURRENT_THERAPIST_SESSION_PRICE,
    therapySessionDurationMinutes: THERAPY_SESSION_DURATION_MINUTES,
    formats: ["Virtual"],
    jurisdictions: ["Ontario"],
    populationsServed: ["Individual adults (18+)"],
    approachStyles: ["Practical / structured", "Reflective / exploratory"],
    matching: {
      gender: "man",
      concernTags: [
        "anxiety",
        "depression",
        "stress-burnout",
        "addiction",
        "cultural-adjustment",
        "life-transitions",
      ],
      dimensions: ["worry", "mood", "stress"],
      populations: ["adults-18-plus"],
      lastVerifiedAt: "2026-07-16",
    },
    rate: SESSION_RATE,
    primaryConcerns: "Anxiety, Stress, Life Transitions, and Cultural Adjustment",
    headline:
      "Mandarin and English Therapy for Anxiety, Stress, Life Transitions, Addiction, and Cultural Adjustment",
    cardStatement:
      "Dayong provides therapy in English and Mandarin, supporting clients with anxiety, stress, depression, addiction-related concerns, cultural adjustment, and life transitions. His background includes counselling psychology, addiction and mental health, autism and behaviour science, and extensive mindfulness and meditation experience.",
    specialties: [
      "Anxiety",
      "Depression",
      "Stress and burnout",
      "Addiction and mental health",
      "Mindfulness-based therapy",
      "Life transitions",
      "Cultural adjustment",
      "Behavioural concerns",
    ],
    languages: ["English", "Mandarin"],
    sessionTypes: ["Virtual therapy", "Ontario"],
    featureLabel: "Mandarin-speaking therapist",
    featuredHero: {
      badge: "Mandarin-speaking therapist",
      headline: "Mandarin and English Therapy for Anxiety, Stress, and Life Transitions",
      description:
        "Therapy available in English and Mandarin for adults navigating anxiety, burnout, addiction-related concerns, cultural adjustment, and major transitions.",
      secondaryLine: "提供普通话心理咨询服务",
      ctaLabel: "View Mandarin therapist profile",
    },
    intro: [
      "Many clients seek therapy when stress, emotional pressure, cultural adjustment, or major life changes become difficult to manage alone.",
      "Dayong works with adults navigating anxiety, depression, burnout, addiction-related concerns, and life transitions, with therapy available in both English and Mandarin.",
      "His clinical background includes counselling psychology, addiction and mental health, behaviour science, and community mental health support.",
    ],
    areasOfSupport: [
      {
        title: "Anxiety",
        description:
          "Support for worry, tension, overthinking, panic, and patterns that make daily life feel harder to manage.",
      },
      {
        title: "Depression",
        description:
          "Therapy for low mood, emotional heaviness, loss of motivation, and difficulty reconnecting with routines or relationships.",
      },
      {
        title: "Stress and Burnout",
        description:
          "Support for exhaustion, pressure, work strain, and the feeling that your usual coping strategies are no longer enough.",
      },
      {
        title: "Addiction and Mental Health",
        description:
          "Therapy for addiction-related concerns, emotional regulation, stress, and the mental health patterns that can sit underneath substance use.",
      },
      {
        title: "Mindfulness-Based Therapy",
        description:
          "Mindfulness-informed support shaped by more than 10 years of mindfulness experience and more than 20 years of meditation practice.",
      },
      {
        title: "Life Transitions",
        description:
          "Support through relocation, study, work changes, family pressure, identity shifts, and major decisions.",
      },
      {
        title: "Cultural Adjustment",
        description:
          "Therapy for immigration stress, cultural expectations, language transitions, family roles, and belonging.",
      },
      {
        title: "Behavioural Concerns",
        description:
          "Support informed by autism and behaviour science training, including practical attention to behaviour patterns and change.",
      },
    ],
    therapyStyle: {
      summary: "Calm, reflective, grounded, and practical.",
      paragraphs: [
        "Dayong's approach is calm, reflective, and grounded. He integrates counselling skills, mindfulness-informed support, and practical therapeutic strategies to help clients better understand their patterns, manage stress, and move forward with more clarity.",
        "Clients who prefer a thoughtful, steady pace may appreciate his focus on awareness, emotional regulation, and practical change.",
      ],
      tags: ["Mindfulness-informed", "Counselling psychology", "Addictions support", "Behaviour science"],
    },
    credentialsList: [
      { label: "Registration", value: "Registered Psychotherapist" },
      { label: "Degree", value: "Master of Arts in Counseling Psychology, Yorkville University" },
      { label: "Graduate Certificate", value: "Addictions and Mental Health with Honours, Humber College" },
      { label: "Graduate Certificate", value: "Autism and Behaviour Science, St. Clair College" },
      { label: "Graduate Degree", value: "Master of Science in Psychology, East China Normal University" },
      { label: "Additional Qualification", value: "Professional Qualification for Counselling in China" },
      { label: "Clinical Background", value: "Private, EAP, and community mental health psychotherapy experience" },
    ],
    logistics: standardLogistics(),
    languageSection: {
      eyebrow: "Therapy available in English and Mandarin",
      heading: "Mandarin-Speaking Therapist in Ontario",
      mandarinHeading: "提供普通话心理咨询服务",
      paragraphs: [
        "Dayong offers therapy in both English and Mandarin for clients navigating stress, anxiety, depression, addiction-related concerns, cultural adjustment, family expectations, and major life transitions.",
        "For Mandarin-speaking clients, therapy in Mandarin can make it easier to describe emotional pressure, family dynamics, migration stress, and personal concerns without translating every detail first.",
      ],
    },
    seo: {
      title: "Dayong Quan, RP | Mandarin-Speaking Therapist in Ontario",
      description:
        `Registered Psychotherapist offering online therapy in Mandarin and English for anxiety, stress, depression and cultural adjustment. ${SESSION_RATE}.`,
      keywords: [
        "Mandarin-speaking therapist Ontario",
        "Chinese therapist Ontario",
        "Mandarin therapy Ontario",
        "Mandarin therapist for anxiety",
        "Mandarin therapist online Ontario",
      ],
    },
  },
  {
    slug: "meryem-ibrahim",
    name: "Meryem Ibrahim",
    registration: { college: "CRPO", number: "21069" },
    credentials: "Registered Psychotherapist (Qualifying)",
    credentialSummary: "Registered Psychotherapist (Qualifying)",
    initials: "MI",
    photo: "/meryem-ibrahim.jpg",
    avatar: "/avatars/meryem-ibrahim.jpg",
    comingSoon: false,
    availability: "Accepting new clients",
    acceptingNewClients: true,
    profileUrl: "/therapists/meryem-ibrahim",
    consultationBookingUrl:
      "https://valisenmentalhealth.janeapp.com/#/staff_member/9",
    usesClinicBookingFallback: false,
    janeStaffId: "9",
    consultationPrice: CONSULTATION_PRICE,
    consultationDurationMinutes: CONSULTATION_DURATION_MINUTES,
    consultationFormat: "Phone",
    therapySessionPriceMinimum: MERYEM_IBRAHIM_SESSION_PRICE,
    therapySessionPriceMaximum: MERYEM_IBRAHIM_SESSION_PRICE,
    therapySessionDurationMinutes: THERAPY_SESSION_DURATION_MINUTES,
    formats: ["Virtual"],
    jurisdictions: ["Ontario"],
    populationsServed: ["Individual adults (18+)", "Couples"],
    approachStyles: ["Practical / structured", "Reflective / exploratory"],
    matching: {
      gender: "woman",
      concernTags: [
        "anxiety",
        "depression",
        "trauma",
        "stress-burnout",
        "grief",
        "relationship-challenges",
        "life-transitions",
        "cultural-adjustment",
      ],
      dimensions: ["worry", "mood", "stress", "relationships"],
      populations: ["adults-18-plus"],
      lastVerifiedAt: "2026-07-29",
    },
    rate: MERYEM_IBRAHIM_SESSION_RATE,
    primaryConcerns:
      "Anxiety, Depression, Trauma, Stress, Grief, Relationship Challenges, and Life Transitions",
    headline:
      "Compassionate, Culturally Responsive Therapy in English and Arabic",
    cardStatement:
      "Meryem is a Registered Psychotherapist (Qualifying) who works with adults experiencing anxiety, depression, trauma, stress, grief, relationship challenges, and life transitions. She offers a compassionate, non-judgmental space and provides psychotherapy in English and Arabic.",
    specialties: [
      "Anxiety",
      "Depression",
      "Trauma",
      "Stress and burnout",
      "Grief",
      "Relationship challenges",
      "Couples and marriage counselling",
      "Faith-integrated Islamic counselling",
      "Life transitions",
      "Culturally responsive therapy",
    ],
    languages: ["English", "Arabic"],
    sessionTypes: ["Virtual therapy", "Ontario"],
    featureLabel: "Arabic-speaking therapist",
    featuredHero: {
      badge: "Therapy in English and Arabic",
      headline:
        "Compassionate Therapy for Anxiety, Trauma, Grief, and Life Transitions",
      description:
        "Culturally responsive therapy in English and Arabic for adults navigating anxiety, depression, trauma, stress, grief, relationship challenges, and major life changes.",
      ctaLabel: "View Meryem's profile",
    },
    intro: [
      "Meryem believes healing begins when people feel safe, heard, and genuinely understood. Her goal is to provide a compassionate, non-judgmental space where clients can explore their experiences, gain insight, and move toward meaningful change at their own pace.",
      "She works with adults experiencing anxiety, depression, trauma, stress, grief, relationship challenges, and life transitions. Her approach is grounded in Cognitive Behavioural Therapy (CBT), Dialectical Behaviour Therapy (DBT), solution-focused therapy, and trauma-informed, culturally responsive care.",
      "Meryem has experience working with diverse communities, including immigrants and refugees, and understands the impact culture, identity, faith, and life experiences can have on mental health. Arabic is her first language, and she provides psychotherapy in both Arabic and English.",
      "Together, Meryem and her clients work to understand emotions, identify unhelpful patterns, strengthen coping skills, and build resilience. She welcomes adults who feel overwhelmed, stuck, or simply want a supportive place to reflect and grow.",
    ],
    areasOfSupport: [
      {
        title: "Anxiety",
        description:
          "Support for worry, overthinking, tension, overwhelm, and patterns that make it difficult to feel settled.",
      },
      {
        title: "Depression",
        description:
          "Therapy for low mood, disconnection, reduced motivation, and the emotional weight that can make daily life harder.",
      },
      {
        title: "Trauma",
        description:
          "Trauma-informed care that prioritizes safety, choice, pacing, and a compassionate understanding of how past experiences affect the present.",
      },
      {
        title: "Stress",
        description:
          "Practical and reflective support for pressure, emotional exhaustion, coping difficulties, and feeling overwhelmed.",
      },
      {
        title: "Grief",
        description:
          "A non-judgmental space to process loss, changing roles, and the emotions that can accompany grief.",
      },
      {
        title: "Relationship Challenges",
        description:
          "Support for adults navigating communication concerns, recurring patterns, boundaries, and relationship stress.",
      },
      {
        title: "Life Transitions",
        description:
          "Therapy through changes in identity, relationships, work, family roles, migration, and other significant life experiences.",
      },
      {
        title: "Cultural Adjustment",
        description:
          "Culturally responsive support that recognizes the influence of culture, identity, faith, immigration, and refugee experiences on mental health.",
      },
    ],
    therapyStyle: {
      summary:
        "Compassionate, non-judgmental, collaborative, and culturally responsive.",
      paragraphs: [
        "Meryem tailors therapy to each client's needs, strengths, values, and goals. Her work draws from CBT, DBT, solution-focused therapy, and trauma-informed care while respecting the pace at which each person feels ready to work.",
        "Sessions can focus on understanding emotions, identifying unhelpful patterns, strengthening coping skills, and building resilience. Meryem aims to create a space where clients feel heard and can express themselves comfortably in English or Arabic.",
      ],
      tags: [
        "CBT",
        "DBT",
        "Solution-focused therapy",
        "Trauma-informed",
        "Culturally responsive",
      ],
    },
    credentialsList: [
      {
        label: "Registration",
        value: "Registered Psychotherapist (Qualifying)",
      },
      { label: "Client Population", value: "Individual adults (18+) and couples" },
      { label: "Languages", value: "English and Arabic" },
      {
        label: "Approaches",
        value:
          "CBT, DBT, solution-focused therapy, trauma-informed care, and culturally responsive care",
      },
    ],
    logistics: standardLogistics(
      "Virtual therapy available across Ontario",
      "Ontario residents",
      MERYEM_IBRAHIM_SESSION_RATE,
    ),
    seo: {
      title: "Meryem Ibrahim, RP (Qualifying) | Arabic-Speaking Therapist",
      description:
        `Online therapy in Arabic and English for anxiety, depression, trauma, grief and relationships, across Ontario. ${MERYEM_IBRAHIM_SESSION_RATE}.`,
      keywords: [
        "Arabic-speaking therapist Ontario",
        "Arabic therapy Ontario",
        "Registered Psychotherapist Qualifying Ontario",
        "trauma-informed therapist Ontario",
        "culturally responsive therapy Ontario",
        "virtual therapy in Arabic",
      ],
    },
  },
  {
    slug: "tim-kahtava",
    name: "Tim Kahtava",
    registration: { college: "CRPO", number: "005895" },
    credentials: "Registered Psychotherapist",
    credentialSummary: "Registered Psychotherapist",
    initials: "TK",
    photo: "/tim-kahtava.jpg",
    avatar: "/avatars/tim-kahtava.jpg",
    carouselPhotoPosition: "center -10px",
    availability: "Accepting new clients",
    acceptingNewClients: true,
    profileUrl: "/therapists/tim-kahtava",
    consultationBookingUrl:
      "https://valisenmentalhealth.janeapp.com/#/staff_member/5",
    usesClinicBookingFallback: false,
    janeStaffId: "5",
    consultationPrice: CONSULTATION_PRICE,
    consultationDurationMinutes: CONSULTATION_DURATION_MINUTES,
    consultationFormat: "Phone",
    therapySessionPriceMinimum: CURRENT_THERAPIST_SESSION_PRICE,
    therapySessionPriceMaximum: CURRENT_THERAPIST_SESSION_PRICE,
    therapySessionDurationMinutes: THERAPY_SESSION_DURATION_MINUTES,
    formats: ["Virtual"],
    jurisdictions: ["Ontario"],
    populationsServed: ["Individuals", "Couples", "Families"],
    approachStyles: ["Practical / structured"],
    matching: {
      gender: "man",
      concernTags: [
        "anxiety",
        "depression",
        "trauma",
        "couples-therapy",
        "relationship-challenges",
        "stress-burnout",
        "life-transitions",
        "grief",
      ],
      dimensions: ["worry", "mood", "stress", "relationships"],
      populations: ["adults-18-plus", "couples"],
      lastVerifiedAt: "2026-07-16",
    },
    rate: SESSION_RATE,
    primaryConcerns: "Anxiety, Depression, Trauma, Couples, and Family Support",
    headline:
      "Experienced Therapy for Individuals, Couples, and Families Using Practical CBT, DBT, EMDR, and Solution-Focused Strategies",
    cardStatement:
      "Tim is a Registered Psychotherapist with over 20 years of experience supporting individuals, couples, and families. His approach is practical, collaborative, and focused on helping clients build emotional resilience and workable coping strategies.",
    specialties: [
      "Anxiety",
      "Depression",
      "Trauma",
      "Emotional resilience",
      "Couples therapy",
      "Family therapy",
      "Life transitions",
      "Practical coping skills",
    ],
    languages: ["English"],
    sessionTypes: ["Virtual therapy", "Ontario"],
    featuredHero: {
      badge: "20+ years experience",
      headline: "Practical Therapy for Individuals, Couples, and Families",
      description:
        "Support for anxiety, depression, trauma, emotional resilience, family concerns, and life transitions using practical therapeutic strategies.",
      ctaLabel: "View Tim's profile",
    },
    intro: [
      "Therapy can be especially useful when old coping patterns stop working or when stress, conflict, grief, or emotional pain begins to interfere with daily life.",
      "Tim works collaboratively with clients to clarify goals, build practical skills, and support meaningful change.",
      "He brings more than 20 years of experience supporting individuals, couples, and families, including extensive virtual therapy and EAP-related counselling experience.",
    ],
    areasOfSupport: [
      {
        title: "Anxiety",
        description:
          "Support for worry, panic, rumination, stress responses, and the habits that can keep anxiety active.",
      },
      {
        title: "Depression",
        description:
          "Therapy for low mood, loss of motivation, isolation, and rebuilding routines that support emotional resilience.",
      },
      {
        title: "Trauma",
        description:
          "Support informed by EMDR and practical stabilization strategies for clients processing difficult experiences.",
      },
      {
        title: "Emotional Resilience",
        description:
          "Work on emotional regulation, coping skills, self-understanding, and steadier responses to stress.",
      },
      {
        title: "Couples Therapy",
        description:
          "Support for communication, conflict, relationship stress, and practical steps toward healthier interaction.",
      },
      {
        title: "Family Therapy",
        description:
          "Therapy for family communication, transitions, relational strain, and shared stressors.",
      },
      {
        title: "Life Transitions",
        description:
          "Support through change, uncertainty, grief, identity shifts, and new responsibilities.",
      },
      {
        title: "Virtual Therapy",
        description:
          "Experienced online therapy support for clients who prefer or require virtual sessions.",
      },
    ],
    therapyStyle: {
      summary: "Approachable, practical, collaborative, and skills-focused.",
      paragraphs: [
        "Tim's style is approachable, practical, and collaborative. He draws from CBT, DBT, EMDR, and solution-focused approaches to help clients develop strategies they can use beyond the therapy room.",
        "Sessions are goal-aware without feeling rigid, with attention to both immediate coping and longer-term change.",
      ],
      tags: ["CBT", "DBT", "EMDR", "Solution-focused therapy"],
    },
    credentialsList: [
      { label: "Registration", value: "Registered Psychotherapist in Ontario" },
      { label: "Experience", value: "20+ years supporting individuals, couples, and families" },
      { label: "Clinical Background", value: "Private psychotherapy experience from 2020 to present" },
      { label: "Prior Role", value: "Former director and therapist with Northshore Counselling Centre, 1997 to 2020" },
      { label: "Training", value: "CBT Practitioner course certificate, 2023" },
      { label: "Approaches", value: "CBT, DBT, EMDR, and solution-focused therapy" },
      { label: "Education", value: "Master of Divinity; BA in Psychology" },
    ],
    logistics: standardLogistics(),
    seo: {
      title: "Tim Kahtava, RP | Online Psychotherapist in Ontario",
      description:
        `Registered Psychotherapist with 20+ years of experience helping individuals and couples using CBT, DBT, EMDR and solution-focused therapy. ${SESSION_RATE}.`,
      keywords: [
        "Registered Psychotherapist Ontario",
        "CBT therapist Ontario",
        "DBT therapist Ontario",
        "EMDR therapist Ontario",
        "virtual therapy Ontario",
      ],
    },
  },
  {
    slug: "ryann-simpson",
    name: "Ryann Simpson",
    registration: { college: "OCSWSSW", number: "846418" },
    credentials: "Registered Social Worker (RSW)",
    credentialSummary: "Registered Social Worker",
    initials: "RS",
    photo: "/ryann-simpson.jpg",
    avatar: "/avatars/ryann-simpson.jpg",
    comingSoon: false,
    availability: "Accepting new clients",
    acceptingNewClients: true,
    profileUrl: "/therapists/ryann-simpson",
    consultationBookingUrl:
      "https://valisenmentalhealth.janeapp.com/#/staff_member/8",
    usesClinicBookingFallback: false,
    janeStaffId: "8",
    consultationPrice: CONSULTATION_PRICE,
    consultationDurationMinutes: CONSULTATION_DURATION_MINUTES,
    consultationFormat: "Phone",
    therapySessionPriceMinimum: CURRENT_THERAPIST_SESSION_PRICE,
    therapySessionPriceMaximum: CURRENT_THERAPIST_SESSION_PRICE,
    therapySessionDurationMinutes: THERAPY_SESSION_DURATION_MINUTES,
    formats: ["Virtual", "Telephone"],
    jurisdictions: ["Ontario", "Saskatchewan"],
    populationsServed: ["Individual adults (18+)", "Couples"],
    approachStyles: ["Practical / structured", "Reflective / exploratory"],
    matching: {
      gender: "woman",
      concernTags: [
        "anxiety",
        "relationship-challenges",
        "couples-therapy",
        "perfectionism-people-pleasing",
        "adhd",
        "self-esteem",
        "stress-burnout",
        "life-transitions",
      ],
      dimensions: ["worry", "stress", "relationships"],
      populations: ["adults-18-plus", "couples"],
      lastVerifiedAt: "2026-07-16",
    },
    rate: SESSION_RATE,
    primaryConcerns: "Anxiety, Perfectionism, People-Pleasing, ADHD, and Self-Esteem",
    headline:
      "Virtual and Telephone Therapy for Anxiety, Perfectionism, People-Pleasing, ADHD, and Self-Esteem",
    cardStatement:
      "Ryann is a Registered Social Worker offering virtual and telephone therapy to individual adults and couples in Ontario and Saskatchewan. She works with clients navigating anxiety, OCD, relationship challenges, people-pleasing, perfectionism, ADHD, self-esteem concerns, and major life transitions, with a focus on real insight, practical tools, and understanding the patterns that shape you.",
    specialties: [
      "Anxiety",
      "OCD",
      "Relationship challenges",
      "People-pleasing",
      "Perfectionism",
      "ADHD",
      "Self-esteem",
      "Life transitions",
      "Stress and burnout",
    ],
    languages: ["English"],
    sessionTypes: ["Virtual therapy", "Telephone therapy", "Ontario and Saskatchewan"],
    featuredHero: {
      badge: "Anxiety, ADHD and perfectionism",
      headline: "Therapy for Anxiety, Perfectionism, People-Pleasing, and ADHD",
      description:
        "Virtual and telephone therapy in Ontario and Saskatchewan for individual adults and couples navigating anxiety, perfectionism, people-pleasing, ADHD, self-esteem, and major life transitions.",
      ctaLabel: "View Ryann's profile",
    },
    intro: [
      "Ryann Simpson is a Registered Social Worker (RSW) who offers virtual and telephone therapy to individual adults (18+) and couples in Ontario and Saskatchewan. She's drawn to exploring how we process, what shapes us, and the behavioural patterns that quietly run the show — approaching each client with curiosity and a genuine desire to understand what resonates for them.",
      "Ryann believes therapy should offer more than a good listener — it should provide real insight, tools, and strategies you can actually use. Many of the clients she works with want a connection that feels right, and to leave sessions with something tangible: understanding why a pattern keeps repeating, or a clear next step toward where they want to be.",
      "She often works with people who describe themselves as self-aware, intuitive, intellectual, and emotionally attuned — people who may seem to have things together on the outside while struggling internally with anxiety, overwhelm, and self-criticism, and who want to understand what's really shaping their habits, decisions, and relationships.",
    ],
    areasOfSupport: [
      {
        title: "Obsessive-Compulsive Disorder (OCD)",
        description: "Support for people navigating obsessive-compulsive disorder (OCD).",
      },
      {
        title: "Anxiety",
        description:
          "Support for anxiety and overwhelm, including the internal struggle that can sit underneath a put-together exterior.",
      },
      {
        title: "Relationship Challenges",
        description:
          "Support for individuals and couples working through relationship patterns and communication difficulties.",
      },
      {
        title: "People-Pleasing",
        description:
          "Understanding the patterns behind people-pleasing and learning to build relationships that feel more authentic.",
      },
      {
        title: "Perfectionism",
        description:
          "Support for perfectionism and the self-criticism that often comes with it.",
      },
      {
        title: "ADHD",
        description:
          "Support for ADHD and the day-to-day patterns it shapes, including executive functioning.",
      },
      {
        title: "Self-Esteem",
        description:
          "Building a steadier, more self-aware relationship with yourself.",
      },
      {
        title: "Life Transitions",
        description:
          "Support through major life transitions and the uncertainty that can come with change.",
      },
      {
        title: "Stress and Burnout",
        description:
          "Support for stress and burnout, and rebuilding sustainable ways of coping.",
      },
      {
        title: "Boundaries and Communication",
        description:
          "Developing boundaries and communication skills that support healthier relationships.",
      },
      {
        title: "Executive Functioning and Overthinking",
        description:
          "Practical support for executive functioning difficulties and patterns of overthinking.",
      },
    ],
    therapyStyle: {
      summary: "Curious, insight-driven, and focused on what resonates for you.",
      paragraphs: [
        "Ryann approaches clients with curiosity, a desire to understand, and a focus on what resonates for them. She believes therapy should offer more than a good listener — it should also provide real insight, tools, and strategies you can work with.",
        "Clients often want a connection that feels right, and to be able to take something away — whether that's understanding why you keep repeating the same pattern, or learning how to take tangible steps toward where you want to be. She often works with deep thinkers and feelers, including those who consider themselves highly sensitive persons.",
      ],
      tags: ["Insight-focused", "Curiosity-driven", "Individual and couples therapy", "Works with HSPs and deep feelers"],
    },
    credentialsList: [
      { label: "Registration", value: "Registered Social Worker (RSW)" },
      { label: "Client Population", value: "Individual adults (18+) and couples" },
    ],
    logistics: standardLogistics(
      "Virtual and telephone therapy available across Ontario and Saskatchewan",
      "Ontario and Saskatchewan residents",
    ),
    seo: {
      title: "Ryann Simpson, RSW | Online Therapist in Ontario",
      description:
        `Registered Social Worker helping adults and couples with anxiety, perfectionism, people-pleasing, ADHD and self-esteem. ${SESSION_RATE}.`,
      keywords: [
        "RSW therapist Ontario",
        "RSW therapist Saskatchewan",
        "ADHD therapist Ontario",
        "perfectionism therapy Ontario",
        "people pleasing therapy Ontario",
        "highly sensitive person therapist Ontario",
        "telephone therapy Ontario",
      ],
    },
  },
  {
    slug: "salima-chehardine",
    name: "Salima Chehardine",
    registration: { college: "OCSWSSW", number: "836718" },
    credentials: "Registered Social Worker (RSW), MSW",
    credentialSummary: "Registered Social Worker",
    initials: "SC",
    photo: "/salima-chehardine.jpg",
    avatar: "/avatars/salima-chehardine.jpg",
    comingSoon: false,
    availability: "Accepting new clients",
    acceptingNewClients: true,
    profileUrl: "/therapists/salima-chehardine",
    consultationBookingUrl:
      "https://valisenmentalhealth.janeapp.com/#/staff_member/10",
    usesClinicBookingFallback: false,
    janeStaffId: "10",
    consultationPrice: CONSULTATION_PRICE,
    consultationDurationMinutes: CONSULTATION_DURATION_MINUTES,
    consultationFormat: "Phone",
    therapySessionPriceMinimum: CURRENT_THERAPIST_SESSION_PRICE,
    therapySessionPriceMaximum: CURRENT_THERAPIST_SESSION_PRICE,
    therapySessionDurationMinutes: THERAPY_SESSION_DURATION_MINUTES,
    formats: ["Virtual"],
    jurisdictions: ["Ontario"],
    populationsServed: ["Individual adults (18+)"],
    approachStyles: ["Practical / structured", "Reflective / exploratory"],
    matching: {
      gender: "woman",
      concernTags: [
        "anxiety",
        "depression",
        "trauma",
        "grief",
        "relationship-challenges",
        "stress-burnout",
      ],
      dimensions: ["worry", "mood", "stress", "relationships"],
      populations: ["adults-18-plus"],
      lastVerifiedAt: "2026-12-10",
    },
    rate: SESSION_RATE,
    primaryConcerns:
      "Anxiety, Depression, Grief, Trauma and PTSD, Relationship Issues, and Work Burnout",
    headline:
      "Therapy in English, Arabic, and French for Anxiety, Depression, Grief, Trauma, and Life's Challenges",
    cardStatement:
      "Salima is a Registered Social Worker with over 10 years of experience, offering therapy in English, Arabic, and French. She supports adults through life challenges, depression, anxiety, grief, relationship issues, work burnout, and PTSD, drawing on approaches that include CBT, DBT, ACT, and trauma-informed care.",
    specialties: [
      "Anxiety",
      "Depression",
      "Grief",
      "Trauma and PTSD",
      "Relationship issues",
      "Work burnout",
      "Life challenges",
      "Spiritual and culturally responsive therapy",
    ],
    languages: ["English", "Arabic", "French"],
    sessionTypes: ["Virtual therapy", "Ontario"],
    featureLabel: "English, Arabic, and French",
    featuredHero: {
      badge: "Therapy in English, Arabic, and French",
      headline:
        "Supportive Therapy for Anxiety, Depression, Grief, and Life's Challenges",
      description:
        "Therapy in English, Arabic, and French for adults navigating anxiety, depression, grief, relationship issues, work burnout, and PTSD.",
      ctaLabel: "View Salima's profile",
    },
    intro: [
      "Salima Chehardine is a Registered Social Worker (RSW) with over 10 years of experience in mental health. She is fluent in English, Arabic, and French, and offers therapy in all three languages.",
      "Salima provides mental and emotional support to people going through life challenges, depression, anxiety, grief, relationship issues, work burnout, and PTSD. Her experience includes supporting individuals, families, older adults, and teens; at Valisen, she offers individual therapy for adults.",
      "She earned her Master of Social Work (MSW) from Dalhousie University and her Bachelor of Social Work (BSW) from the University of Manitoba.",
    ],
    areasOfSupport: [
      {
        title: "Anxiety",
        description:
          "Support for worry, overwhelm, and the anxious patterns that can make everyday life harder to manage.",
      },
      {
        title: "Depression",
        description:
          "Therapy for low mood, low motivation, and the emotional heaviness that can come with depression.",
      },
      {
        title: "Grief",
        description:
          "A supportive space to process loss and the changes and emotions that come with it.",
      },
      {
        title: "Trauma and PTSD",
        description:
          "Trauma-informed care for people living with PTSD and the lasting effects of difficult experiences.",
      },
      {
        title: "Relationship Issues",
        description:
          "Support for adults working through relationship difficulties, communication, and recurring patterns.",
      },
      {
        title: "Work Burnout",
        description:
          "Support for exhaustion and work stress, and for rebuilding sustainable ways of coping.",
      },
      {
        title: "Life Challenges",
        description:
          "Support through difficult seasons of life, when your usual ways of coping no longer feel like enough.",
      },
      {
        title: "Spiritual and Culturally Responsive Therapy",
        description:
          "Therapy that makes room for faith, spirituality, culture, and identity, in English, Arabic, or French.",
      },
    ],
    therapyStyle: {
      summary: "Collaborative, reflective, and grounded in a range of therapeutic approaches.",
      paragraphs: [
        "Salima believes therapy is both a science and an art — a collaborative journey that provides space for exploration, reflection, healing, and personal growth. Her goal is to help clients build resilience, gain insight, and create meaningful, lasting change in their lives.",
        "She draws on diverse therapeutic modalities, including person-centred therapy, Cognitive Behavioural Therapy (CBT), Dialectical Behaviour Therapy (DBT), Acceptance and Commitment Therapy (ACT), Solution-Focused Therapy (SFT), Emotion-Focused Therapy (EFT), Narrative Therapy, spiritual and culturally responsive therapy, and a trauma-informed care approach.",
      ],
      tags: [
        "Person-centred",
        "CBT",
        "DBT",
        "ACT",
        "Solution-focused",
        "EFT",
        "Narrative therapy",
        "Trauma-informed",
      ],
    },
    credentialsList: [
      { label: "Registration", value: "Registered Social Worker (RSW)" },
      { label: "Experience", value: "Over 10 years as a mental health social worker" },
      { label: "Graduate Degree", value: "Master of Social Work (MSW), Dalhousie University" },
      { label: "Undergraduate Degree", value: "Bachelor of Social Work (BSW), University of Manitoba" },
      { label: "Languages", value: "English, Arabic, and French" },
      { label: "Client Population", value: "Individual adults (18+)" },
      {
        label: "Approaches",
        value:
          "Person-centred therapy, CBT, DBT, ACT, SFT, EFT, Narrative Therapy, spiritual and culturally responsive therapy, and trauma-informed care",
      },
    ],
    logistics: standardLogistics(),
    seo: {
      title: "Salima Chehardine, RSW | Arabic & French-Speaking Therapist",
      description:
        `Online therapy in French, Arabic and English for anxiety, depression, grief, trauma and burnout, across Ontario. ${SESSION_RATE}.`,
      keywords: [
        "Arabic-speaking therapist Ontario",
        "French-speaking therapist Ontario",
        "Arabic social worker Ontario",
        "RSW therapist Ontario",
        "virtual therapy in Arabic",
        "virtual therapy in French",
        "grief counselling Ontario",
      ],
    },
  },
  {
    // Profile written from Rachel's own description (December 20, 2026) and her
    // public Psychology Today listing. Fee confirmed by the clinic the same day.
    slug: "rachel-chen",
    name: "Rachel Chen",
    registration: { college: "CRPO", number: "19140" },
    credentials: "Registered Psychotherapist, MEd",
    credentialSummary: "Registered Psychotherapist",
    initials: "RC",
    photo: "/rachel-chen.jpg",
    avatar: "/avatars/rachel-chen.jpg",
    comingSoon: false,
    availability: "Accepting new clients",
    acceptingNewClients: true,
    profileUrl: "/therapists/rachel-chen",
    // Not on Jane yet, so this opens the clinic's Jane home page.
    consultationBookingUrl: CLINIC_JANE_BOOKING_URL,
    usesClinicBookingFallback: true,
    consultationPrice: CONSULTATION_PRICE,
    consultationDurationMinutes: CONSULTATION_DURATION_MINUTES,
    consultationFormat: "Phone",
    therapySessionPriceMinimum: CURRENT_THERAPIST_SESSION_PRICE,
    therapySessionPriceMaximum: CURRENT_THERAPIST_SESSION_PRICE,
    therapySessionDurationMinutes: THERAPY_SESSION_DURATION_MINUTES,
    formats: ["Virtual"],
    jurisdictions: ["Ontario"],
    populationsServed: ["Children (6+)", "Teens", "Individual adults (18+)", "Couples"],
    approachStyles: ["Practical / structured", "Reflective / exploratory"],
    matching: {
      gender: "woman",
      concernTags: [
        "anxiety",
        "depression",
        "adhd",
        "relationship-challenges",
        "couples-therapy",
        "self-esteem",
        "perfectionism-people-pleasing",
        "stress-burnout",
        "cultural-adjustment",
        "life-transitions",
      ],
      dimensions: ["worry", "mood", "stress", "relationships"],
      populations: ["children-6-plus", "teens", "adults-18-plus", "couples"],
      lastVerifiedAt: "2026-12-20",
    },
    rate: SESSION_RATE,
    primaryConcerns: "Anxiety, Depression, ADHD, Relationships, and Family Concerns",
    headline: "Therapy in English and Mandarin for Children, Teens, Adults, and Couples",
    cardStatement:
      "Rachel is a Registered Psychotherapist who works with children from age 6, teens, adults, and couples, in English and Mandarin. She helps with anxiety, depression, ADHD, self-esteem, relationships, and family concerns, and is passionate about supporting new and settled immigrants.",
    specialties: [
      "Anxiety",
      "Depression",
      "ADHD",
      "Relationship concerns",
      "Self-esteem",
      "Perfectionism",
      "Anger",
      "Family concerns",
      "Attachment",
      "Cultural concerns",
      "Work and school stress",
      "Life transitions",
      "LGBTQ2+ identity exploration",
    ],
    languages: ["English", "Mandarin"],
    sessionTypes: ["Virtual therapy", "Ontario"],
    featureLabel: "Sees children, teens, and adults",
    featuredHero: {
      badge: "Children, teens, adults, and couples",
      headline: "Therapy in English and Mandarin, From Age 6 to Adulthood",
      description:
        "Support for children, teens, adults, and couples with anxiety, low mood, ADHD, self-esteem, relationships, and settling into a new country.",
      secondaryLine: "提供普通话心理咨询服务",
      ctaLabel: "View Rachel's profile",
    },
    intro: [
      "Maybe life, work, or school has left you anxious, low, or overwhelmed. Maybe a breakup or a setback has shaken your confidence, or you're finding your feet after moving to a new country. Rachel helps people work through times like these.",
      "She works with children from age 6, teens, adults, and couples. Parents can bring a child who is struggling with worry, anger, ADHD, or school.",
      "Her own experience as a BIPOC individual makes her passionate about supporting both new and settled immigrants. She offers therapy in English and Mandarin.",
    ],
    areasOfSupport: [
      {
        title: "Children and Teens",
        description:
          "Support from age 6 for worry, low mood, anger, school stress, self-esteem, and changes at home.",
      },
      {
        title: "Anxiety and Depression",
        description:
          "Help when you feel anxious, down, or overwhelmed by life, work, or studies.",
      },
      {
        title: "ADHD",
        description:
          "Support with emotions, self-esteem, and everyday coping for people living with ADHD. This isn't an ADHD assessment.",
      },
      {
        title: "Relationships and Couples",
        description:
          "For couples, and for anyone who feels insecure or anxious in relationships or finds it hard to say what they need.",
      },
      {
        title: "Family Concerns and Attachment",
        description:
          "Space to look at family patterns that are holding you back, and how they shape the way you connect with people now.",
      },
      {
        title: "Self-Esteem and Perfectionism",
        description:
          "Support for harsh self-criticism, impossible standards, and rebuilding confidence after a setback.",
      },
      {
        title: "Cultural Concerns and Immigration",
        description:
          "For students, newcomers, and settled immigrants dealing with a new country, family expectations, and belonging.",
      },
      {
        title: "LGBTQ2+ Identity Exploration",
        description:
          "A welcoming space to explore your identity at your own pace.",
      },
    ],
    therapyStyle: {
      summary: "Integrative, and shaped around what you need.",
      paragraphs: [
        "Rachel doesn't use one method for everyone. She builds a plan around you, whether you want a few focused sessions or longer-term support. Together you clarify what's worrying you, work out what's getting in the way, and build coping skills.",
        "For longer-term therapy, she works from an attachment and relational approach and draws on psychodynamic therapy, EFT, ACT, mindfulness, and narrative therapy. For shorter-term work, she focuses on CBT, DBT, and solution-focused therapy.",
      ],
      tags: [
        "Integrative",
        "Attachment / relational",
        "Psychodynamic",
        "EFT",
        "ACT",
        "Mindfulness",
        "Narrative therapy",
        "CBT",
        "DBT",
        "Solution-focused",
      ],
    },
    credentialsList: [
      { label: "Registration", value: "Registered Psychotherapist (RP)" },
      { label: "Graduate Degree", value: "Master of Education in Counselling Psychology, University of Ottawa" },
      { label: "Couples Training", value: "Gottman Method Couples Therapy, Level 1 and Level 2" },
      { label: "Additional Training", value: "CPI Nonviolent Crisis Intervention" },
      { label: "Languages", value: "English and Mandarin" },
      { label: "Client Population", value: "Children (6+), teens, adults, and couples" },
    ],
    logistics: standardLogistics(),
    languageSection: {
      eyebrow: "Therapy available in English and Mandarin",
      heading: "Mandarin-Speaking Therapist for Children, Teens, Adults, and Couples",
      mandarinHeading: "为6岁以上儿童、青少年、成人和伴侣提供普通话心理咨询",
      paragraphs: [
        "Families often live in two languages at once. A child may be most at ease in English while a parent thinks and worries in Mandarin. Rachel speaks both, so nobody has to translate for anyone else.",
        "She works with newcomers, international students, and families who settled in Canada years ago, on stress, relationships, family expectations, and belonging.",
      ],
    },
    seo: {
      title: "Rachel Chen, RP | Mandarin-Speaking Child & Adult Therapist",
      description:
        `Registered Psychotherapist for children 6+, teens, adults and couples. Online therapy in English and Mandarin across Ontario. ${SESSION_RATE}.`,
      keywords: [
        "Mandarin-speaking therapist Ottawa",
        "child therapist Ottawa",
        "teen therapist Ottawa",
        "Mandarin child therapist Ontario",
        "ADHD therapist Ottawa",
        "couples therapist Mandarin",
      ],
    },
  },
];

therapists.sort(
  (a, b) =>
    THERAPIST_DISPLAY_ORDER.indexOf(a.slug) - THERAPIST_DISPLAY_ORDER.indexOf(b.slug),
);

export function getTherapistBySlug(slug: string) {
  return therapists.find((therapist) => therapist.slug === slug);
}

/** Therapists currently shown to the public (not "coming soon"). */
export function getActiveTherapists(): Therapist[] {
  return therapists.filter((therapist) => !therapist.comingSoon);
}

export function getAcceptingTherapists(): Therapist[] {
  return getActiveTherapists().filter(
    (therapist) => therapist.acceptingNewClients,
  );
}

/** Accepting therapists who offer therapy in the given language. */
export function getTherapistsByLanguage(language: string): Therapist[] {
  return getAcceptingTherapists().filter((therapist) =>
    therapist.languages.includes(language),
  );
}

/** Accepting therapists whose verified profile lists any of these concerns. */
export function getTherapistsByConcern(tags: readonly ConcernTag[]): Therapist[] {
  return getAcceptingTherapists().filter((therapist) =>
    tags.some((tag) => therapist.matching.concernTags.includes(tag)),
  );
}

/** Accepting therapists who see this group, for example children. */
export function getTherapistsByPopulation(population: Population): Therapist[] {
  return getAcceptingTherapists().filter((therapist) =>
    therapist.matching.populations.includes(population),
  );
}

/** True when this therapist sees anyone under 18. */
export function seesYouth(therapist: Therapist | undefined): boolean {
  return Boolean(
    therapist?.matching.populations.some(
      (population) => population === "children-6-plus" || population === "teens",
    ),
  );
}

export function seesCouples(therapist: Therapist): boolean {
  return therapist.populationsServed.some((population) =>
    population.toLowerCase().includes("couple"),
  );
}

/** The college that regulates this therapist's designation. */
export function regulatoryCollege(therapist: Therapist): "CRPO" | "OCSWSSW" {
  return (
    therapist.registration?.college ??
    (therapist.credentialSummary.includes("Social Worker") ? "OCSWSSW" : "CRPO")
  );
}

/** "English, Arabic and French" */
export function joinList(items: readonly string[], conjunction = "and"): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} ${conjunction} ${items[items.length - 1]}`;
}

/** "$160–$190", for copy that states the range without the duration. */
export const THERAPY_PRICE_RANGE_SHORT = `$${THERAPY_SESSION_PRICE_MINIMUM}–$${THERAPY_SESSION_PRICE_MAXIMUM}`;

export function formatTherapySession(therapist: Therapist): string {
  const price =
    therapist.therapySessionPriceMinimum === therapist.therapySessionPriceMaximum
      ? `$${therapist.therapySessionPriceMaximum}`
      : `$${therapist.therapySessionPriceMinimum}–$${therapist.therapySessionPriceMaximum}`;
  return `${price} per ${therapist.therapySessionDurationMinutes} minutes`;
}

export function formatConsultation(therapist: Therapist): string {
  return therapist.consultationPrice === 0
    ? `Free ${therapist.consultationDurationMinutes}-minute consultation`
    : `$${therapist.consultationPrice} per ${therapist.consultationDurationMinutes} minutes`;
}

export function getTherapyPriceSummary(
  roster: Therapist[] = getActiveTherapists(),
): string {
  if (roster.length === 0) return "Contact Valisen for current fees";

  const durations = new Set(
    roster.map((therapist) => therapist.therapySessionDurationMinutes),
  );

  if (durations.size === 1) {
    return `Therapy sessions: $${THERAPY_SESSION_PRICE_MINIMUM}–$${THERAPY_SESSION_PRICE_MAXIMUM} per ${roster[0].therapySessionDurationMinutes} minutes`;
  }

  return `Therapy sessions: $${THERAPY_SESSION_PRICE_MINIMUM}–$${THERAPY_SESSION_PRICE_MAXIMUM}, depending on therapist and session type`;
}

export function getVerifiedLanguages(
  roster: Therapist[] = getActiveTherapists(),
): string[] {
  return Array.from(
    new Set(
      roster.flatMap((therapist) =>
        therapist.languages.filter((language) => language !== "普通话"),
      ),
    ),
  ).sort((a, b) => a.localeCompare(b));
}
