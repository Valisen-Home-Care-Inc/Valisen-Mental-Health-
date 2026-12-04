import { getActiveTherapists, type ConcernTag, type Therapist } from "./therapists";

type ServiceScope =
  | { concern: ConcernTag }
  | { population: "Individuals" | "Couples" | "Families" }
  | { language: string }
  | { specialty: string };

type Source = { label: string; url: string };

export type ClinicService = {
  slug: string;
  path: string;
  title: string;
  description: string;
  sections: { heading: string; body: string }[];
  faqs: { question: string; answer: string }[];
  sources: Source[];
  appointmentType: "individual" | "couples" | "family";
  scope: ServiceScope;
  /** Only populate after the named clinician approves this version for publication. */
  clinicalReview?: { reviewerSlug: string; reviewedAt: string };
};

const camhIndex = "https://www.camh.ca/en/health-info/mental-illness-and-addiction-index";
const psychotherapy = { label: "CAMH guide to psychotherapy", url: `${camhIndex}/psychotherapy` };
const consent = { label: "CRPO practice standard on consent", url: "https://crpo.ca/practice-standards/client-therapist-relationship/consent/" };
const therapyGuide = { label: "CRPO guide to working with a psychotherapist", url: "https://crpo.ca/resources/what-to-know-about-psychotherapy/" };

const pages: Omit<ClinicService, "slug">[] = [
  {
    path: "/services/individual-therapy",
    title: "Individual therapy",
    description: "Explore one-to-one virtual psychotherapy in Ontario. Choose a clinician, discuss what brings you to therapy and set priorities for your first appointment.",
    appointmentType: "individual",
    scope: { population: "Individuals" },
    sections: [
      { heading: "A place to start on your own", body: "You might want to talk through a decision you keep postponing, a feeling that follows you from work into the evening, or a change someone close to you has noticed. A specific example gives you and your therapist somewhere to begin. A diagnosis or a list of goals is optional." },
      { heading: "Deciding what to work on", body: "In a first session, your therapist may ask what a typical week looks like, what has helped before and what you would like to feel more able to do. You can ask about the approach they recommend, how often to meet and how you would know whether the sessions are helping. You can revisit those decisions as your priorities change." },
    ],
    faqs: [
      { question: "What can I ask at the consultation?", answer: "Ask about the therapist’s experience with your concern, how they usually structure a session and what your insurance receipt would show. You decide whether to book a paid session afterward." },
      { question: "Can I talk about another person in individual therapy?", answer: "Yes. Your work can focus on how a relationship affects you, what you can influence and the decisions you face. If you would like someone to attend with you, discuss the appropriate appointment type first." },
    ],
    sources: [psychotherapy, consent],
  },
  {
    path: "/services/couples-therapy",
    title: "Couples therapy",
    description: "Learn how partners can approach communication, conflict and decisions together in virtual couples therapy with an Ontario clinician.",
    appointmentType: "couples",
    scope: { population: "Couples" },
    sections: [
      { heading: "When a conversation keeps getting stuck", body: "Partners sometimes agree about the practical issue and still leave each conversation feeling unheard. Money, intimacy, parenting and changes in responsibilities can bring familiar disagreements to the surface. Couples therapy gives each person time to describe what happens and what they hope could change." },
      { heading: "Meeting as a couple", body: "A therapist may invite you to slow down one recent exchange, describe what each of you heard and practise asking for something specific. Before you begin, discuss how the therapist handles private communications, how decisions about shared sessions are made and what each partner needs to participate freely. If you feel unsafe speaking with a partner present, ask privately about individual support." },
    ],
    faqs: [
      { question: "What if we want different things?", answer: "Bring that difference to the consultation. Some partners want to rebuild closeness while others want clarity about a decision. The therapist can discuss whether there is a shared purpose for meeting." },
      { question: "Can we connect from different places?", answer: "Tell the team where each partner will be during the appointment. The therapist must confirm jurisdiction, privacy and whether the arrangement is suitable before a joint session is booked." },
    ],
    sources: [psychotherapy, consent],
  },
  {
    path: "/services/family-therapy",
    title: "Family therapy",
    description: "Explore virtual family therapy for communication, changing roles and shared responsibilities. Discuss who will join and what each person needs before booking.",
    appointmentType: "family",
    scope: { population: "Families" },
    sections: [
      { heading: "When change affects the whole family", body: "A move, caregiving responsibility or major change in a relationship can alter the roles people have held for years. Family members may remember the same event differently or disagree about what needs attention first. Family therapy offers a way to consider how these interactions affect everyone involved." },
      { heading: "Planning who participates", body: "At the consultation, describe who would like to attend, their ages and the concerns you share. The therapist can discuss consent, privacy, how each person will have a turn to speak and whether a family appointment fits the situation. One practical starting point might be how the family makes a decision or shares a recurring task." },
    ],
    faqs: [
      { question: "Can a child or teenager attend?", answer: "Ask before booking. The clinician must confirm the age group, consent arrangements and suitability of the proposed family work. An adult family member can also ask about individual support." },
      { question: "How much will a family appointment cost?", answer: "Family appointments require individual confirmation of the participants, format, duration and fee. Ask intake for these details before reserving a session and check which services your benefits cover." },
    ],
    sources: [psychotherapy, consent],
  },
  {
    path: "/anxiety-therapy-ottawa",
    title: "Anxiety therapy",
    description: "Virtual anxiety therapy for adults in Ottawa and across Ontario who want help with persistent worry, overthinking or avoiding everyday situations.",
    appointmentType: "individual",
    scope: { concern: "anxiety" },
    sections: [
      { heading: "When worry starts making decisions for you", body: "Perhaps you turn down an invitation you wanted to accept, rehearse a work call for an hour or replay yesterday’s conversation late into the night. It may be worth talking to someone when worry is narrowing your choices or taking time away from things you value." },
      { heading: "Looking closely at one situation", body: "A therapist may help you describe what you anticipated, what you felt and what you did next. You can explore which responses give short-term relief and which help you move toward your goals. Together you might choose one manageable step to try and return to what you learned at your next visit." },
    ],
    faqs: [
      { question: "What if my worries seem small to other people?", answer: "The effect on you matters. How much time a worry takes, what you give up to avoid it and how it affects sleep or relationships can all be worth discussing." },
      { question: "Do I need to know which type of anxiety I have?", answer: "You can start with an everyday example. Your clinician can help clarify whether psychotherapy fits your needs and when it would be useful to involve a primary care provider." },
    ],
    sources: [{ label: "CAMH overview of anxiety disorders", url: `${camhIndex}/anxiety-disorders` }],
  },
  {
    path: "/depression-therapy-ottawa",
    title: "Depression therapy",
    description: "Find virtual support in Ottawa and across Ontario for low mood, withdrawal and changes in motivation. Learn what a first therapy session can involve.",
    appointmentType: "individual",
    scope: { concern: "depression" },
    sections: [
      { heading: "When ordinary tasks take more effort", body: "Depression can affect concentration, sleep, appetite and interest in things that used to matter. Someone may continue turning up for work while meals, laundry and staying in touch with friends become difficult. A description of how your day has changed gives your clinician a clearer picture than a rating of how sad you feel." },
      { heading: "Choosing a manageable first goal", body: "You might spend part of a session mapping a difficult morning and noticing where you get stuck. Your therapist can explore the thoughts, practical barriers and losses around it with you. You might agree to try a brief activity, reconnect with one person or ask for specific support, then discuss whether it was manageable." },
    ],
    faqs: [
      { question: "What if I have very little energy to talk?", answer: "Tell the clinician how much you can manage. You can use a short example, a few notes or a question about how therapy works to start the conversation." },
      { question: "Can therapy fit alongside medical care?", answer: "Yes. Bring concerns about changes in your physical health or medication to your prescribing or primary care provider. You and your therapist can discuss coordination and the consent it would require." },
    ],
    sources: [{ label: "CAMH overview of depression", url: `${camhIndex}/depression` }],
  },
  {
    path: "/trauma-therapy-ottawa",
    title: "Trauma therapy",
    description: "Explore trauma-informed virtual psychotherapy in Ontario. Discuss privacy, pacing and support for the ways difficult experiences affect daily life.",
    appointmentType: "individual",
    scope: { concern: "trauma" },
    sections: [
      { heading: "Starting with the present", body: "After a distressing experience, an ordinary sound, place or conversation may bring strong reactions. You might feel on guard around people, pull away from someone you trust or find yourself distracted by memories. You can begin by describing how your day is affected and what would make it feel more manageable." },
      { heading: "Deciding what feels workable", body: "Early conversations can focus on recognizing situations that leave you unsettled and what helps you feel more present. Before agreeing to any approach, ask what it involves, what difficult feelings might arise and how you can signal that you want to pause. For virtual care, discuss privacy and what to do if the connection drops during a difficult moment." },
    ],
    faqs: [
      { question: "How much of my history should I put in the request form?", answer: "Use the booking request for coordination only. Save personal history for a private discussion with the clinician. In the consultation you can describe what you want help with in broad terms." },
      { question: "Can I ask about a specific trauma approach?", answer: "Yes. Ask about the clinician’s training, how they use the approach and whether it fits your needs. Some clinicians draw on elements of a method within their wider practice." },
    ],
    sources: [{ label: "CAMH overview of trauma", url: `${camhIndex}/trauma` }, consent],
  },
  {
    path: "/grief-counselling-ottawa",
    title: "Grief counselling",
    description: "Virtual grief counselling in Ottawa and across Ontario offers space to talk about loss, changing relationships and the demands of daily life after a death.",
    appointmentType: "individual",
    scope: { concern: "grief" },
    sections: [
      { heading: "Living with a loss others may see differently", body: "You may want to speak about the person who died, feel worn out from telling the story or have thoughts that are difficult to share with others who knew them. Grief can shift as routines resume or a date with special meaning approaches. People in the same family can need different kinds of support." },
      { heading: "Making room for the relationship and for daily life", body: "One session might focus on a memory you want to keep. Another might be about getting through an anniversary or telling people what kind of company feels welcome. Your therapist can ask what your family, cultural traditions or beliefs mean to you, and how much of that you want to bring into the conversation." },
    ],
    faqs: [
      { question: "Is there a right time to seek counselling?", answer: "There is no fixed timetable. You might want a conversation soon after a death or return to a loss that feels different years later." },
      { question: "Can I talk about a loss other than a death?", answer: "Yes. You can bring up a relationship, role, ability or future you had counted on. Tell the therapist what this loss means to you and ask about their relevant experience." },
    ],
    sources: [{ label: "CAMH guidance on grief and mourning", url: "https://www.camh.ca/en/no-one-left-behind/help-and-resources/understanding-grief-and-mourning" }],
  },
  {
    path: "/stress-therapy-ottawa",
    title: "Stress and burnout therapy",
    description: "Explore virtual psychotherapy for sustained stress, workplace burnout and pressure that follows you home in Ottawa and across Ontario.",
    appointmentType: "individual",
    scope: { concern: "stress-burnout" },
    sections: [
      { heading: "Understanding the demands on you", body: "When deadlines, caregiving or financial pressures build up, the time available for rest may shrink. Workplace burnout refers specifically to the effects of ongoing work stress. Exhaustion outside work also deserves attention. Your clinician can ask about responsibilities, resources and constraints across different parts of your life." },
      { heading: "Working with what can actually change", body: "Suppose your evenings disappear into catching up on email. Looking at who sets the deadlines, what happens when you stop and how fatigue affects your decisions can reveal more options than general advice about taking breaks. Therapy can help you prepare a conversation, identify support or protect a small period of recovery." },
    ],
    faqs: [
      { question: "Can I come if the main pressures are outside my control?", answer: "Yes. A session can help you name the impact, identify people or services you can lean on and decide how to direct the energy you have." },
      { question: "What if I’m unsure whether this is stress or a health issue?", answer: "A primary care clinician can help assess persistent fatigue or other physical changes. You can also discuss the effects of stress on your daily life with a therapist." },
    ],
    sources: [{ label: "World Health Organization description of workplace burnout", url: "https://www.who.int/standards/classifications/frequently-asked-questions/burn-out-an-occupational-phenomenon" }],
  },
  {
    path: "/services/ocd-support",
    title: "OCD-related support",
    description: "Discuss intrusive thoughts, repeated checking and the effects of obsessive-compulsive concerns with an Ontario clinician who lists OCD in their practice.",
    appointmentType: "individual",
    scope: { specialty: "OCD" },
    sections: [
      { heading: "When doubt takes up hours", body: "An unwanted thought may return just as you are leaving home or trying to concentrate. Checking, repeating actions or mentally reviewing a situation can take time you wanted to spend elsewhere. You can talk about how this pattern affects daily life without putting the content of distressing thoughts in a booking form." },
      { heading: "Finding the right level of support", body: "In an appointment, your clinician may ask what triggers the doubt, what you do to ease it and when it returns. Knowing how much the pattern disrupts your life helps you discuss goals and options. If you want a particular OCD treatment, ask about training and whether a specialized service would be a better fit." },
    ],
    faqs: [
      { question: "Can I ask for help with mental rituals?", answer: "Yes. You can describe what happens internally, such as going over a memory, as well as behaviours another person might notice." },
      { question: "Can I book exposure and response prevention through this page?", answer: "The service listed here is psychotherapy support for OCD-related concerns. If you are seeking exposure and response prevention, confirm the clinician’s specific training and availability during the consultation." },
    ],
    sources: [{ label: "CAMH overview of obsessive-compulsive disorder", url: `${camhIndex}/obsessive-compulsive-disorder` }],
  },
  {
    path: "/services/adhd-support",
    title: "ADHD and executive functioning support",
    description: "Explore virtual psychotherapy for everyday difficulties with attention, organizing tasks, follow-through and the strain these can place on relationships.",
    appointmentType: "individual",
    scope: { concern: "adhd" },
    sections: [
      { heading: "The work behind an unfinished task", body: "You may know exactly what is due and still struggle to begin, switch tasks or estimate how long something will take. Missed messages or appointments can create tension with people who read them as a lack of care. These everyday difficulties, and the effort spent compensating for them, can be a starting point for therapy." },
      { heading: "Trying strategies in context", body: "Bring an example of a task that repeatedly stalls, such as paying a bill after opening it. You and the therapist can trace the sequence, decide where support would be useful and test one change. A session can also make room for the frustration, shame or relationship strain that a checklist alone does little to address." },
    ],
    faqs: [
      { question: "Does this service include an ADHD assessment?", answer: "Valisen offers psychotherapy for the practical and emotional impact of these concerns. For a formal diagnostic assessment or medication discussion, contact a qualified assessing or prescribing provider." },
      { question: "What should I prepare for the first session?", answer: "One example of something that works and one that keeps breaking down will do. Your therapist can help you identify a realistic place to start." },
    ],
    sources: [{ label: "CAMH information on adult ADHD", url: "https://www.camh.ca/en/professionals/treating-conditions-and-disorders/adult-adhd/adult-adhd---screening-and-assessment" }],
  },
  {
    path: "/services/addiction-related-psychotherapy",
    title: "Addiction-related psychotherapy",
    description: "Discuss the role of substance use in daily life and explore goals for change with an Ontario psychotherapist experienced in addiction-related concerns.",
    appointmentType: "individual",
    scope: { concern: "addiction" },
    sections: [
      { heading: "Taking stock of a pattern", body: "Perhaps the way you use alcohol or another substance has changed, or someone close to you has expressed concern. A first conversation can explore what the substance does for you in the moment, what costs have become harder to carry and how your circumstances shape your choices." },
      { heading: "Choosing a next step", body: "You can discuss times and settings in which change feels more possible, how stress affects the pattern and who can support you. Your clinician can help you consider options, including when medical or specialized addiction services are needed. If reducing use may lead to withdrawal, seek medical advice about a safe plan before making changes." },
    ],
    faqs: [
      { question: "What if I am unsure whether I want to change?", answer: "That uncertainty is a reasonable starting point. You can explore what matters to you, which consequences you have noticed and what information might help with a decision." },
      { question: "Can I arrange medical withdrawal care here?", answer: "This pathway provides scheduled psychotherapy. Ask a medical provider or local addiction medicine service about withdrawal management and other medical treatment." },
    ],
    sources: [{ label: "CAMH information on addiction and treatment options", url: `${camhIndex}/addiction` }],
  },
  {
    path: "/self-esteem-therapy-ottawa",
    title: "Self-esteem therapy",
    description: "Explore self-criticism, perfectionism and people-pleasing with a virtual therapist serving Ottawa and Ontario. Learn how to start with a specific situation.",
    appointmentType: "individual",
    scope: { concern: "self-esteem" },
    sections: [
      { heading: "When your own standards leave little room for you", body: "You might dismiss praise, replay a small mistake long after others have moved on or say yes before thinking about what you need. These patterns can be especially hard to see when other people value you for being reliable. You can start with the moment you noticed a decision was costing you more than you wanted." },
      { heading: "Looking at the rule underneath", body: "Therapy can give you space to examine what you expect of yourself and where that expectation came from. You might explore what you imagine would happen if you declined a request or allowed someone to see unfinished work. The therapist can help you choose a small, specific experiment and reflect on what actually happened." },
    ],
    faqs: [
      { question: "Do I need to talk about my childhood?", answer: "You choose the examples you bring. Some people find earlier experiences useful to explore, while others begin with the demands they are facing this week." },
      { question: "Is it reasonable to focus on setting one boundary?", answer: "Yes. A concrete goal such as asking for more time before agreeing to something gives you and your clinician a practical way to discuss progress." },
    ],
    sources: [psychotherapy],
  },
  {
    path: "/relationship-counselling-ottawa",
    title: "Relationship counselling",
    description: "Individual virtual counselling for relationship difficulties in Ottawa and Ontario, including boundaries, communication, uncertainty and changing expectations.",
    appointmentType: "individual",
    scope: { concern: "relationship-challenges" },
    sections: [
      { heading: "Space to think about your part in a relationship", body: "A friendship may have become one-sided, an extended family member may repeatedly cross a boundary, or you may be questioning what you want from a partnership. Individual relationship counselling gives you privacy to describe your experience and consider the choices that belong to you." },
      { heading: "From a recurring argument to a specific request", body: "You might take one recent conversation and look at what you hoped to say, what you actually said and what you would want to do differently. The session can also help you consider where a conversation would be unsafe or where another person’s behaviour limits the options available to you." },
    ],
    faqs: [
      { question: "Can I come if the other person does not want therapy?", answer: "Yes. You can attend alone and work on your own needs, communication and boundaries. The other person does not need to be a client." },
      { question: "What if we would both like to attend?", answer: "Use the couples therapy pathway for a partner, or ask about a family appointment for other relatives. The therapist can explain consent, confidentiality and the rate for that appointment type." },
    ],
    sources: [psychotherapy],
  },
  {
    path: "/life-transitions-therapy-ottawa",
    title: "Life transitions therapy",
    description: "Virtual counselling for adults navigating moves, retirement, changes in relationships, new responsibilities or uncertainty about their next steps.",
    appointmentType: "individual",
    scope: { concern: "life-transitions" },
    sections: [
      { heading: "When a welcome change still feels like a loss", body: "A promotion can mean losing the peers you relied on. Moving closer to family can take you away from familiar routines. Life changes can bring relief and uncertainty into the same day. Therapy can make room to talk about both, especially when others expect you to feel one particular way." },
      { heading: "Sorting what needs attention now", body: "A session might begin with what has changed in your week, which decisions have deadlines and what you miss. You can separate immediate practical demands from questions about identity or belonging that need more time. With your therapist you can decide which relationships, routines or values you want to carry forward." },
    ],
    faqs: [
      { question: "Can I start before the change happens?", answer: "Yes. You might use sessions to anticipate pressures, consider support and decide which conversations would make a move, retirement or new role easier to navigate." },
      { question: "What if there is no single decision to make?", answer: "You can focus on how day-to-day life feels different, what you are still adjusting to and how you would like to spend your time and energy." },
    ],
    sources: [psychotherapy],
  },
  {
    path: "/services/emotional-regulation",
    title: "Emotional regulation support",
    description: "Work with an Ontario therapist on noticing emotions earlier, understanding what they signal and choosing how to respond when they feel intense.",
    appointmentType: "individual",
    scope: { specialty: "Emotional resilience" },
    sections: [
      { heading: "Recognizing the moments before a reaction", body: "You might shut down during a disagreement, raise your voice before realizing how angry you feel or need hours to settle after a brief exchange. Understanding what builds up before and after those moments can help you identify where you have room to respond differently." },
      { heading: "Practising a response you can use", body: "With a therapist, you might walk through an incident slowly, notice physical cues and name the competing impulses you felt. Then you can practise one response, such as asking for time or saying what you need in a conversation. You can discuss tools drawn from cognitive or dialectical behaviour therapy and whether they suit your situation." },
    ],
    faqs: [
      { question: "Is the goal to stop feeling angry or upset?", answer: "Feelings can carry information about what matters to you. A goal might be recognizing anger earlier and choosing a response you can stand behind afterward." },
      { question: "Is this a comprehensive DBT program?", answer: "Valisen offers individual psychotherapy with clinicians who may draw on DBT skills. Ask about a referral if you are looking for a program with group skills training, individual treatment and between-session coaching." },
    ],
    sources: [{ label: "CAMH explanation of dialectical behaviour therapy", url: `${camhIndex}/dialectical-behaviour-therapy` }],
  },
  {
    path: "/services/culturally-responsive-psychotherapy",
    title: "Culturally responsive psychotherapy",
    description: "Explore virtual therapy that makes room for culture, identity, migration, family expectations and the meaning you give to your experiences.",
    appointmentType: "individual",
    scope: { concern: "cultural-adjustment" },
    sections: [
      { heading: "Deciding which parts of your story matter here", body: "Migration, racism, family expectations, a changing sense of belonging or tension between languages can shape what brings someone to therapy. Culture may also be a source of continuity, community or strength. You decide which of these experiences matter to your care and which you would prefer to leave outside the session." },
      { heading: "What to ask a potential therapist", body: "You might ask how they respond when someone describes an experience unfamiliar to them, how they adapt exercises to different family structures or how they handle misunderstandings. A specific conversation about what support looks like in your life can tell you more about fit than a shared background alone." },
    ],
    faqs: [
      { question: "Do I have to discuss immigration or identity?", answer: "No. You can focus on work, relationships, mood or any other concern within your therapist’s practice. You choose when cultural context is relevant." },
      { question: "Can I ask to work in a language other than English?", answer: "Yes. Current languages appear on each clinician’s profile. Tell intake which language you would like to use in sessions so the team can confirm the fit." },
    ],
    sources: [consent, { label: "OCSWSSW professional responsibilities to clients", url: "https://www.ocswssw.org/sop/principle-iii-responsibility-to-clients/" }],
  },
  {
    path: "/services/arabic-speaking-therapy",
    title: "Arabic-speaking therapy",
    description: "Find a therapist offering virtual psychotherapy in Arabic in Ontario. Ask about dialect, appointment language and what to expect from the consultation.",
    appointmentType: "individual",
    scope: { language: "Arabic" },
    sections: [
      { heading: "Using the words that come naturally", body: "A phrase you grew up hearing may carry a meaning that is hard to convey in English. Choosing an Arabic-speaking therapist lets you use the words you would use at home when discussing relationships, grief, worry or a recent experience. You can ask about dialect or a term that you want the therapist to understand." },
      { heading: "Agreeing on language and approach", body: "During the consultation, discuss whether you prefer Arabic throughout or move between Arabic and English. You can ask how the therapist would explain their approach or check that you have understood each other. Religious or cultural matters can be part of a session if you want them to be." },
    ],
    faqs: [
      { question: "How can I request an Arabic-language appointment?", answer: "Choose an Arabic-speaking clinician from the profiles on this page, or tell the intake team your language preference. You can leave personal details about your concern for the clinical conversation." },
      { question: "Will the administrative paperwork also be in Arabic?", answer: "Ask intake which documents are available in your preferred language. Your clinician can discuss how to ensure you understand consent and practical arrangements before starting." },
    ],
    sources: [consent],
  },
  {
    path: "/services/mandarin-speaking-therapy",
    title: "Mandarin-speaking therapy",
    description: "Explore Ontario virtual psychotherapy in Mandarin for stress, cultural adjustment, relationship pressures or changes in daily life.",
    appointmentType: "individual",
    scope: { language: "Mandarin" },
    sections: [
      { heading: "Talking about a concern in Mandarin", body: "Even people who use English comfortably at work may think in Mandarin when they remember a family conversation or describe a difficult feeling. Sessions in Mandarin can give you room to explain the words, relationships and expectations that matter to you, including parts of your life that have little to do with language or migration." },
      { heading: "Bringing a real example to the consultation", body: "You might ask how a therapist would approach the pressure of taking on a new role or feeling caught between obligations in two places. Hearing their explanation in Mandarin can help you decide whether their style works for you. You can also ask whether a strategy or exercise can be discussed in the language you use day to day." },
    ],
    faqs: [
      { question: "Can I use a mix of Mandarin and English?", answer: "Ask the clinician about switching languages. Some people prefer to describe an experience in the language in which it happened and reflect on it in another." },
      { question: "Does Mandarin availability include Cantonese?", answer: "Spoken-language availability is listed separately for each clinician. If you want an appointment in Cantonese or another language, ask intake to confirm available options." },
    ],
    sources: [consent],
  },
  {
    path: "/services/faith-sensitive-psychotherapy",
    title: "Faith-sensitive psychotherapy and Islamic counselling",
    description: "Discuss how faith, Islamic values or spiritual questions fit into virtual psychotherapy in Ontario. You choose whether and how to include them.",
    appointmentType: "individual",
    scope: { specialty: "Faith-integrated Islamic counselling" },
    sections: [
      { heading: "Choosing how faith enters the conversation", body: "Faith may be a source of comfort, part of a difficult decision or something you are re-examining. You may want space to discuss grief during a religious observance, family expectations or uncertainty about beliefs. A consultation lets you ask how a therapist works with the meaning these experiences have for you personally." },
      { heading: "Agreeing on the clinical focus", body: "If you want to include Islamic perspectives, explain what that would look like for you. The therapist can discuss how your priorities fit their clinical practice and where a faith leader might help with a religious question. You can return to this choice over time, including asking to focus on other areas of your life." },
    ],
    faqs: [
      { question: "Will the therapist bring religion into every session?", answer: "You decide whether to include spiritual or religious concerns in your goals. Tell the therapist if you want that focus to change." },
      { question: "Can I ask whether the approach fits my understanding of Islam?", answer: "Yes. An initial conversation is a good time to discuss the role of faith, how the clinician approaches differences in interpretation and when you would prefer separate spiritual guidance." },
    ],
    sources: [therapyGuide, consent],
  },
];

export const clinicServices: ClinicService[] = pages.map(page => ({
  ...page,
  slug: page.path.slice(page.path.lastIndexOf("/") + 1),
}));

export function getClinicService(slug: string): ClinicService | undefined {
  return clinicServices.find(service => service.slug === slug);
}

function providesService(therapist: Therapist, scope: ServiceScope): boolean {
  if ("concern" in scope) return therapist.matching.concernTags.includes(scope.concern);
  if ("language" in scope) return therapist.languages.includes(scope.language);
  if ("specialty" in scope) return therapist.specialties.includes(scope.specialty);
  if (scope.population === "Individuals") return therapist.matching.populations.includes("adults-18-plus");
  return therapist.populationsServed.includes(scope.population);
}

export function getServiceClinicians(service: ClinicService): Therapist[] {
  return getActiveTherapists().filter(therapist => providesService(therapist, service.scope));
}

export function getClinicianServices(therapist: Therapist): ClinicService[] {
  return clinicServices.filter(service => providesService(therapist, service.scope));
}
