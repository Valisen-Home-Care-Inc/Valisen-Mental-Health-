import type { FAQPageEntry } from "@/lib/faqTypes";

/**
 * Adult ADHD articles. Rules for editing them:
 * - Never suggest that having an experience means someone has ADHD.
 * - Valisen doesn't assess, diagnose or prescribe. Say who does.
 * - "Paralysis", "time blindness" and "RSD" are popular terms, not diagnoses.
 * - Say what therapy may help with. Never promise an outcome.
 */
const PUBLISHED = "2026-12-25";
const CATEGORY = { category: "ADHD and Focus", categorySlug: "adhd-focus", publishedDate: PUBLISHED, updatedDate: PUBLISHED };
const PILLAR = { href: "/adhd-therapy-ottawa", label: "ADHD therapy at Valisen" };

const SOURCES = {
  cbt: { label: "Liu et al., CBT for adults with ADHD: a meta-analysis of randomized trials (2023)", href: "https://pubmed.ncbi.nlm.nih.gov/36794797/" },
  livedExperience: { label: "Ginapp et al., Lived experiences of adults with ADHD: a review of 35 studies (2022)", href: "https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2022.949321/full" },
  selfEsteem: { label: "Pedersen et al., Self-esteem in adults with ADHD: a systematic review (2024)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11016209/" },
  emotion: { label: "Beheshti et al., Emotion dysregulation in adults with ADHD: a meta-analysis (2020)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7069054/" },
  comorbidity: { label: "Kessler et al., Adult ADHD in the United States (2006)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2859678/" },
  tiktok: { label: "Yeung et al., TikTok and ADHD: a study of content quality (2022)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9659797/" },
  nimh: { label: "National Institute of Mental Health, ADHD in Adults", href: "https://www.nimh.nih.gov/health/publications/adhd-what-you-need-to-know" },
  caddac: { label: "Centre for ADHD Awareness, Canada: who can assess and diagnose adults", href: "https://caddac.ca/about-adhd/ages-25/" },
  rsd: { label: "Cleveland Clinic, Rejection sensitive dysphoria", href: "https://my.clevelandclinic.org/health/diseases/24099-rejection-sensitive-dysphoria-rsd" },
  ohrc: { label: "Ontario Human Rights Commission, Medical documentation for accommodation requests", href: "https://www.ohrc.on.ca/en/ohrc-policy-position-medical-documentation-be-provided-when-disability-related-accommodation" },
};

export const ADHD_ARTICLES: Record<string, FAQPageEntry> = {
  "why-cant-i-start-tasks": {
    ...CATEGORY,
    question: "Why can't I start tasks, even when I want to?",
    metaTitle: "Why Can't I Start Tasks Even When I Want To? | Valisen",
    metaDescription:
      "You know what to do and still can't begin. Why that happens, why trying harder doesn't fix it, and seven things to try this week.",
    intro:
      "Wanting to do something and being able to begin are two different things. Starting asks you to pick a first step, put up with some discomfort and let go of what you're doing now. ADHD can make that harder. So can anxiety, perfectionism, depression, burnout and poor sleep. It isn't proof that you're lazy.",
    sections: [
      {
        h2: "What it feels like",
        paragraphs: [
          "You've had the email open for forty minutes. You know what it needs to say. You tell yourself you'll start at 2:00, then 2:30. You clean the kitchen instead. By evening you're worn out from a task you never touched.",
          "Then the deadline gets close enough to scare you, and you do the whole thing in an hour. So everyone, including you, decides you could have done it all along.",
        ],
      },
      {
        h2: "Why you might be stuck",
        paragraphs: ["More than one of these can be true at the same time."],
        points: [
          { title: "The task has no clear first step", body: "\"Do my taxes\" isn't one task. It's about twenty, and your mind can't start on something that vague." },
          { title: "It's boring, and the payoff is far away", body: "Many adults with ADHD describe attention that follows interest and urgency more than importance. That's why a crisis or a new hobby can get you moving when a form can't." },
          { title: "You're afraid of doing it badly", body: "If it has to be good, starting is a risk. Perfectionism often looks like procrastination from the outside." },
          { title: "You're anxious about what's inside", body: "The unopened bill or the message you owe someone gets heavier each day you avoid it. Avoiding it feels better for a minute, so you do it again." },
          { title: "You're low or running on empty", body: "Depression, burnout and lack of sleep all drain the energy it takes to begin, even for things you used to like." },
        ],
      },
      {
        h2: "Is this \"ADHD paralysis\"?",
        paragraphs: [
          "People use that phrase for freezing when there's too much to do or no obvious place to begin. It's a useful description of a feeling. It isn't a medical term or a diagnosis, and people without ADHD freeze too.",
          "ADHD becomes worth asking about when trouble starting is part of a bigger pattern: it goes back to childhood, it shows up in more than one part of your life, and it causes real problems.",
        ],
        internalLinks: [{ href: "/faq/could-it-be-adhd", label: "Could it be ADHD? Signs, look-alikes and next steps in Ontario" }],
      },
      {
        h2: "Seven things to try this week",
        paragraphs: ["Pick one or two. Doing all seven is its own kind of avoidance."],
        points: [
          { title: "Write the first physical action", body: "Swap \"do taxes\" for \"put the T4 on the desk.\" If you can't picture your hands doing it, make it smaller." },
          { title: "Set a timer for five minutes", body: "You're allowed to stop when it rings. Getting going is often the hardest part." },
          { title: "Make a bad version on purpose", body: "Write the worst possible first draft. You can fix a bad page. You can't fix an empty one." },
          { title: "Have someone nearby", body: "Sit with a friend, or stay on a call while you each do your own thing. Some people call this body doubling." },
          { title: "Set it up the night before", body: "Leave the document open or the running shoes by the door, so tomorrow starts one step in." },
          { title: "Use an if-then plan", body: "\"When I put my coffee down, I'll open the file.\" Tying it to something you already do saves you from deciding again." },
          { title: "Say what you're avoiding", body: "Finish the sentence \"I don't want to start this because…\" The answer tells you whether you need a smaller step, more information or some help." },
        ],
      },
      {
        h2: "How therapy can help",
        paragraphs: [
          "A therapist can help you work out which of these is getting in your way, then build ways of starting that suit you. They can also help with the guilt, which tends to make the next task harder.",
          "Cognitive Behavioural Therapy (CBT) has been tested with adults who have ADHD. A 2023 review of randomized trials found it reduced ADHD symptoms along with anxiety and low mood. Results vary from person to person, and you don't need a diagnosis to start.",
        ],
        callout:
          "If you've stopped being able to look after yourself, or you're thinking about suicide, don't wait for a therapy appointment. Call or text 9-8-8 any time, or call 911 if you're in immediate danger.",
        internalLinks: [PILLAR, { href: "/resources/five-signs-of-perfectionism", label: "Five signs of perfectionism" }],
      },
    ],
    faqs: [
      { question: "Why can I only work under pressure?", answer: "A close deadline makes a task urgent, and urgency can cut through boredom and doubt. It works, but it's a stressful way to live. Smaller, earlier deadlines with another person involved can give you some of the same push." },
      { question: "Why can I do things for other people but not myself?", answer: "Someone waiting on you gives a task a deadline and a reason. Tasks that are only for you often have neither. Telling someone your plan, or doing it alongside them, can help." },
      { question: "Is procrastination a sign of ADHD?", answer: "It can be part of ADHD, but nearly everyone procrastinates. On its own it doesn't tell you whether you have ADHD." },
    ],
    sources: [SOURCES.livedExperience, SOURCES.cbt, SOURCES.nimh],
    relatedSlugs: ["could-it-be-adhd", "why-do-i-feel-lazy", "am-i-burnt-out"],
    booking: { audience: "adhd", heading: "Tired of doing this by yourself?", intro: "Talk it through on a free 20-minute call. You don't need a diagnosis, a referral or a plan." },
  },

  "could-it-be-adhd": {
    ...CATEGORY,
    question: "Could it be ADHD, or is it something else?",
    metaTitle: "Could It Be ADHD? Adult Signs & Ontario Next Steps | Valisen",
    metaDescription:
      "How ADHD can look in adults, how it differs from anxiety, depression and burnout, and who can assess you in Ontario and what it costs.",
    intro:
      "It could be, but no video, quiz or article can tell you, including this one. ADHD starts in childhood, shows up in more than one part of life and causes real problems. Anxiety, depression, poor sleep and burnout can look very similar. In Ontario, a doctor or psychologist can assess you.",
    sections: [
      {
        h2: "How adults describe it",
        paragraphs: [
          "Adults don't usually say \"I'm hyperactive.\" They say things like the ones below. Lots of people relate to some of them. What matters is how often they happen, how long it's been going on, and what they cost you.",
        ],
        points: [
          { title: "Attention that won't go where you point it", body: "Rereading the same page, drifting off in meetings, then losing four hours to something interesting." },
          { title: "Losing track of time and things", body: "Being late when you tried not to be. Missing appointments with three reminders set. Looking for your keys again." },
          { title: "Trouble starting and finishing", body: "A closet of half-done projects, and simple forms that sit for months." },
          { title: "Restlessness on the inside", body: "You can sit still, but it's hard to relax and your mind keeps moving." },
          { title: "Acting before thinking", body: "Interrupting because you'll forget your point, buying things on impulse, saying yes too fast." },
        ],
      },
      {
        h2: "What else can look like ADHD",
        paragraphs: ["Trouble focusing is a symptom of many things. These clues can help you explain what's going on. They can't rule anything in or out."],
        lookalikes: [
          { name: "Anxiety", overlap: "Your mind races and you can't concentrate.", clue: "Focus drops when you're worried and comes back when the worry passes." },
          { name: "Depression", overlap: "You can't start things and forget a lot.", clue: "It began with a drop in mood or interest, and you used to manage fine." },
          { name: "Burnout or long-term stress", overlap: "Simple tasks feel huge.", clue: "It built up over months of too much, often around one job or role." },
          { name: "Poor sleep or sleep apnea", overlap: "You're foggy, irritable and forgetful.", clue: "You snore, wake up tired or rarely sleep enough." },
          { name: "Trauma", overlap: "You're on edge, distracted or zoned out.", clue: "It started after something happened, or gets worse around reminders." },
          { name: "Perimenopause, thyroid problems, medication, alcohol or cannabis", overlap: "Memory and focus slip.", clue: "It's new, or changed when your body, a prescription or a habit changed. Ask your doctor." },
        ],
      },
      {
        h2: "You can have both",
        paragraphs: [
          "It often isn't one or the other. In a large US survey, about 47% of adults with ADHD also had an anxiety disorder that year, compared with about 20% of adults without ADHD. About 38% had a mood disorder such as depression, compared with 11%.",
          "That's one reason a proper assessment looks at your whole history instead of one checklist.",
        ],
        internalLinks: [
          { href: "/faq/do-i-have-anxiety", label: "Do I have anxiety? Signs of an anxiety disorder" },
          { href: "/faq/am-i-depressed", label: "Am I depressed? Signs to look for" },
        ],
      },
      {
        h2: "Can I trust ADHD videos online?",
        paragraphs: [
          "They can help you feel less alone. Be careful about using them to decide. Canadian researchers reviewed 100 of the most popular ADHD videos on TikTok and rated 52 of them misleading.",
          "Many videos describe things almost everyone does. If one hit home, write down why, with real examples from your own life. That's more useful to a doctor than the video.",
        ],
      },
      {
        h2: "How to get assessed for ADHD in Ontario",
        paragraphs: [
          "Valisen doesn't assess or diagnose ADHD, and our therapists don't prescribe medication. These professionals can assess adults. Ask about their ADHD experience, wait time and full cost before you book.",
        ],
        points: [
          { title: "Your family doctor or nurse practitioner", body: "Usually the best place to start. Some assess ADHD themselves, and others refer you. They can also check for other causes. Visits to an OHIP doctor are covered, but some private clinics charge fees." },
          { title: "A psychiatrist", body: "Covered by OHIP with a referral. Can diagnose and prescribe. Waits vary a lot, so ask." },
          { title: "A psychologist", body: "No referral needed, but OHIP doesn't cover it. The Centre for ADHD Awareness, Canada puts the cost at roughly $1,000 to $4,000. Some benefits plans pay part. Psychologists can't prescribe." },
        ],
        callout:
          "Adults need to have had symptoms before age 12, so bring anything that shows what you were like as a child: report cards, or a parent or sibling who remembers.",
      },
      {
        h2: "What to bring to the appointment",
        paragraphs: [
          "Three or four real examples from work, home and relationships. What school was like for you. How you sleep. Any family history of ADHD. Your medications, and honest numbers for alcohol, cannabis and caffeine. And one sentence on why you're asking now.",
        ],
      },
      {
        h2: "Can I start therapy while I wait?",
        paragraphs: [
          "Yes. You can work on focus, overwhelm, emotions, anxiety or self-criticism before, during or after an assessment. If it turns out not to be ADHD, those problems were still worth working on.",
        ],
        internalLinks: [PILLAR, { href: "/faq/why-cant-i-start-tasks", label: "Why can't I start tasks, even when I want to?" }],
      },
    ],
    faqs: [
      { question: "Can you develop ADHD as an adult?", answer: "ADHD begins in childhood, but it isn't always noticed then. Some people cope until school, work or parenting asks more of them. If your trouble focusing is completely new, see your doctor to look for another cause." },
      { question: "Is ADHD missed in women?", answer: "It can be. Being quiet, distracted and hard on yourself gets less attention than being disruptive, and some women are treated for anxiety or depression first. If that sounds like you, tell the person assessing you." },
      { question: "Did I do too well in school to have ADHD?", answer: "Good grades don't rule it out. Tell the assessor how you got them, including the all-nighters and the help you had." },
    ],
    sources: [SOURCES.nimh, SOURCES.caddac, SOURCES.comorbidity, SOURCES.tiktok],
    relatedSlugs: ["why-cant-i-start-tasks", "do-i-have-anxiety", "am-i-depressed"],
    booking: { audience: "adhd", heading: "You don't have to know yet", intro: "Tell a therapist what's been going on, and ask whether therapy makes sense while you sort out the rest." },
  },

  "why-do-i-feel-lazy": {
    ...CATEGORY,
    question: "Why do I feel lazy, and so far behind everyone else?",
    metaTitle: "Why Do I Feel Lazy and Behind in Life? | Valisen",
    metaDescription:
      "If you care this much about not doing enough, lazy probably isn't the word. What else could be going on, and how to stop beating yourself up.",
    intro:
      "Someone who doesn't care about getting things done doesn't lie awake feeling bad about it. If you want to do more, keep trying and still fall short, \"lazy\" probably isn't the right word. Something is getting in the way. It might be depression, burnout, anxiety, ADHD, a health problem or simply too much on your plate.",
    sections: [
      {
        h2: "Where \"lazy\" comes from",
        paragraphs: [
          "For many people it started early. \"So much potential.\" \"Not living up to your ability.\" \"If you'd only apply yourself.\" Hear that enough and you start saying it to yourself.",
          "It also sticks because it seems to fit. You did great on Tuesday, so why not today? When your output goes up and down, people tend to call it a choice. You might too.",
        ],
      },
      {
        h2: "What might be going on instead",
        paragraphs: [],
        points: [
          { title: "Depression", body: "Low energy, less interest in things and a harsh inner voice. It can feel exactly like laziness from the inside." },
          { title: "Burnout", body: "You were fine, then too much went on for too long. A weekend off doesn't fix it." },
          { title: "ADHD", body: "Trouble starting, finishing and staying consistent that goes back to childhood and shows up in several parts of life." },
          { title: "Anxiety and perfectionism", body: "You avoid it because getting it wrong feels unbearable, then feel worse for avoiding it." },
          { title: "Something physical", body: "Poor sleep, low iron, thyroid problems, chronic pain and some medications can all drain you. If you're tired all the time, see your doctor first." },
        ],
        internalLinks: [
          { href: "/faq/am-i-depressed", label: "Am I depressed? Signs to look for" },
          { href: "/faq/could-it-be-adhd", label: "Could it be ADHD, or is it something else?" },
        ],
      },
      {
        h2: "Feeling behind in life",
        paragraphs: [
          "Everyone your age seems to have the house, the career, the clean kitchen. You're looking at what they show, and comparing it with everything you know about yourself.",
          "You may also be measuring against a life that was never set up for you. If you've been carrying an illness, a family, a move to a new country or an undiagnosed problem, you weren't running the same race.",
          "Some of the feeling is grief. That's common for people who find out about ADHD as adults. There can be relief, and also sadness about the years spent thinking it was a character flaw. Both make sense.",
        ],
      },
      {
        h2: "Why being hard on yourself doesn't work",
        paragraphs: [
          "It feels like the only thing keeping you going. Mostly it adds dread. If starting a task means facing how badly you've handled it so far, you'll avoid the task.",
          "In a review of studies on adults with ADHD, five of the six that used a comparison group found lower self-esteem in the ADHD group. The studies can't show what caused it. It does mean that if you feel this way, plenty of other people do too.",
        ],
      },
      {
        h2: "What to try",
        paragraphs: [],
        points: [
          { title: "Change the question", body: "Swap \"What's wrong with me?\" for \"What got in the way?\" The second one has answers you can use." },
          { title: "Write down what you did", body: "Your mind keeps a careful record of what you missed. Keep one of what you did, including the hard, invisible things." },
          { title: "Plan for a bad day", body: "Decide what the smallest acceptable version looks like, so a rough day doesn't turn into a lost week." },
          { title: "Tell one person the truth", body: "Shame gets louder when it's a secret." },
        ],
        callout:
          "If you feel hopeless, or you've had thoughts of ending your life, please reach out now. Call or text 9-8-8, day or night. If you're in immediate danger, call 911.",
      },
      {
        h2: "How therapy can help",
        paragraphs: [
          "Therapy gives you a place to pull apart what you do from who you are. You can look at where the \"lazy\" story came from, treat anxiety or low mood if that's part of it, and work out what you want when you're not measuring against everyone else.",
        ],
        internalLinks: [{ href: "/self-esteem-therapy-ottawa", label: "Self-esteem therapy" }, PILLAR],
      },
    ],
    faqs: [
      { question: "How do I know if I'm lazy or depressed?", answer: "Notice whether you've lost interest in things you used to enjoy, and whether your sleep, appetite or mood has changed for two weeks or more. If so, talk to a doctor or therapist. You don't need to be sure before you ask." },
      { question: "Is it too late to change?", answer: "No. People start therapy, get diagnosed and change direction at every age. You also don't have to change everything for life to feel better." },
    ],
    sources: [SOURCES.selfEsteem, SOURCES.livedExperience],
    relatedSlugs: ["why-cant-i-start-tasks", "am-i-depressed", "am-i-burnt-out"],
    booking: { audience: "adhd", heading: "Talk to someone who won't tell you to try harder", intro: "The first call is free and takes 20 minutes. Tell us as much or as little as you want." },
  },

  "adhd-emotional-regulation": {
    ...CATEGORY,
    question: "Why are my emotions so intense, and is it ADHD?",
    metaTitle: "ADHD and Emotions: Anger, Rejection & Overreacting | Valisen",
    metaDescription:
      "Zero to a hundred, then hours of guilt. How ADHD and emotions connect, what rejection sensitive dysphoria means, and what to do in the moment.",
    intro:
      "Many adults with ADHD say their feelings come on fast, hit hard and take a long time to settle. Research backs that up, although big emotions aren't one of the official signs of ADHD. Anxiety, depression, trauma, bipolar disorder and lack of sleep can cause them too, so it's worth looking at the whole picture.",
    sections: [
      {
        h2: "What it can look like",
        paragraphs: [
          "A small thing goes wrong and you're furious. Ten minutes later you're fine, and everyone else is still upset. Or a one-line comment from your manager stays with you all week. You replay a conversation at 1 a.m., looking for what you did wrong.",
          "Then comes the guilt, and the apologies, and the promise that it won't happen again.",
        ],
      },
      {
        h2: "What the research says",
        paragraphs: [
          "A review that combined 13 studies found a large difference: adults with ADHD had much more trouble managing emotions than adults without it. The studies varied a lot, so the exact size of the gap is uncertain.",
          "It could be partly that noticing a feeling and pausing before you act both take attention. Years of being corrected and criticized may also leave you braced for more. Researchers are still working out how it fits together.",
        ],
      },
      {
        h2: "What is rejection sensitive dysphoria (RSD)?",
        paragraphs: [
          "RSD is a name some people use for intense pain when they feel rejected, criticized or left out. It isn't an official diagnosis or a recognized symptom of ADHD, and there isn't much research on it yet.",
          "The pain itself is real, whatever you call it. Fear of rejection also shows up in social anxiety, depression and after trauma or bullying. A therapist can work with it without needing the label.",
        ],
      },
      {
        h2: "What to do in the moment",
        paragraphs: ["Practise these when you're calm. They're hard to remember for the first time in the middle of a fight."],
        points: [
          { title: "Leave before you say it", body: "\"I need ten minutes, and I'm coming back.\" Say both parts, then come back." },
          { title: "Do something physical", body: "Walk fast, take the stairs, or breathe out for longer than you breathe in. Give your body a few minutes before you try to reason with yourself." },
          { title: "Name it", body: "\"I'm embarrassed\" is more useful than \"you're being unfair.\" Anger often has another feeling under it." },
          { title: "Wait to send it", body: "Write the message, then leave it until tomorrow." },
          { title: "Check the story", body: "You know what they said. You're guessing what they meant. What else could it be?" },
        ],
      },
      {
        h2: "After you've lost your temper",
        paragraphs: [
          "Apologize for what you did, without explaining it away. \"I yelled. That wasn't okay. I'm going to step out sooner next time.\" Then look for what made it more likely: hunger, no sleep, a long day of holding it together.",
          "ADHD may help explain a reaction. It doesn't make it okay to frighten or hurt someone.",
        ],
        callout:
          "If you're afraid you might hurt yourself or someone else, call 911. You can call or text 9-8-8 any time if you're thinking about suicide.",
      },
      {
        h2: "How therapy can help",
        paragraphs: [
          "Therapists often use Cognitive Behavioural Therapy (CBT) to work on the thoughts that feed a reaction, and skills from Dialectical Behaviour Therapy (DBT) for riding out strong feelings and handling conflict. A 2023 review found CBT reduced both ADHD symptoms and emotional symptoms such as anxiety and low mood in adults with ADHD.",
          "See a doctor as well if you have stretches of days with very little sleep, lots of energy and risky decisions. That can be a sign of bipolar disorder, which needs different care.",
        ],
        internalLinks: [
          PILLAR,
          { href: "/faq/therapy-approaches", label: "What's the difference between CBT and DBT?" },
          { href: "/faq/adhd-and-relationships", label: "How ADHD affects relationships" },
        ],
      },
    ],
    faqs: [
      { question: "Why do I replay conversations in my head?", answer: "Your mind may be looking for a mistake to fix so it won't happen again. It's common in social anxiety, and many people with ADHD describe it too. Setting a time to think it over, then doing something that takes your hands and attention, can help break the loop." },
      { question: "Is anger a symptom of ADHD?", answer: "Anger isn't on the official list, though quick frustration is common in adults with ADHD. If anger is hurting your relationships or your job, it's worth getting help whatever the cause." },
      { question: "Why do I cry when I'm frustrated or criticized?", answer: "Crying is one way your body lets out strong feeling. It doesn't mean you're weak or manipulative. If it happens often and gets in your way, a therapist can help you look at what sets it off." },
    ],
    sources: [SOURCES.emotion, SOURCES.cbt, SOURCES.rsd],
    relatedSlugs: ["adhd-and-relationships", "could-it-be-adhd", "do-i-have-anxiety"],
    booking: { audience: "adhd", heading: "Work on it before the next blow-up", intro: "Talk with a therapist about what sets you off and what you'd like to do differently. The first call is free." },
  },

  "adhd-and-relationships": {
    ...CATEGORY,
    question: "How does ADHD affect relationships?",
    metaTitle: "ADHD and Relationships: Why You Keep Fighting | Valisen",
    metaDescription:
      "\"You never listen.\" \"You treat me like a kid.\" How ADHD can turn partners into parent and child, and what each of you can do about it.",
    intro:
      "ADHD can make one partner feel ignored and the other feel constantly criticized. Forgotten plans look like not caring. Reminders sound like nagging. Neither of you is making it up, and it's usually the pattern between you that needs work, more than either person.",
    sections: [
      {
        h2: "What each of you might be feeling",
        paragraphs: [],
        points: [
          { title: "If you have ADHD", body: "\"I heard them, and then it was gone. They think I don't care. I'm trying all the time, and all anyone sees is what I missed.\"" },
          { title: "If your partner has ADHD", body: "\"I'm the calendar, the reminder and the backup plan. I don't want to be their parent. I want to be able to count on them.\"" },
        ],
      },
      {
        h2: "The parent and child trap",
        paragraphs: [
          "Something gets forgotten, so one person starts reminding. The reminders feel like being managed, so the other tunes out or gets defensive. More gets missed. Soon one of you is in charge of everything, the other can't do anything right, and nobody feels attracted to anybody.",
          "Reminding harder keeps it going. So does promising to do better without changing how things get done.",
        ],
      },
      {
        h2: "When conversations go wrong",
        paragraphs: [
          "Interrupting is often about not losing the thought, and it still leaves the other person feeling unheard. Zoning out halfway through a story hurts, even when it isn't about interest.",
          "It's fair for your partner to be hurt. It's also fair to say \"I lost you for a second. Can you say that again?\"",
        ],
      },
      {
        h2: "What to try together",
        paragraphs: [],
        points: [
          { title: "Give whole jobs, not tasks", body: "One person owns dinner from noticing to dishes. The other doesn't check. Handing out pieces keeps one of you as the manager." },
          { title: "Let something else do the reminding", body: "A shared calendar, an alarm or a list on the door. It's easier to hear from a phone than from someone you love." },
          { title: "Say if it's a good time", body: "\"Can you listen for five minutes?\" works better than starting mid-scroll." },
          { title: "Have one weekly check-in", body: "Twenty minutes, same time, with a list. It keeps logistics out of the rest of the week." },
          { title: "Notice what went right", body: "Say it out loud. If the only feedback is about mistakes, people stop trying." },
        ],
      },
      {
        h2: "ADHD explains some things, not everything",
        paragraphs: [
          "If you have ADHD, it's your job to find ways to follow through, and you can ask for help with that. If your partner has it, you can be understanding and still have limits. Both are part of a fair relationship.",
        ],
        callout:
          "ADHD doesn't explain hitting, threats or controlling someone. If you don't feel safe, call the Assaulted Women's Helpline at 1-866-863-0511, or 211 to find local support. If you're in immediate danger, call 911.",
      },
      {
        h2: "Individual or couples therapy?",
        paragraphs: [
          "Couples therapy makes sense if the same fights keep coming back, or you've slipped into parent and child roles. Individual therapy fits if you want to work on your own follow-through, reactions or guilt. Some people do both.",
          "If one of you hasn't been diagnosed, you can still come. Therapy can work on what's happening between you without settling that question first.",
        ],
        internalLinks: [
          { href: "/online-couples-therapy-ontario", label: "Online couples therapy in Ontario" },
          { href: "/faq/same-fight-over-and-over", label: "Why do we keep having the same fight?" },
          PILLAR,
        ],
      },
    ],
    faqs: [
      { question: "My partner says I don't listen. Is that ADHD?", answer: "It could be, or it could be stress, tiredness, your phone or how the two of you talk. If it happens with everyone and always has, ADHD is worth asking your doctor about." },
      { question: "How do I tell my partner I think they have ADHD?", answer: "Pick a calm time and talk about what you see, not a label. \"I've noticed how hard mornings are for you, and I wonder if there's a reason.\" Leave the decision about getting assessed to them." },
      { question: "Does ADHD affect friendships too?", answer: "It can. Forgetting to reply for weeks doesn't mean you don't care, but friends may read it that way. A short, honest message, or a regular plan that doesn't need organizing each time, can help." },
    ],
    sources: [SOURCES.livedExperience, SOURCES.emotion],
    relatedSlugs: ["same-fight-over-and-over", "adhd-emotional-regulation", "partner-wont-go-to-couples-therapy"],
    booking: { audience: "adhd", heading: "Come together or on your own", intro: "Book a free 20-minute call and ask which would help more. Only one of you needs to do this." },
  },

  "adhd-at-work": {
    ...CATEGORY,
    question: "Why do I struggle so much at work when I know I'm capable?",
    metaTitle: "ADHD at Work: Mistakes, Burnout & Your Rights | Valisen",
    metaDescription:
      "Careless mistakes, last-minute panic, dreading reviews. How ADHD can show up at work, what to change first, and how to ask for help in Ontario.",
    intro:
      "Being good at your job and being good at the parts around it are different skills. Email, deadlines, meetings and details lean on attention and planning. ADHD can make those harder, and so can anxiety, burnout, poor sleep or a job that's simply too much. You can work on it without knowing the cause.",
    sections: [
      {
        h2: "What it can look like",
        paragraphs: [
          "You solve the problem nobody else could, then forget to send it. You read your work three times and still miss the wrong date. You finish everything the night before, get praised for it, and wonder how long you can keep doing this.",
          "Reviews say \"great ideas, needs to be more consistent.\" You dread one-on-ones. You're sure someone's about to find out you're faking it.",
        ],
      },
      {
        h2: "Why you're so tired",
        paragraphs: [
          "If you're working twice as hard to look organized, that effort doesn't show up anywhere, except in how you feel at 6 p.m. People sometimes call this masking or ADHD burnout. Neither is a diagnosis, but the exhaustion is real.",
          "If you're constantly drained, dreading work and getting less done, look at burnout too. It needs rest and less load, and better planning alone won't fix it.",
        ],
        internalLinks: [{ href: "/faq/am-i-burnt-out", label: "Am I burnt out, or is it something more serious?" }],
      },
      {
        h2: "What to change first",
        paragraphs: ["Fix the problem that causes the most trouble, not the one that bothers you most."],
        points: [
          { title: "If you miss details", body: "Use a short checklist for the errors you actually make. Check on paper or out loud, and never right after you finish." },
          { title: "If you lose track of requests", body: "Keep one list. If someone asks you in the hallway, say \"Can you send me that?\"" },
          { title: "If you leave it until the last minute", body: "Ask for a check-in halfway. A real person expecting a draft works better than a date you made up." },
          { title: "If you can't focus", body: "Protect one block a day with notifications off. Put your hardest task there, not your email." },
          { title: "If meetings lose you", body: "Take notes by hand, ask for the agenda first, and end by saying back what you agreed to do." },
        ],
      },
      {
        h2: "Asking for accommodations in Ontario",
        paragraphs: [
          "Under Ontario's Human Rights Code, employers have a duty to accommodate employees with disabilities, up to the point of undue hardship. ADHD can count as a disability. In general you need to explain what you have trouble with and what would help, and you may be asked for a note from a health professional. You usually don't have to share your diagnosis.",
          "Things people ask for include written instructions, a quieter place to work, headphones, flexible start times, and clear priorities or shorter check-ins.",
          "Whether to tell your manager is a personal choice. Think about how they've handled this before and what you need from them. You can also go to HR or your union first.",
        ],
        callout:
          "This is general information, not legal advice. For your own situation, contact the Human Rights Legal Support Centre, your union or an employment lawyer.",
      },
      {
        h2: "How therapy can help",
        paragraphs: [
          "Therapy can help you build systems you'll keep using, handle the dread before reviews, and loosen the belief that you're one mistake away from being found out. It's also a place to work out whether the problem is you, the job or the match between them.",
        ],
        internalLinks: [PILLAR, { href: "/stress-therapy-ottawa", label: "Stress and burnout therapy" }],
      },
    ],
    faqs: [
      { question: "Why do I make careless mistakes at work?", answer: "Attention drops when work is repetitive, rushed or interrupted, and more so when you're tired or anxious. ADHD can add to it. Notice when the mistakes happen, because that tells you what to change." },
      { question: "Do I need a diagnosis to get accommodations?", answer: "You may need a health professional to confirm that you have limits related to a disability, and what would help. Employers generally aren't entitled to the diagnosis itself. Ask your doctor what they can write." },
      { question: "Should I quit my job?", answer: "Try not to decide in your worst week. If you can, change one or two things first and see what's left. Some jobs really are a bad match, and it helps to know which parts before you pick the next one." },
    ],
    sources: [SOURCES.ohrc, SOURCES.livedExperience, SOURCES.nimh],
    relatedSlugs: ["am-i-burnt-out", "why-cant-i-start-tasks", "could-it-be-adhd"],
    booking: { audience: "adhd", heading: "Get some help with the work side of things", intro: "Evening consultation times are available, depending on the therapist. The first 20-minute call is free." },
  },
};

export const ADHD_ARTICLE_SLUGS = Object.keys(ADHD_ARTICLES);
