import { clinic, fees, insurance, registerUrls } from "./clinic";
import { getActiveTherapists, getVerifiedLanguages } from "./therapists";

export const faqCategories = {
  "mental-health-signs": "Mental health concerns",
  "finding-therapist": "Finding a therapist",
  "cost-insurance": "Costs and insurance",
  sessions: "About sessions",
  valisen: "About Valisen",
} as const;

type Reference = { label: string; href: string };
export type ClinicFaq = {
  slug: string; category: keyof typeof faqCategories; question: string; answer: string;
  heading: string; detail: string; links: Reference[];
};

const camh = "https://www.camh.ca/en/health-info/mental-illness-and-addiction-index/";
const directory = { label: "Compare Valisen therapists", href: "/therapists" };
const serviceGuide = { label: "Explore therapy services", href: "/services" };
const feeGuide = { label: "Check insurance and fees", href: "/insurance" };
const consultation = { label: "Request a private consultation", href: "/consultation" };
const therapy = { label: "CAMH guide to psychotherapy", href: camh + "psychotherapy" };
const publicRegisters = [
  { label: "College of Registered Psychotherapists of Ontario", href: registerUrls.CRPO },
  { label: "Ontario College of Social Workers and Social Service Workers", href: registerUrls.OCSWSSW },
];

export const clinicFaqs: ClinicFaq[] = [
  {
    slug: "am-i-depressed", category: "mental-health-signs", question: "Could my low mood be depression?",
    answer: "Changes in energy, concentration, sleep or interest in things you usually enjoy can accompany depression. Several health conditions and difficult life events can also affect mood. A conversation with a qualified clinician can help you understand what is happening.",
    heading: "What to bring to the conversation", detail: "Consider when the changes began, what a typical day looks like now and what has become hard to do. You can seek support whenever these changes concern you, including while waiting to see a primary care provider.",
    links: [{ label: "CAMH information on depression", href: camh + "depression" }, { label: "Depression therapy at Valisen", href: "/depression-therapy-ottawa" }],
  },
  {
    slug: "do-i-have-anxiety", category: "mental-health-signs", question: "When is anxiety worth talking to someone about?",
    answer: "Consider reaching out when worry or fear regularly interrupts sleep, limits your choices or makes ordinary tasks hard to complete. Your clinician can ask about the pattern, its impact and other possible explanations.",
    heading: "Describe a situation that captures the problem", detail: "Perhaps you have started avoiding certain places, or checking work long after it is finished. A specific example can help you discuss what you would like to do differently. Bring new or unexplained physical symptoms to a medical provider.",
    links: [{ label: "CAMH overview of anxiety disorders", href: camh + "anxiety-disorders" }, { label: "Anxiety therapy at Valisen", href: "/anxiety-therapy-ottawa" }],
  },
  {
    slug: "stress-vs-anxiety", category: "mental-health-signs", question: "How do stress and anxiety differ?",
    answer: "Stress often follows demands on your time, energy or resources. Anxiety can involve worry, fear or avoidance in anticipation of what might happen. Both can be present in the same situation.",
    heading: "Look at what changes when the pressure eases", detail: "You might mention how you feel during a deadline, over a weekend or when a new demand appears. These observations give a clinician context. They do not establish a diagnosis by themselves.",
    links: [{ label: "CAMH overview of anxiety disorders", href: camh + "anxiety-disorders" }, { label: "Stress and burnout therapy", href: "/stress-therapy-ottawa" }],
  },
  {
    slug: "am-i-burnt-out", category: "mental-health-signs", question: "Could persistent exhaustion be burnout?",
    answer: "The World Health Organization uses burnout to describe the effects of ongoing workplace stress. Fatigue and a loss of interest can also have other explanations. A medical provider can help assess persistent changes in your energy or health.",
    heading: "Discuss both work and life outside work", detail: "When preparing for an appointment, think about what drains you at work, what recovery looks like afterward and which responsibilities follow you home. A therapist can help you decide where additional support or a change in expectations may be possible.",
    links: [{ label: "WHO description of occupational burnout", href: "https://www.who.int/standards/classifications/frequently-asked-questions/burn-out-an-occupational-phenomenon" }, { label: "Support for stress and burnout", href: "/stress-therapy-ottawa" }],
  },
  {
    slug: "trauma-signs", category: "mental-health-signs", question: "When should I seek support after a distressing experience?",
    answer: "It can help to talk with someone if memories, feeling on guard, avoidance or changes in how you relate to others are interfering with daily life. A therapist can help you consider options. A diagnosis of PTSD requires an appropriate clinical assessment.",
    heading: "Choose where to begin", detail: "You can start by describing what you are experiencing now and what would make a conversation feel manageable. Keep details of what happened out of general intake forms. Discuss privacy, pace and choice directly with your clinician.",
    links: [{ label: "CAMH information on trauma", href: camh + "trauma" }, { label: "Trauma therapy at Valisen", href: "/trauma-therapy-ottawa" }],
  },
  {
    slug: "is-my-grief-normal", category: "mental-health-signs", question: "Is there a right time to ask for grief support?",
    answer: "Grief can change from day to day and has no fixed timetable. You can ask for support soon after a loss or when something brings it back into focus years later.",
    heading: "What grief counselling can offer", detail: "You may want space for memories, help preparing for a milestone or a place to speak about feelings that are hard to share with family. Your therapist can ask which cultural, spiritual or family practices matter to you.",
    links: [{ label: "CAMH guidance on grief and mourning", href: "https://www.camh.ca/en/no-one-left-behind/help-and-resources/understanding-grief-and-mourning" }, { label: "Explore grief counselling", href: "/grief-counselling-ottawa" }],
  },
  {
    slug: "how-to-find-therapist", category: "finding-therapist", question: "How do I choose a therapist in Ontario?",
    answer: "Start with practical fit. Look for a clinician who serves your location, offers the language and session type you need and works with your concern. A private consultation gives you a chance to ask how they would approach a first session.",
    heading: "Questions to ask before booking", detail: "Ask how the therapist works with a concern like yours, how you might decide on goals together and what you should know about fees and benefits. If you have no preference, the intake team can help you compare the options.",
    links: [directory, consultation],
  },
  {
    slug: "rp-vs-rsw", category: "finding-therapist", question: "What is the difference between an RP and an RSW?",
    answer: "Registered Psychotherapists and Registered Social Workers belong to different regulatory colleges in Ontario. Clinicians from either profession can offer psychotherapy within their competence. Your benefits plan may distinguish between these designations.",
    heading: "What to check", detail: "Look up the clinician by name and registration number on their college register. A Registered Psychotherapist (Qualifying) holds a distinct registration category and practises under clinical supervision. Give your insurer the full designation when checking coverage.",
    links: [...publicRegisters, directory],
  },
  {
    slug: "first-therapy-session", category: "finding-therapist", question: "What happens at a first therapy session?",
    answer: "Your therapist will discuss consent, confidentiality and how virtual appointments work. You can explain what brought you to therapy, decide what to focus on first and ask whether the proposed approach suits you.",
    heading: "Preparing for a virtual appointment", detail: "Choose a private place, check your connection and have the clinic’s contact information available in case the call drops. A few notes about your questions are enough. Your introductory consultation is a separate appointment from a paid therapy session.",
    links: [therapy, consultation],
  },
  {
    slug: "therapy-approaches", category: "finding-therapist", question: "How do I compare approaches such as CBT, DBT or EMDR-informed therapy?",
    answer: "The name of an approach is a starting point. Ask what it would involve in your situation, what training the clinician has, what alternatives are available and how you could revisit the plan.",
    heading: "Look for examples of what happens in a session", detail: "A therapist might describe looking at connections between thoughts and actions, learning ways to respond to intense emotions, or helping you manage reactions to difficult experiences. Clinician profiles distinguish experience with a method from a particular certification or comprehensive treatment program.",
    links: [therapy, directory],
  },
  {
    slug: "therapy-cost-ottawa", category: "cost-insurance", question: "How much does a therapy session cost at Valisen?",
    answer: `A standard individual session is $${fees.individual} for ${fees.minutes} minutes. Individual therapy with an RP (Qualifying) is $${fees.qualifying} for ${fees.minutes} minutes. Couples therapy is $${fees.couples}, subject to confirmation of the appointment type and clinician.`,
    heading: "Before your first paid appointment", detail: `The introductory ${fees.consultMinutes}-minute private consultation is free. Confirm the service and fee in Jane and check coverage using the treating clinician’s exact designation. For family therapy, ask intake about duration and the applicable fee.`,
    links: [feeGuide, directory],
  },
  {
    slug: "does-insurance-cover-therapy", category: "cost-insurance", question: "Will my benefits cover private psychotherapy?",
    answer: "Coverage depends on the individual plan, clinician and appointment type. Ask your insurer about eligible designations, virtual care, annual limits, reimbursement rates and any referral requirement.",
    heading: "Direct billing and receipts", detail: `Valisen can bill ${insurance.directBilling.join(", ")} directly for eligible plans and services. The plan decides the amount payable and you pay any balance. For reimbursement, you pay the clinic and send the official receipt to your insurer.`,
    links: [feeGuide, { label: "Sun Life provider eClaims", href: "https://www.sunlife.ca/en/group/benefits/service-provider-e-claims/" }],
  },
  {
    slug: "which-plans-cover-rps", category: "cost-insurance", question: "Which insurance plans cover Registered Psychotherapists?",
    answer: "Coverage can differ even between two people insured by the same company. Check the eligible provider types in your benefits booklet or ask your insurer about the exact clinician you intend to see.",
    heading: "A question to send your insurer", detail: "Ask whether your plan covers virtual individual or couples psychotherapy provided by this clinician, giving their designation and registration number. Ask whether qualifying registrants are included, whether a referral is needed, and what portion of each fee you will pay.",
    links: [feeGuide, directory],
  },
  {
    slug: "tax-deductible-therapy", category: "cost-insurance", question: "Can therapy fees count toward a medical expense tax credit?",
    answer: "Eligibility depends on the practitioner, the amount you paid, reimbursement and the tax rules for the year of the claim. Keep your official receipts and any benefit statements.",
    heading: "Where to check eligibility", detail: "The Canada Revenue Agency publishes a table of recognized practitioners by province or territory and a guide to eligible medical expenses. Use the clinician’s actual designation and your own records, or ask a qualified tax professional about your circumstances.",
    links: [{ label: "CRA medical expenses guide", href: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/rc4065/medical-expenses.html" }, { label: "CRA authorized medical practitioners by province", href: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/lines-33099-33199-eligible-medical-expenses-you-claim-on-your-tax-return/authorized-medical-practitioners-purposes-medical-expense-tax-credit.html" }],
  },
  {
    slug: "how-often-therapy", category: "sessions", question: "How often should I see a therapist?",
    answer: "You and your clinician can discuss a frequency that fits your goals, availability and budget. The plan may change as you try things between sessions or as your circumstances change.",
    heading: "What to ask about scheduling", detail: "If shifts, caregiving responsibilities or coverage limits affect your options, mention them early. Ask whether evening or weekend appointments are available with your clinician. The team will confirm individual appointment times.",
    links: [directory, consultation],
  },
  {
    slug: "how-long-therapy", category: "sessions", question: "How long does therapy take?",
    answer: "There is no single number of sessions that fits everyone. The concerns you bring, the kind of work you agree on and your preferences all influence the length of treatment.",
    heading: "Agree on a way to review progress", detail: "You might decide to check in about one part of daily life, such as how often you avoid a particular situation or how a conversation goes at home. If a plan feels unhelpful, you can ask about changing focus, using a different approach or another source of support.",
    links: [therapy, consultation],
  },
  {
    slug: "dont-know-what-i-need", category: "sessions", question: "Can I request a consultation if I am unsure what I need?",
    answer: "Yes. A first conversation can start with one question or an example of what has felt difficult. You can compare the public therapist profiles without providing contact details.",
    heading: "What the intake team can help with", detail: "Ask for assistance with clinician availability, language, fees or finding an appropriate appointment type. Save clinical history and personal documents for an approved clinical channel.",
    links: [directory, consultation],
  },
  {
    slug: "what-is-valisen", category: "valisen", question: "What kind of clinic is Valisen Mental Health?",
    answer: "Valisen is an Ottawa-based virtual mental health clinic. Regulated psychotherapists and social workers provide private psychotherapy across Ontario, with administrative support for matching, booking and referrals.",
    heading: "Private and upcoming physician care", detail: "You can self-refer for private therapy. Our upcoming physician psychotherapy service has a separate waitlist. Insured eligibility and medical suitability must be confirmed, and joining the waitlist does not guarantee an appointment.",
    links: [{ label: "About Valisen", href: "/about" }, { label: "Upcoming OHIP psychotherapy", href: "/ohip-therapy" }],
  },
  {
    slug: "how-to-book", category: "valisen", question: "How do I book or request an appointment?",
    answer: "Choose a private clinician or request help from intake. You can submit a consultation request online any time. The team will confirm the details. Returning clients can use Jane to manage appointments.",
    heading: "If you need administrative assistance", detail: `Call ${clinic.phone} or email ${clinic.email} with a general scheduling question. Please keep clinical history and medical documents out of ordinary email. Around-the-clock online requests are reviewed by the team during its working hours.`,
    links: [consultation, { label: "Returning clients can open Jane", href: clinic.jane }],
  },
  {
    slug: "languages-offered", category: "valisen", question: "Which languages can I use in therapy?",
    answer: `The current team provides therapy in ${new Intl.ListFormat("en-CA", { type: "conjunction" }).format(getVerifiedLanguages())}. Language availability varies by clinician.`,
    heading: "Choosing an appointment language", detail: "Each current profile lists the languages the clinician offers. You can request a language in the directory or ask intake for help if a preferred clinician is unavailable.",
    links: [directory, serviceGuide],
  },
  {
    slug: "therapist-credentials", category: "valisen", question: "How can I verify a Valisen therapist’s credentials?",
    answer: `Valisen lists ${getActiveTherapists().length} current private clinicians. Their profiles include their professional designation, registration information and scope of practice.`,
    heading: "Using a public register", detail: "Use the college listed on the clinician’s profile and search by name or registration number. The college is the source for current registration status and any published terms or conditions. Ask the clinician about their training in an approach you are considering.",
    links: [directory, ...publicRegisters],
  },
];

export function getClinicFaq(slug: string) {
  return clinicFaqs.find(item => item.slug === slug);
}
