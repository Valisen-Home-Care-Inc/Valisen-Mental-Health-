import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import EmbeddedConsultationForm from "@/components/EmbeddedConsultationForm";
import FeaturedTherapists from "@/components/FeaturedTherapists";
import NavBar from "@/components/NavBar";
import StickyBookingBar from "@/components/StickyBookingBar";
import { ADHD_ARTICLES } from "@/lib/adhdArticles";
import type { FAQPageEntry } from "@/lib/faqTypes";
import { getSpecialty, therapistsForSpecialty } from "@/lib/specialties";
import Footer from "@/components/Footer";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { MATCHING_FORM_URL } from "@/lib/intake";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/siteConfig";
import { BenefitsExamples, ProviderComparison } from "@/components/CostGuide";
import TherapistFeeTable from "@/components/TherapistFeeTable";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { getLiveLanguagePages } from "@/lib/languagePages";
import {
  CONSULTATION_DURATION_MINUTES,
  COUPLES_PRICE_TEXT,
  THERAPY_PRICE_RANGE,
  THERAPY_PRICE_RANGE_SHORT,
  getAcceptingTherapists,
  getVerifiedLanguages,
  joinList,
} from "@/lib/therapists";

const LANGUAGES = getVerifiedLanguages();
const LANGUAGE_LIST = joinList(LANGUAGES);
const DIRECT_BILLERS = directBillingProviderNames();

/** "Meryem and Salima offer therapy in Arabic; Dayong in Mandarin; …" */
const WHO_SPEAKS_WHAT = LANGUAGES.filter((language) => language !== "English")
  .map((language) => {
    const names = getAcceptingTherapists()
      .filter((therapist) => therapist.languages.includes(language))
      .map((therapist) => therapist.name.split(" ")[0]);
    return `${joinList(names)} ${names.length === 1 ? "offers" : "offer"} sessions in ${language}.`;
  })
  .join(" ");

/** Articles without their own publishedDate first went live together on this date (Git history). */
const PUBLISHED_DATE = "2026-06-03";

// ─── Page Content ─────────────────────────────────────────────────────────────

const FAQ_PAGES: Record<string, FAQPageEntry> = {
  ...ADHD_ARTICLES,

  "am-i-depressed": {
    question: "Am I depressed? How do I know if what I'm feeling is depression?",
    category: "Mental Health Signs",
    categorySlug: "mental-health-signs",
    metaTitle: "Am I Depressed? Signs of Depression Explained | Valisen Ottawa",
    metaDescription:
      "Wondering if you're depressed? Learn the real signs of depression, how it differs from sadness, and when to seek support. Ottawa therapists answer clearly.",
    updatedDate: "2026-12-20",
    intro:
      "Depression is one of the most common and most misunderstood mental health conditions. Many people spend months — or years — wondering whether what they're experiencing is \"just a rough patch\" or something that deserves professional attention. This page is here to help you answer that question honestly.",
    sections: [
      {
        h2: "What depression actually feels like",
        paragraphs: [
          "Depression is not simply feeling sad. It is a clinical condition that reshapes how you think, how you experience your body, and how you relate to the world around you. The classic picture includes a persistent low mood or emptiness lasting most days for at least two weeks, a noticeable loss of interest in things that once gave you pleasure (this is called anhedonia), changes in appetite or weight, disrupted sleep, low energy or a constant sense of fatigue, difficulty concentrating or making decisions, and feelings of worthlessness or excessive guilt.",
          "But depression has a wide range of presentations. Some people with depression do not feel sad at all — they feel flat, numb, or emotionally absent. Others experience it primarily as irritability or agitation rather than sorrow. Depression can manifest through physical symptoms: unexplained headaches, digestive problems, or body pain with no clear medical cause are all consistent with how depression affects the nervous system.",
          "In men especially, depression often shows up as anger, recklessness, or substance use rather than the tearful withdrawal that popular culture tends to portray. This is one of the reasons depression frequently goes unrecognized and untreated in men.",
        ],
      },
      {
        h2: "Depression vs. a difficult period — how to tell the difference",
        paragraphs: [
          "Life brings grief, loss, disappointment, and stress. Feeling low after a breakup, a job loss, or a bereavement is a normal human response — not necessarily depression. The key clinical distinction is duration, pervasiveness, and functional impairment. When difficult feelings persist for more than two weeks with little to no relief, affect multiple areas of your life simultaneously, and begin to interfere with your ability to work, maintain relationships, or take care of yourself, that pattern is consistent with a depressive episode rather than a natural stress response.",
          "Another useful signal is what happens when circumstances briefly improve. In a normal low mood, a nice evening out, a piece of good news, or a connection with a friend can genuinely lift things. In clinical depression, even positive events tend not to shift the underlying heaviness for long — or at all.",
        ],
        callout:
          "If you have had recurring thoughts of death or suicide, please reach out for support immediately. Call or text 9-8-8, Canada's Suicide Crisis Helpline, at any hour. If you are in immediate danger, call 911 or go to your nearest emergency department.",
      },
      {
        h2: "Common types of depression",
        paragraphs: [
          "Major Depressive Disorder (MDD) is what most people mean when they say depression — episodes of significant impairment lasting at least two weeks. Persistent Depressive Disorder (dysthymia) is a lower-grade but longer-lasting depression that can persist for years without meeting the full criteria for MDD. Seasonal Affective Disorder (SAD) follows a seasonal pattern, typically worsening in fall and winter. Postpartum depression affects parents in the weeks and months after childbirth and is far more serious than the \"baby blues.\" Bipolar disorder involves depressive episodes that alternate with periods of elevated or irritable mood.",
          "A trained clinician can help you identify which type of depression best fits your experience, which matters because treatment approaches differ.",
        ],
      },
      {
        h2: "When to seek support",
        paragraphs: [
          "If several of the signs above have been present most days for two or more weeks, it is worth speaking with a mental health professional — even if you are not certain what you are experiencing is depression. You do not need a confirmed diagnosis to start therapy. A therapist can help you understand what you are going through, even if the full picture is still unclear.",
          "Depression is one of the most treatable mental health conditions. Evidence-based approaches like Cognitive Behavioural Therapy (CBT), Interpersonal Therapy (IPT), and others have strong research support. Many people experience significant improvement within weeks of starting structured therapy.",
        ],
        internalLinks: [
          { href: "/depression-therapy-ottawa", label: "Learn about depression therapy at Valisen" },
          { href: "/faq/am-i-burnt-out", label: "Am I burnt out, or is this something more serious?" },
        ],
      },
    ],
    sources: [
      {
        label: "CAMH, Depression",
        href: "https://www.camh.ca/en/health-info/mental-illness-and-addiction-index/depression",
      },
    ],
    relatedSlugs: ["am-i-burnt-out", "do-i-have-anxiety", "trauma-signs"],
  },

  "do-i-have-anxiety": {
    question: "Do I have anxiety? What are the signs of an anxiety disorder?",
    category: "Mental Health Signs",
    categorySlug: "mental-health-signs",
    metaTitle: "Do I Have Anxiety? Signs of an Anxiety Disorder | Valisen Ottawa",
    metaDescription:
      "Wondering if your worry is normal or an anxiety disorder? Learn the signs of anxiety, the types of anxiety disorders, and when therapy can help.",
    updatedDate: "2026-12-20",
    intro:
      "Anxiety is a normal part of being human. Your nervous system is designed to produce worry and alertness in the face of genuine threat. An anxiety disorder is different — it is when that alarm system becomes overactive, triggering distress that is disproportionate to the situation, difficult to control, and persistent enough to interfere with your daily life.",
    sections: [
      {
        h2: "Signs of an anxiety disorder",
        paragraphs: [
          "The defining feature of an anxiety disorder is worry or fear that feels out of proportion to the actual threat and does not resolve once the stressor passes. Common signs include: constant or near-daily worry that is hard to switch off, a racing heart, chest tightness, or shortness of breath without a clear physical cause, trouble falling or staying asleep because of racing thoughts, avoidance of situations or places that trigger fear, irritability or restlessness, difficulty concentrating because your mind keeps anticipating problems, and physical symptoms like nausea, dizziness, or muscle tension during or before stressful situations.",
          "The worry in anxiety disorders often has a forward-looking, \"what if\" quality. You may find yourself running through worst-case scenarios, planning obsessively for unlikely catastrophes, or reassurance-seeking in ways that provide only temporary relief before the worry returns.",
        ],
      },
      {
        h2: "Types of anxiety disorders",
        paragraphs: [
          "Generalized Anxiety Disorder (GAD) involves persistent, hard-to-control worry across multiple life domains — health, relationships, work, finances — for at least six months. Social anxiety disorder is an intense fear of social situations and of being judged or humiliated by others. Panic disorder involves recurrent, unexpected panic attacks — sudden surges of intense fear with physical symptoms like racing heart, dizziness, and a terrifying sense of losing control — accompanied by ongoing concern about future attacks.",
          "Specific phobias involve intense fear of a particular object or situation (flying, blood, spiders) that is disproportionate to actual danger. Agoraphobia is a fear of situations where escape might be difficult or help unavailable, such as crowded places, public transit, or being alone outside. Health anxiety (sometimes called illness anxiety) is marked by excessive fear of having or developing a serious illness despite medical reassurance.",
          "Obsessive-Compulsive Disorder (OCD) and Post-Traumatic Stress Disorder (PTSD) share features with anxiety disorders but are now classified separately — though both involve significant anxiety and are treated by many of the same therapeutic approaches.",
        ],
      },
      {
        h2: "When is anxiety a disorder versus normal worry?",
        paragraphs: [
          "The clinical threshold is whether anxiety is causing significant distress or impairment in your life. If worry is consuming a large portion of your day, leading you to avoid situations you would otherwise value, affecting your sleep or relationships, or making you feel physically unwell on a regular basis, those are signs worth exploring with a professional.",
          "It is also worth noting that anxiety and depression frequently co-occur — many people experience both. If you are noticing signs of both, that is common and does not make treatment more complicated. A good therapist can work with both presentations simultaneously.",
        ],
        internalLinks: [
          { href: "/anxiety-therapy-ottawa", label: "Learn about anxiety therapy at Valisen" },
          { href: "/faq/stress-vs-anxiety", label: "What is the difference between stress and an anxiety disorder?" },
          { href: "/faq/could-it-be-adhd", label: "Can't focus? How to tell anxiety from ADHD" },
        ],
      },
    ],
    sources: [
      {
        label: "CAMH, Anxiety disorders: An information guide (PDF)",
        href: "https://www.camh.ca/-/media/health-info-files/publications/anxiety-disorders-information-guide2024-pdf.pdf",
      },
      {
        label: "CAMH, Understanding anxiety",
        href: "https://www.camh.ca/en/camh-news-and-stories/understanding-anxiety",
      },
    ],
    relatedSlugs: ["stress-vs-anxiety", "am-i-depressed", "trauma-signs"],
  },

  "stress-vs-anxiety": {
    question: "What is the difference between stress and an anxiety disorder?",
    category: "Mental Health Signs",
    categorySlug: "mental-health-signs",
    metaTitle: "Stress vs Anxiety: What Is the Difference? | Valisen Ottawa",
    metaDescription:
      "Stress and anxiety feel similar but are clinically different. Learn how to tell them apart and when anxiety becomes a disorder that responds well to therapy.",
    updatedDate: "2026-12-20",
    intro:
      "Stress and anxiety share many of the same physical sensations — a racing heart, tension headaches, difficulty sleeping — and people often use the two words interchangeably. But understanding the distinction matters, because the two have different origins and respond to different approaches.",
    sections: [
      {
        h2: "What stress is",
        paragraphs: [
          "Stress is a response to an identifiable external demand. A deadline, a conflict with someone you care about, a financial pressure, an upcoming medical procedure — these are stressors, and the stress response they trigger is your nervous system's way of mobilizing resources to meet them. Stress is time-limited and proportionate: it tends to escalate when the demand is present and ease once circumstances change.",
          "Stress in appropriate doses is not harmful — in fact, some stress sharpens focus and motivation. Chronic stress over months or years without adequate recovery, however, wears down the body and mind and can increase vulnerability to both physical illness and mental health conditions.",
        ],
      },
      {
        h2: "What makes anxiety different",
        paragraphs: [
          "Anxiety, as a clinical condition, tends to persist even in the absence of an immediate, identifiable stressor. The worry in anxiety disorders attaches to future possibilities, hypothetical risks, or social judgments — things that may never happen or that are objectively unlikely. The nervous system behaves as though there is danger present when, objectively, there is not.",
          "A useful way to think about it: stress is typically triggered by the present situation, while anxiety is triggered by anticipated futures. When you remove the stressor, stress tends to ease; anxiety often remains because it does not depend on any single external cause.",
          "The other key difference is pervasiveness. Stress is often domain-specific — you are stressed about work, or about a relationship, but not about everything simultaneously. Generalized anxiety involves worry that hops between subjects, returning to new concerns even after the original one is resolved.",
        ],
      },
      {
        h2: "When to consider therapy",
        paragraphs: [
          "A useful rule of thumb: if the distress has a clear, proportionate cause and reliably eases when circumstances improve, it is more likely stress. If it is persistent, hard to explain, attaches to multiple areas of life without a single clear trigger, and interferes with your functioning despite nothing being objectively \"wrong\" — that pattern is more consistent with an anxiety disorder.",
          "Both stress and anxiety respond well to therapy, though the focus differs. For stress, therapy often focuses on sustainable coping strategies, boundary-setting, and life restructuring. For anxiety disorders, evidence-based approaches like Cognitive Behavioural Therapy (CBT) address the thought patterns and avoidance behaviours that maintain the anxiety cycle.",
        ],
        internalLinks: [
          { href: "/anxiety-therapy-ottawa", label: "Anxiety therapy at Valisen" },
          { href: "/stress-therapy-ottawa", label: "Stress therapy at Valisen" },
        ],
      },
    ],
    sources: [
      {
        label: "American Psychological Association, What's the difference between stress and anxiety?",
        href: "https://www.apa.org/topics/stress/anxiety-difference",
      },
    ],
    relatedSlugs: ["do-i-have-anxiety", "am-i-burnt-out", "therapy-approaches"],
  },

  "am-i-burnt-out": {
    question: "Am I burnt out, or is it something more serious?",
    category: "Mental Health Signs",
    categorySlug: "mental-health-signs",
    metaTitle: "Am I Burnt Out? Burnout vs Depression Explained | Valisen Ottawa",
    metaDescription:
      "Burnout and depression share symptoms but have different causes and treatments. Ottawa therapists explain how to tell them apart and what to do next.",
    updatedDate: "2026-12-20",
    intro:
      "Burnout has become one of the most widely used terms in mental health conversations — and one of the most misunderstood. Its effects are real and can be serious, but it is not the same as depression, and knowing the difference affects how you recover.",
    sections: [
      {
        h2: "What burnout actually is",
        paragraphs: [
          "Burnout is a state of chronic exhaustion that develops after prolonged exposure to overwhelming, unsustainable demands — most commonly in a work context, but also in caregiving roles, parenting, or other high-responsibility environments. The World Health Organization uses the word only for work. It describes burnout as an occupational phenomenon rather than a medical condition, with three parts: exhaustion, growing distance from or cynicism about your job, and feeling less effective at it.",
          "People experiencing burnout describe it as a kind of deep tiredness that rest does not fix, a growing numbness or cynicism toward things that used to feel meaningful, and a creeping sense of going through the motions without really being present.",
        ],
      },
      {
        h2: "How burnout differs from depression",
        paragraphs: [
          "The clinical distinction between burnout and depression is one of the most important and genuinely difficult distinctions in mental health. They can look nearly identical from the outside, and they frequently co-occur — burnout that is not addressed often develops into clinical depression over time.",
          "The key differentiating factor is context-dependence. Burnout is largely driven by the external environment: it typically centres on the work or role that has depleted you, and it tends to lift — at least partially — with meaningful time away from that context. Depression, by contrast, is more pervasive. It tends to colour every domain of life, not just the depleting one, and does not reliably improve with rest alone.",
          "The most telling question: if you took four weeks of genuine, complete rest from the draining role — no emails, no caregiving, full recovery conditions — would you begin to feel like yourself again? If the answer is yes, the picture is more consistent with burnout. If the emptiness and hopelessness would follow you regardless of circumstances, that pattern is more consistent with clinical depression.",
        ],
      },
      {
        h2: "What to do",
        paragraphs: [
          "Either way, therapy is an effective first step. A therapist can help you identify what is driving the exhaustion — whether it is a specific environmental situation, underlying patterns in how you take on responsibility, a depressive episode, or some combination — and build a sustainable path forward. Trying to self-diagnose and push through burnout without structural change rarely works; the conditions that created the burnout tend to recreate it.",
        ],
        internalLinks: [
          { href: "/depression-therapy-ottawa", label: "Depression therapy at Valisen" },
          { href: "/faq/am-i-depressed", label: "How do I know if what I'm feeling is depression?" },
          { href: "/faq/adhd-at-work", label: "Why do I struggle at work when I know I'm capable?" },
        ],
      },
    ],
    sources: [
      {
        label: "World Health Organization, Burn-out an occupational phenomenon",
        href: "https://www.who.int/standards/classifications/frequently-asked-questions/burn-out-an-occupational-phenomenon",
      },
    ],
    relatedSlugs: ["am-i-depressed", "stress-vs-anxiety", "how-often-therapy"],
  },

  "trauma-signs": {
    question: "How do I know if I have trauma or PTSD?",
    category: "Mental Health Signs",
    categorySlug: "mental-health-signs",
    metaTitle: "Do I Have Trauma or PTSD? Signs and What to Do | Valisen Ottawa",
    metaDescription:
      "Trauma and PTSD look different for everyone. Ottawa therapists explain the signs, types of trauma, and how evidence-based therapy like EMDR can help.",
    updatedDate: "2026-12-20",
    intro:
      "Trauma is not defined by what happened to you — it is defined by the impact that experience continues to have on your nervous system and your life. Two people can have similar experiences and have entirely different responses; that is not a reflection of strength or weakness. It is a reflection of how individual nervous systems process and store overwhelming events.",
    sections: [
      {
        h2: "Signs of trauma",
        paragraphs: [
          "Post-Traumatic Stress Disorder (PTSD) is the most formally recognized trauma-related diagnosis. Its core features include intrusion symptoms (flashbacks, nightmares, or intrusive memories that feel involuntary and vivid), avoidance of people, places, thoughts, or feelings associated with the traumatic event, negative changes in thoughts and mood (persistent guilt, shame, emotional numbness, estrangement from others), and hyperarousal (being on constant alert, an exaggerated startle response, difficulty sleeping, irritability, or angry outbursts).",
          "However, many people who have experienced trauma do not meet the full criteria for PTSD and still carry significant trauma-related distress. Complex PTSD (C-PTSD) is increasingly recognized as a distinct presentation that develops after prolonged, repeated trauma — particularly in relationships or contexts where escape was not possible (childhood abuse, domestic violence, long-term emotional neglect). C-PTSD shares PTSD's core features but adds significant difficulties with emotional regulation, a deep disruption in self-perception, and pervasive difficulties in relationships.",
        ],
      },
      {
        h2: "How trauma shows up beyond the obvious symptoms",
        paragraphs: [
          "Trauma does not always announce itself clearly. Many people who carry unprocessed trauma experience it as chronic anxiety, difficulty trusting others, patterns of self-sabotage, intense emotional reactions that feel disproportionate, physical symptoms without clear medical cause, or a pervasive sense of being fundamentally different or broken.",
          "If you find yourself avoiding certain situations, relationships, or memories with an intensity that limits your life; if you have emotional reactions that feel like they \"belong\" to a past moment rather than the present; or if you feel chronically disconnected from your body, your emotions, or the people around you — these are all worth exploring with a trauma-informed therapist.",
        ],
      },
      {
        h2: "How trauma is treated",
        paragraphs: [
          "Trauma responds well to evidence-based therapy. For PTSD, clinical guidelines most strongly recommend therapies that work directly with the trauma: EMDR (Eye Movement Desensitization and Reprocessing), Cognitive Processing Therapy and Prolonged Exposure. EMDR aims to help you process a traumatic memory so that it feels less intrusive. Some therapists also draw on body-based (somatic) approaches. The first step does not require you to re-tell your trauma in detail — a good trauma therapist will work at a pace that is safe for your nervous system.",
        ],
        internalLinks: [
          { href: "/trauma-therapy-ottawa", label: "Trauma therapy at Valisen" },
          { href: "/faq/therapy-approaches", label: "What is EMDR and how does it work?" },
        ],
      },
    ],
    sources: [
      {
        label: "U.S. National Center for PTSD, PTSD basics",
        href: "https://www.ptsd.va.gov/understand/what/ptsd_basics.asp",
      },
      {
        label: "U.S. National Center for PTSD, Complex PTSD",
        href: "https://www.ptsd.va.gov/understand/what/complex_ptsd.asp",
      },
      {
        label: "U.S. National Center for PTSD, Overview of psychotherapy for PTSD",
        href: "https://www.ptsd.va.gov/professional/treat/txessentials/overview_therapy.asp",
      },
    ],
    relatedSlugs: ["am-i-depressed", "is-my-grief-normal", "therapy-approaches"],
  },

  "is-my-grief-normal": {
    question: "Is my grief normal? When does grief become something that needs support?",
    category: "Mental Health Signs",
    categorySlug: "mental-health-signs",
    metaTitle: "Is My Grief Normal? When to Seek Support | Valisen Ottawa",
    metaDescription:
      "Grief is deeply personal and has no fixed timeline. Learn the difference between normal grief and complicated grief, and when grief counselling in Ottawa can help.",
    updatedDate: "2026-12-20",
    intro:
      "Grief is one of the most universal human experiences and one of the least supported. There is no grief that is too much or too little, and there is no correct timeline. But there are patterns in grief that suggest professional support would help — not because your grief is wrong, but because you deserve to move through it with skilled companionship.",
    sections: [
      {
        h2: "What normal grief looks like",
        paragraphs: [
          "Grief following a significant loss — the death of a loved one, the end of a meaningful relationship, a major life transition — typically involves waves of sadness, anger, disbelief, longing, guilt, and relief, often cycling unpredictably and without warning. These waves tend to diminish in intensity over time, though they do not disappear. Most people find that while grief does not end, it does transform — from a raw wound into something that can be carried without constant acute pain.",
          "There is no fixed timeline for grief. The popular idea that it resolves in a year, or passes through five orderly stages, has limited research support. Grief is non-linear and deeply individual. What matters is whether you can continue to function, connect with people you love, and find moments of meaning or lightness alongside the loss — even imperfectly.",
        ],
      },
      {
        h2: "When grief may need professional support",
        paragraphs: [
          "Complicated Grief (also called Prolonged Grief Disorder) is a recognized clinical condition in which intense grief does not ease with time. In adults, it can be diagnosed once at least a year has passed since the death. Signs include: grief that remains acutely painful and impairing months or years after the loss without any softening; an inability to accept the reality of the loss even intellectually; complete withdrawal from normal activities, relationships, or future planning; intense, prolonged yearning for the deceased; and difficulty imagining a meaningful life without the person.",
          "Grief can also trigger or unmask depression, anxiety, trauma symptoms, or substance use. If your grief has been accompanied by persistent low mood, panic attacks, significant alcohol or drug use, or thoughts of ending your own life, these are important signals that warrant professional attention.",
          "You do not need to be in crisis to seek support. Many people find grief therapy valuable not because they cannot cope at all, but because working through a loss with a skilled therapist can help them honour it in a way that feels true to the relationship.",
        ],
        internalLinks: [
          { href: "/grief-counselling-ottawa", label: "Grief counselling at Valisen" },
        ],
      },
    ],
    sources: [
      {
        label: "American Psychiatric Association, Understanding prolonged grief disorder",
        href: "https://www.psychiatry.org/news-room/news-releases/apa-offers-tips-for-understanding-prolonged-grief/",
      },
      {
        label: "U.S. National Cancer Institute, Grief, bereavement, and coping with loss",
        href: "https://www.ncbi.nlm.nih.gov/books/NBK66052/",
      },
    ],
    relatedSlugs: ["am-i-depressed", "trauma-signs", "first-therapy-session"],
  },

  "does-my-child-need-therapy": {
    question: "Does my child need therapy? How to tell, and what to do first",
    category: "Mental Health Signs",
    categorySlug: "mental-health-signs",
    metaTitle: "Does My Child Need Therapy? Signs & First Steps | Valisen",
    metaDescription:
      "How to tell a rough patch from something your child needs help with, what to say to them, how consent and privacy work in Ontario, and where to get help.",
    publishedDate: "2026-12-20",
    updatedDate: "2026-12-20",
    intro:
      "Every child has hard weeks. It's normal to wonder whether this is one of them or something more. You don't need to be certain before you ask for help, and asking doesn't commit you or your child to anything.",
    sections: [
      {
        h2: "Signs worth paying attention to",
        paragraphs: [
          "One bad day rarely means much. A change that sticks around is worth noticing. Parents often see it first in everyday things: a child who sleeps or eats differently, loses their temper a lot, worries all the time, stops seeing friends, drops activities they loved, or whose marks fall suddenly.",
          "Younger children may not tell you they're anxious or sad. They might complain of a sore stomach, cling to you, or go back to habits they had outgrown. Teens may seem irritable, shut the door, or say everything is fine in a way that tells you it isn't.",
        ],
      },
      {
        h2: "When to reach out",
        paragraphs: [
          "Three questions can help. Has it gone on for weeks? Is it getting stronger? Is it getting in the way of school, friends, sleep or family life? If you answer yes to any of them, it's reasonable to talk to someone.",
          "Start with your family doctor or pediatrician if there are physical symptoms, sudden changes, or you think your child may need an assessment for something like ADHD. Therapists can help with feelings and coping, but psychotherapists and social workers don't diagnose.",
        ],
        callout:
          "If your child talks about wanting to die or hurting themselves, don't wait. In Ottawa and Eastern Ontario, call the Youth Services Bureau crisis line at 613-260-2360, any time. Anywhere in Canada, call or text 9-8-8. If they're in immediate danger, call 911.",
      },
      {
        h2: "What to say to your child",
        paragraphs: [
          "Pick a calm moment, not the middle of an argument. Say what you've noticed without blame: \"You've seemed worried before school lately. I'd like to find someone who can help with that.\" Let them know they aren't in trouble and that lots of kids talk to someone.",
          "Give them a choice where you can, such as which therapist to meet or what time of day suits them. For teens, offer to let them ask their own questions on the first call.",
        ],
      },
      {
        h2: "Consent and privacy in Ontario",
        paragraphs: [
          "Ontario has no minimum age for agreeing to health care. What matters is whether the young person understands the decision and what could follow from it, and that's looked at case by case. Many teens can make this decision. For a younger child, a parent or guardian usually does.",
          "At Valisen, we ask for written consent from a parent or legal guardian for clients under 18, and the therapist makes sure your child has a say as well. Before sessions start, they'll explain what stays private, what they'll share with you, and when the law requires them to tell someone.",
        ],
      },
      {
        h2: "How to get started",
        paragraphs: [
          "At Valisen, the first step is a free 20-minute phone call with you. Your child doesn't have to be there. You can describe what's been happening, ask how sessions work online, and decide whether it feels right.",
          "We aren't the only option, and some are free. 1Call1Click.ca connects families in Eastern Ontario with mental health services for children and youth. Elsewhere in the province, Children's Mental Health Ontario can help you find a centre near you.",
        ],
        internalLinks: [
          { href: "/child-therapy-ottawa", label: "Child therapy at Valisen, from age 6" },
          { href: "/teen-therapy-ottawa", label: "Teen therapy at Valisen" },
        ],
      },
    ],
    sources: [
      {
        label: "Government of Ontario, Children and youth mental health: signs and symptoms",
        href: "https://www.ontario.ca/page/children-and-youth-mental-health-signs-and-symptoms",
      },
      {
        label: "Children's Mental Health Ontario, When to seek formal support",
        href: "https://family.cmho.org/part-3-how-can-i-seek-formal-support-for-anxiety/",
      },
      {
        label: "Canadian Paediatric Society, Your child's mental health",
        href: "https://caringforkids.cps.ca/handouts/mental_health",
      },
      {
        label: "CRPO, Standard 3.2: Consent",
        href: "https://crpo.ca/practice-standards/client-therapist-relationship/consent/",
      },
    ],
    relatedSlugs: ["do-i-have-anxiety", "first-therapy-session", "rp-vs-rsw"],
  },

  "how-to-find-therapist": {
    question: "How do I find the right therapist in Ottawa?",
    category: "Finding a Therapist",
    categorySlug: "finding-a-therapist",
    metaTitle: "How to Find the Right Therapist in Ottawa | Valisen Mental Health",
    metaDescription:
      "Finding the right therapist in Ottawa takes more than a Google search. Here's a practical, honest guide from a local mental health team on what actually matters.",
    updatedDate: "2026-12-20",
    intro:
      "Finding the right therapist is both more important and more complicated than most people expect. The research on therapy effectiveness is clear: the quality of the therapeutic relationship — the alliance between you and your therapist — is one of the strongest predictors of outcome, often more predictive than the specific modality your therapist uses. That means finding the right fit matters enormously.",
    sections: [
      {
        h2: "Know what you are looking for (even roughly)",
        paragraphs: [
          "You do not need to arrive with a diagnosis or a clear sense of your goals. But it helps to have a rough sense of whether you are looking for short-term, structured support for a specific issue (anxiety, a transition, a relationship problem) or longer-term, exploratory work on patterns that have followed you for years. Some issues respond well to a focused, skills-based approach like CBT; others benefit from more depth-oriented, relational work.",
          "Consider also whether you have practical requirements: your insurance plan's eligibility criteria (some plans cover Registered Psychotherapists but not Registered Social Workers, or vice versa), language, cultural background, or lived experience.",
        ],
      },
      {
        h2: "What credentials to look for in Ontario",
        paragraphs: [
          "In Ontario, therapists are regulated through two main bodies: the College of Registered Psychotherapists of Ontario (CRPO), which registers Registered Psychotherapists (RP), and the Ontario College of Social Workers and Social Service Workers (OCSWSSW), which registers Registered Social Workers (RSW). RPs complete master's-level psychotherapy training, RSWs hold a bachelor's or master's degree in social work, and both are accountable to their college.",
          "Be cautious of unregulated practitioners who use terms like \"counsellor\" or \"life coach\" without a regulated designation — in Ontario, these titles are not protected, meaning anyone can use them regardless of training. A regulated designation offers meaningful consumer protection.",
        ],
      },
      {
        h2: "How Valisen makes the process easier",
        paragraphs: [
          "Rather than scrolling through directories and reading profiles of strangers, Valisen offers a free 20-minute phone consultation that gives you a direct sense of whether the fit is right before you commit to a full session. All of our therapists are regulated, experienced in evidence-based approaches, and chosen not just for clinical skill but for their ability to build genuine, warm therapeutic relationships.",
          "If after a session or two the fit does not feel right, tell us — we can transition you to another member of our team without you losing your history or starting over on a new platform.",
        ],
        internalLinks: [
          { href: "/therapists", label: "Meet our therapists" },
          { href: "/consultation?source=website", label: "Book a free 20-minute consultation" },
        ],
      },
    ],
    relatedSlugs: ["rp-vs-rsw", "first-therapy-session", "dont-know-what-i-need"],
  },

  "rp-vs-rsw": {
    question: "What is the difference between an RP and an RSW?",
    category: "Finding a Therapist",
    categorySlug: "finding-a-therapist",
    metaTitle: "RP vs RSW — What Is the Difference? | Valisen Ottawa",
    metaDescription:
      "How Registered Psychotherapists (RP) and Registered Social Workers (RSW) in Ontario differ in training, regulation and insurance coverage, and how to choose.",
    updatedDate: "2026-12-20",
    intro:
      "If you have started searching for a therapist in Ontario, you have probably encountered these two designations. Both RPs and RSWs provide psychotherapy, and both are regulated professionals. But their training backgrounds, regulatory frameworks, and insurance coverage can differ in ways that matter for your situation.",
    sections: [
      {
        h2: "Registered Psychotherapist (RP)",
        paragraphs: [
          "A Registered Psychotherapist (RP) is regulated by the College of Registered Psychotherapists of Ontario (CRPO). CRPO began regulating the profession in April 2015, when the Psychotherapy Act, 2007 came into force. Since December 30, 2017, the controlled act of psychotherapy has been limited to members of six regulated professions, including psychotherapists and social workers. CRPO requires a master's-level program in psychotherapy, counselling psychology, or a related field, and RPs' training centres specifically on the practice of psychotherapy.",
          "The RP designation is relatively specific to Ontario and is not widely recognized across Canada the way that social work designations are. This matters primarily for insurance: while many insurance plans now include RPs in their mental health coverage, some plans (particularly older benefit structures) may list only psychologists and social workers. Always verify with your specific plan.",
        ],
      },
      {
        h2: "Registered Social Worker (RSW)",
        paragraphs: [
          "A Registered Social Worker (RSW) is regulated by the Ontario College of Social Workers and Social Service Workers (OCSWSSW). Social work is a broader profession that encompasses community work, case management, and policy — but OCSWSSW members are also authorized to provide psychotherapy, and many RSWs work mainly as therapists. RSWs hold a bachelor's or master's degree in social work.",
          "RSWs are more widely recognized across Canada and by insurance providers. Many benefit plans, including those that predate the RP designation, include RSWs under their mental health coverage. If your plan specifies \"registered social worker\" as a covered provider, an RSW is eligible.",
        ],
      },
      {
        h2: "Which should you choose?",
        paragraphs: [
          "For clinical purposes, the distinction matters less than the individual therapist's training, specialization, and the fit between you. Both designations are held to legally enforceable professional standards. The main practical difference is insurance eligibility, so check which designations your benefits plan covers before booking.",
          "Valisen's team includes both Registered Psychotherapists (RP) and Registered Social Workers (RSW), and any therapist can confirm their designation and registration number upon request.",
        ],
        internalLinks: [
          { href: "/insurance", label: "Insurance and coverage at Valisen" },
          { href: "/therapists", label: "Meet our therapists" },
        ],
      },
    ],
    sources: [
      {
        label: "CRPO, Who we are",
        href: "https://crpo.ca/about-us/who-we-are/",
      },
      {
        label: "CRPO, Standard 1.4: Controlled acts",
        href: "https://crpo.ca/practice-standards/professional-conduct/controlled-acts/",
      },
      {
        label: "OCSWSSW, Psychotherapy",
        href: "https://www.ocswssw.org/registrants/psychotherapy/",
      },
    ],
    relatedSlugs: ["does-insurance-cover-therapy", "which-plans-cover-rps", "how-to-find-therapist"],
  },

  "first-therapy-session": {
    question: "What happens in a first therapy session?",
    category: "Finding a Therapist",
    categorySlug: "finding-a-therapist",
    metaTitle: "What Happens in a First Therapy Session? | Valisen Ottawa",
    metaDescription:
      "Not sure what to expect from your first therapy appointment? Ottawa therapists walk you through exactly what happens so you can walk in feeling prepared.",
    updatedDate: "2026-06-03",
    intro:
      "The first therapy session is one of the most common things people feel anxious about before starting. Knowing what to expect — and what not to expect — makes it significantly easier to walk in.",
    sections: [
      {
        h2: "What the first session is not",
        paragraphs: [
          "The first session is not a performance review. You will not be judged, diagnosed on the spot, or told what is wrong with you. You do not need to have everything figured out before you arrive. You do not need to tell your therapist everything that has ever happened to you. A skilled therapist is not looking for you to be articulate, composed, or to present a perfectly organized account of your situation.",
        ],
      },
      {
        h2: "What actually happens",
        paragraphs: [
          "Most first sessions involve the therapist getting a sense of why you have come in, what your life currently looks like, and what kind of support would be most helpful. This is called an intake or assessment. Your therapist will ask open-ended questions — about your current concerns, your history (to the extent you are comfortable sharing), your relationships, your goals. Some of it may feel like a structured interview; some of it will feel more like a conversation.",
          "You will also have an opportunity to ask questions — about the therapist's approach, their experience with concerns similar to yours, what the process might look like over time, and anything about confidentiality or practical logistics that you want to understand before committing.",
        ],
      },
      {
        h2: "What makes a good first session",
        paragraphs: [
          "By the end of the first session, you should have a rough sense of whether this person is someone you could trust with the harder material. That does not mean you feel completely comfortable — building genuine trust takes time. But there should be at least a baseline sense of safety and non-judgment. If the session felt cold, dismissive, or like you were just filling out a questionnaire, that is worth paying attention to.",
          "The first session is also a two-way assessment: you are evaluating the therapist just as much as they are getting to know you. It is completely appropriate to try one or two sessions and then decide you would like to work with someone else. A good therapist will understand this.",
        ],
        callout:
          "Many people feel emotionally raw after a first session. This is normal — you have likely touched on things that carry weight. Be gentle with yourself afterward and give yourself time to decompress.",
      },
    ],
    relatedSlugs: ["how-to-find-therapist", "how-often-therapy", "therapy-approaches"],
  },

  "therapy-approaches": {
    question: "What is the difference between CBT, DBT, and EMDR?",
    category: "Finding a Therapist",
    categorySlug: "finding-a-therapist",
    metaTitle: "CBT vs DBT vs EMDR — What Is the Difference? | Valisen Ottawa",
    metaDescription:
      "CBT, DBT and EMDR are all evidence-based therapies, but they're used for different things. What each one involves and which concerns it suits.",
    updatedDate: "2026-12-20",
    intro:
      "When you are researching therapy, you will encounter a range of acronyms — CBT, DBT, EMDR, ACT, IFS. These are not competing philosophies so much as different tools designed for different situations. Here is a clear, practical overview of the most common ones.",
    sections: [
      {
        h2: "Cognitive Behavioural Therapy (CBT)",
        paragraphs: [
          "CBT is the most widely researched form of psychotherapy and has the strongest evidence base across the widest range of conditions — including depression, anxiety disorders, OCD, phobias, and insomnia. CBT is based on the understanding that our thoughts, emotions, and behaviours are interconnected, and that changing unhelpful thought patterns and behavioural habits can shift emotional experience.",
          "CBT is typically structured and time-limited. Sessions often include worksheets, between-session exercises, and a collaborative focus on identifying specific automatic thoughts and challenging their accuracy. If you are looking for a focused, skills-based approach that produces measurable change within a defined time period, CBT is a strong option.",
        ],
      },
      {
        h2: "Dialectical Behaviour Therapy (DBT)",
        paragraphs: [
          "DBT was originally developed by Marsha Linehan for individuals with Borderline Personality Disorder and has since been extended to a range of conditions involving emotional dysregulation — including self-harm, suicidality, eating disorders, and substance use. DBT combines CBT techniques with mindfulness-based approaches and emphasizes four core skill areas: mindfulness, distress tolerance, emotional regulation, and interpersonal effectiveness.",
          "Full DBT programs are intensive — they typically include individual therapy, group skills training, and therapist phone coaching. Modified DBT elements (specific skills modules without the full program) are also frequently incorporated into individual therapy for people who struggle with emotional intensity.",
        ],
      },
      {
        h2: "EMDR (Eye Movement Desensitization and Reprocessing)",
        paragraphs: [
          "EMDR is a specialized approach developed specifically for trauma. Clinical guidelines recommend it as one of the most effective treatments for PTSD, alongside Cognitive Processing Therapy and Prolonged Exposure. The core of EMDR involves bilateral stimulation (often side-to-side eye movements, though tapping or auditory tones are also used) while the client holds a targeted traumatic memory in mind. This process appears to help the brain reprocess stored traumatic material so that it loses its intrusive, activating quality.",
          "EMDR does not require you to talk through your trauma in detail, which makes it more accessible for people who find verbal processing of traumatic events retraumatizing. The process works at the level of how the memory is stored in the nervous system, not just at the cognitive level.",
        ],
        internalLinks: [
          { href: "/trauma-therapy-ottawa", label: "Trauma therapy and EMDR at Valisen" },
          { href: "/adhd-therapy-ottawa", label: "How therapy is used for ADHD" },
          { href: "/faq/first-therapy-session", label: "What to expect in a first therapy session" },
        ],
      },
    ],
    sources: [
      {
        label: "CAMH, Psychotherapy for anxiety disorders",
        href: "https://www.camh.ca/en/professionals/treating-conditions-and-disorders/anxiety-disorders/anxiety---treatment/anxiety---psychotherapy",
      },
      {
        label: "U.S. National Center for PTSD, Overview of psychotherapy for PTSD",
        href: "https://www.ptsd.va.gov/professional/treat/txessentials/overview_therapy.asp",
      },
    ],
    relatedSlugs: ["trauma-signs", "first-therapy-session", "how-long-therapy"],
  },

  "therapy-cost-ottawa": {
    question: "How much does therapy cost in Ottawa?",
    category: "Cost and Insurance",
    categorySlug: "cost-insurance",
    metaTitle: "How Much Does Therapy Cost in Ottawa? | Valisen Mental Health",
    metaDescription:
      `What psychotherapists, social workers and psychologists charge in Ottawa, Valisen's fees (${THERAPY_PRICE_RANGE_SHORT} a session), and how insurance and OHIP apply.`,
    updatedDate: "2026-12-20",
    intro:
      `Private therapy in Ottawa usually costs somewhere between $150 and $250 a session, depending mostly on whether you see a psychotherapist, a social worker or a psychologist. At Valisen, individual sessions are ${THERAPY_PRICE_RANGE}, and the first ${CONSULTATION_DURATION_MINUTES}-minute phone consultation is free.`,
    sections: [
      {
        h2: "What each Valisen therapist charges",
        paragraphs: [
          "These are our current fees for individual therapy. Sessions are held online, and you'll know your fee before you book a paid session.",
        ],
        table: "valisen-fees",
        callout:
          `Couples sessions are ${COUPLES_PRICE_TEXT}. That's the total for both partners.`,
        internalLinks: [
          { href: "/therapists", label: "Compare therapists, languages and specialties" },
          { href: "/consultation?source=website", label: "Book a free consultation" },
        ],
      },
      {
        h2: "Psychotherapist, social worker or psychologist: what's the difference?",
        paragraphs: [
          "All three are regulated in Ontario and all three can provide psychotherapy. The main differences are their training, whether they can diagnose, what they charge, and which of them your benefits plan covers.",
        ],
        table: "provider-comparison",
        internalLinks: [
          { href: "/faq/rp-vs-rsw", label: "RP and RSW compared in more detail" },
        ],
      },
      {
        paragraphs: [
          "You may also see the title Registered Psychotherapist (Qualifying). These therapists have finished their psychotherapy training, are registered with CRPO, and practise under clinical supervision while they complete the last steps to full registration. Their fees are often a little lower.",
          "If you need a formal diagnosis or a psychological assessment, for school or work accommodations for example, you'll need a psychologist or a physician. If you're looking for regular talk therapy, an RP or RSW is a common place to start.",
        ],
      },
      {
        h2: "Using your insurance",
        paragraphs: [
          "Many extended health plans, including plans through work or school, pay for part or all of a therapy session. What you get back depends on your own plan: which designations it covers, how much it pays per visit, and its yearly maximum.",
          `With most insurers, you pay for the session and then send in your receipt to be reimbursed. Valisen also offers direct billing with ${DIRECT_BILLERS} for eligible services, which means we send the claim for you and you pay whatever your plan doesn't cover. Direct billing isn't available for every plan, service or therapist.`,
        ],
        table: "benefits-examples",
        internalLinks: [
          { href: "/insurance", label: "How insurance and direct billing work at Valisen" },
          { href: "/faq/does-insurance-cover-therapy", label: "What to check in your benefits plan" },
        ],
      },
      {
        h2: "Is therapy covered by OHIP?",
        paragraphs: [
          "OHIP covers psychotherapy when a physician provides it, such as a psychiatrist or a family doctor who practises psychotherapy. It doesn't cover private sessions with a Registered Psychotherapist, Registered Social Worker or psychologist, so the Valisen fees on this page are not covered by OHIP.",
          "Valisen is preparing a separate service in which a physician provides the psychotherapy. It isn't open yet, but you can join the waitlist. You're welcome to start private therapy while you wait.",
        ],
        internalLinks: [
          { href: "/ohip-psychotherapy", label: "OHIP psychotherapy waitlist" },
        ],
      },
      {
        h2: "Ways to bring the cost down",
        paragraphs: [
          "Start with your workplace. Many employers offer an Employee Assistance Program with a few free, confidential counselling sessions, separate from your regular benefits.",
          "Therapy can also count toward the Medical Expense Tax Credit, so keep your receipts for tax time.",
          "Valisen has a small subsidy fund that can lower the session fee for people facing financial barriers, when money is available in the fund. Ask about it when you contact us.",
        ],
        internalLinks: [
          { href: "/faq/tax-deductible-therapy", label: "Claiming therapy on your taxes" },
          { href: "/contact", label: "Contact Valisen" },
        ],
      },
    ],
    faqs: [
      {
        question: "Is the first consultation really free?",
        answer:
          `Yes. It's a ${CONSULTATION_DURATION_MINUTES}-minute phone call to talk about what you're looking for and whether the therapist is a good fit. You don't have to book a paid session afterward.`,
      },
      {
        question: "Do I need a doctor's referral?",
        answer:
          "Not to see a Valisen therapist. Some benefits plans do ask for one before they'll reimburse you, so check your plan first.",
      },
      {
        question: "Can every Valisen therapist bill my insurer directly?",
        answer:
          `No. Direct billing is available with ${DIRECT_BILLERS} for eligible services, and it depends on your plan and your therapist's designation. Otherwise you'll get an official receipt to submit yourself.`,
      },
      {
        question: "How many sessions will I need?",
        answer:
          "It depends on what you're working on. Many people start weekly or every two weeks and space sessions out later. You can talk about frequency and budget with your therapist at any point.",
      },
    ],
    sources: [
      {
        label: "Ontario Psychological Association, 2024 fee survey (PDF)",
        href: "https://www.psych.on.ca/getmedia/5d9c963c-50a4-4295-81ce-466987596ebc/2024-Ontario-P%5B%E2%80%A6%5DPractice-Diversity-Across-Public-and-Private-Sector-FINAL.pdf",
      },
      { label: "CRPO, education requirements", href: "https://www.crpo.ca/?p=5582" },
      { label: "OCSWSSW, registration requirements", href: "https://www.ocswssw.org/registration-requirements/" },
      { label: "CPBAO, requirements for psychologists", href: "https://cpo.on.ca/applicants/general-information" },
    ],
    relatedSlugs: ["does-insurance-cover-therapy", "which-plans-cover-rps", "tax-deductible-therapy"],
  },

  "does-insurance-cover-therapy": {
    question: "Does insurance cover therapy in Canada?",
    category: "Cost and Insurance",
    categorySlug: "cost-insurance",
    metaTitle: "Does Insurance Cover Therapy in Canada? | Valisen Ottawa",
    metaDescription:
      "Yes — many Canadian employee benefit plans cover psychotherapy. Learn what to check in your plan, which providers are eligible, and how to claim therapy costs.",
    updatedDate: "2026-12-20",
    intro:
      "Many Canadians are surprised to discover that their employer health benefits cover a meaningful portion of psychotherapy costs. Understanding how your plan works can make the difference between accessing care and delaying it indefinitely.",
    sections: [
      {
        h2: "The short answer: yes, often",
        paragraphs: [
          "Many group health benefit plans in Canada include a mental health or paramedical category that covers Registered Psychotherapists, Registered Social Workers, or both, in addition to psychologists. Most set a yearly maximum, and the amount varies widely between employers.",
          "Some plans distinguish between provider types: they may cover psychologists but not RPs, or cover RSWs but not RPs, or cover all regulated mental health professionals equally. The key is checking your specific plan's wording rather than assuming.",
        ],
      },
      {
        h2: "What to check in your benefits plan",
        paragraphs: [
          "Log into your plan's member portal or call your plan administrator and confirm: (1) whether the plan includes mental health or paramedical coverage; (2) which provider types are listed as eligible (look for Registered Psychotherapist, Registered Social Worker, Psychologist); (3) what the annual maximum is and whether it has a per-session cap; (4) whether sessions require a physician's referral or pre-authorization; and (5) whether the plan reimburses you after you pay, or whether your therapist can bill the plan directly.",
        ],
      },
      {
        h2: "Employee Assistance Programs (EAPs)",
        paragraphs: [
          "Many employers also offer an Employee Assistance Program (EAP) that provides a small number of free therapy sessions — typically 3 to 8 — through a third-party provider. EAP sessions are confidential and do not require a referral. They are a useful starting point if you are not sure whether ongoing therapy is right for you, but their limited number means they are usually not sufficient for more complex or longer-term concerns.",
        ],
        internalLinks: [
          { href: "/insurance", label: "Full insurance coverage information at Valisen" },
          { href: "/faq/which-plans-cover-rps", label: "Which major insurance plans cover Registered Psychotherapists?" },
        ],
      },
    ],
    relatedSlugs: ["which-plans-cover-rps", "therapy-cost-ottawa", "tax-deductible-therapy"],
  },

  "which-plans-cover-rps": {
    question: "Which major insurance plans cover Registered Psychotherapists?",
    category: "Cost and Insurance",
    categorySlug: "cost-insurance",
    metaTitle: "Which Insurance Plans Cover Psychotherapists? | Valisen",
    metaDescription:
      "Whether a plan covers Registered Psychotherapists depends on the plan your employer or school chose, not only the insurer. Here's how to check yours.",
    updatedDate: "2026-12-20",
    intro:
      "Many Canadian benefits plans now include Registered Psychotherapists (RPs), but there's no single list of plans that do. The same insurer can cover RPs under one employer's plan and not under another's, so the only reliable answer is in your own plan.",
    sections: [
      {
        h2: "Why the insurer's name isn't enough",
        paragraphs: [
          "Insurers such as Manulife, Sun Life, Canada Life, GreenShield and Equitable sell many different plans, and employers choose what each one includes. Knowing your insurer tells you who to call, not what you're covered for.",
          "Whether your specific plan covers RPs depends on how your employer's plan was structured when it was set up. Older plans, particularly those designed before Ontario began registering psychotherapists in 2015, may list only psychologists and social workers as eligible. These plans are increasingly being updated, but not all have been.",
        ],
      },
      {
        h2: "How to verify your own plan",
        paragraphs: [
          "The most reliable way to confirm coverage is to call the member services number on your benefit card and ask specifically: \"Does my plan include coverage for sessions with a Registered Psychotherapist (RP) under the College of Registered Psychotherapists of Ontario?\" Ask also about the annual maximum and any per-session limits.",
          "Alternatively, log into your insurer's member portal. Benefit summaries are usually accessible online and will list eligible provider types under the mental health or extended health category.",
        ],
      },
      {
        h2: "If your plan doesn't cover RPs",
        paragraphs: [
          "Check whether it covers Registered Social Workers. Plans often list social workers and psychotherapists separately, and Valisen has both. If your therapist is an RP (Qualifying), ask your insurer about that category specifically, because some plans treat it differently.",
        ],
      },
      {
        h2: "What Valisen therapists are registered as",
        paragraphs: [
          "Valisen's team includes Registered Psychotherapists (RP) with CRPO and Registered Social Workers (RSW) with OCSWSSW. We can provide the full registration details of any therapist on your request, and we are happy to help you work through your benefits questions during your initial consultation.",
        ],
        internalLinks: [
          { href: "/insurance", label: "Insurance at Valisen — full details" },
          { href: "/faq/rp-vs-rsw", label: "What is the difference between an RP and an RSW?" },
        ],
      },
    ],
    relatedSlugs: ["does-insurance-cover-therapy", "rp-vs-rsw", "therapy-cost-ottawa"],
  },

  "tax-deductible-therapy": {
    question: "Can I claim therapy costs on my taxes in Canada?",
    category: "Cost and Insurance",
    categorySlug: "cost-insurance",
    metaTitle: "Is Therapy Tax Deductible in Canada? | Valisen Ottawa",
    metaDescription:
      "Therapy with an RP or RSW in Ontario may qualify as a medical expense under the CRA's Medical Expense Tax Credit. Here's what you need to know for 2026.",
    updatedDate: "2026-12-20",
    intro:
      "Canada's Medical Expense Tax Credit (METC) allows you to claim eligible health-related costs on your federal tax return. Psychotherapy may be eligible — but the rules depend on your province, the type of provider, and current CRA guidance.",
    sections: [
      {
        h2: "How the Medical Expense Tax Credit works",
        paragraphs: [
          "The METC is a non-refundable federal tax credit that allows you to claim medical expenses above a threshold. For the 2026 tax year, the threshold is 3% of your net income or $2,890, whichever is less. The federal credit is worth about 14 cents on every eligible dollar above that, plus a provincial credit.",
          "To claim it, you add up all eligible medical expenses paid in any 12-month period ending in the tax year. Only the amount above the threshold is eligible for the credit. This means smaller out-of-pocket therapy costs may not generate a meaningful tax saving — but higher annual therapy costs can.",
        ],
      },
      {
        h2: "Is therapy with an RP or RSW eligible?",
        paragraphs: [
          "The CRA keeps a list of the health professionals it recognizes for this credit in each province. For Ontario, the list includes registered psychotherapists and social workers, so sessions with an RP or RSW can generally be claimed.",
          "However, CRA interpretations and guidance can change, and individual situations vary. We strongly recommend consulting a tax professional or the CRA directly to confirm what is eligible for your specific circumstances in the current tax year.",
        ],
      },
      {
        h2: "Receipts from Valisen",
        paragraphs: [
          "We provide itemized receipts after every session that include your therapist's full name, professional registration number, credential designation, and the session date and amount — the documentation typically required to support a medical expense claim. Retain these receipts for your tax filing.",
        ],
        internalLinks: [{ href: "/insurance", label: "How insurance and receipts work at Valisen" }],
      },
    ],
    sources: [
      {
        label: "CRA, authorized medical practitioners by province",
        href: "https://canada.ca/taxes-medical-expenses-practitioners",
      },
      { label: "CRA, eligible medical expenses (lines 33099 and 33199)", href: "https://www.canada.ca/line-33099" },
    ],
    relatedSlugs: ["therapy-cost-ottawa", "does-insurance-cover-therapy", "which-plans-cover-rps"],
  },

  "how-often-therapy": {
    question: "How often should I go to therapy?",
    category: "About Sessions",
    categorySlug: "sessions",
    metaTitle: "How Often Should I Go to Therapy? | Valisen Mental Health Ottawa",
    metaDescription:
      "Weekly, biweekly, or monthly? Ottawa therapists explain how session frequency affects progress and how to find the right cadence for your situation.",
    updatedDate: "2026-06-03",
    intro:
      "Therapy frequency is not one-size-fits-all — it depends on what you are working on, where you are in the process, and what is practical for your life. But there are some clinical principles that can help you make a good decision.",
    sections: [
      {
        h2: "Why weekly sessions are the standard starting point",
        paragraphs: [
          "The most common starting cadence for therapy is once per week. Weekly sessions create the consistency and momentum that early therapeutic work requires. They allow the therapeutic relationship to develop quickly, give you enough material between sessions to bring back and process, and keep the thread of the work continuous enough that insights build on each other rather than being lost.",
          "Research supports weekly over less frequent contact in the early stages of therapy, particularly for more acute presentations — depression, anxiety disorders, trauma, crisis. When you are first establishing safety and trust with a therapist, longer gaps tend to slow progress.",
        ],
      },
      {
        h2: "When less frequent sessions make sense",
        paragraphs: [
          "As you make meaningful progress and the work shifts from acute stabilization to integration and maintenance, many people naturally move to biweekly sessions. This is often a collaborative decision made with your therapist — you have developed enough internal resources that longer intervals between sessions are productive rather than disruptive.",
          "Monthly or occasional check-in sessions are sometimes appropriate in the later stages of long-term work, when most goals have been met and the focus is on sustaining gains. Some people find a quarterly check-in valuable even years after completing a primary course of therapy.",
        ],
      },
      {
        h2: "The most important thing",
        paragraphs: [
          "The most consistent predictor of good therapy outcomes is showing up reliably. Imperfect consistency — attending most of the time, engaging genuinely even when it feels hard — produces better outcomes than waiting until everything is perfect or spacing sessions so far apart that continuity is lost. If weekly is financially difficult, biweekly is far better than stopping entirely.",
        ],
      },
    ],
    relatedSlugs: ["how-long-therapy", "first-therapy-session"],
  },

  "how-long-therapy": {
    question: "How long does therapy take? When will I feel better?",
    category: "About Sessions",
    categorySlug: "sessions",
    metaTitle: "How Long Does Therapy Take? Honest Answer | Valisen Ottawa",
    metaDescription:
      "There's no universal timeline for therapy. It depends on what you're working on. An honest look at what progress realistically looks like.",
    updatedDate: "2026-06-03",
    intro:
      "This is the question almost everyone wants to ask at the start of therapy and is often afraid to — either because they fear the answer, or because they worry it will make them seem impatient. The honest answer is: it depends. But we can give you a realistic picture of what different kinds of work typically require.",
    sections: [
      {
        h2: "Short-term, focused therapy (8–20 sessions)",
        paragraphs: [
          "For specific, circumscribed concerns — a particular anxiety, adjustment to a defined life transition, skill-building in a targeted area — structured short-term approaches like CBT often produce meaningful improvement within 8–20 sessions. Many EAP programs are designed around this model. If your goals are clear and relatively focused, this range is a realistic target.",
          "Important caveat: some people find that as one presenting concern resolves, deeper or longer-standing patterns come into view. What starts as 12-session work sometimes naturally evolves into longer engagement — and that is not a failure of the process.",
        ],
      },
      {
        h2: "Medium-term therapy (6–18 months)",
        paragraphs: [
          "More complex presentations — major depression, chronic anxiety, grief, relationship patterns, trauma — typically require longer work to achieve lasting change. In medium-term therapy, the early sessions focus on building the therapeutic relationship, stabilization, and developing shared understanding of what is being worked on. The middle phase involves the deeper work; the later phase focuses on consolidation and preparing for independent functioning.",
        ],
      },
      {
        h2: "Long-term and open-ended therapy",
        paragraphs: [
          "Some people benefit from longer-term, depth-oriented work — particularly those dealing with complex trauma, personality-level patterns, or longstanding relational difficulties that did not emerge in a single episode. This work is not about being \"stuck\" in therapy; it is about the depth of change that is possible when the therapeutic relationship itself becomes the primary vehicle of growth.",
        ],
      },
      {
        h2: "When will you feel better?",
        paragraphs: [
          "Most people notice some shift within the first few sessions — not resolution, but a sense of being understood, of having language for their experience, of early perspective shifts. Meaningful symptom improvement in well-defined conditions like depression or anxiety often appears within 6–12 weeks of consistent weekly sessions. The deeper work of changing long-standing patterns takes longer, but the changes tend to be more durable.",
        ],
      },
    ],
    relatedSlugs: ["how-often-therapy", "therapy-approaches", "first-therapy-session"],
  },

  "dont-know-what-i-need": {
    question: "What if I don't know what kind of therapy I need?",
    category: "About Sessions",
    categorySlug: "sessions",
    metaTitle: "Don't Know What Kind of Therapy You Need? | Valisen Ottawa",
    metaDescription:
      "Not knowing what you need is the most common starting point for therapy. Ottawa therapists explain why that's perfectly fine and what happens next.",
    updatedDate: "2026-12-20",
    intro:
      "Not knowing what kind of therapy you need — or even what is wrong, exactly — is by far the most common position people are in when they first reach out. You do not need to arrive with a diagnosis, a clear treatment goal, or an understanding of therapeutic modalities. The not-knowing is itself something a good therapist is trained to work with.",
    sections: [
      {
        h2: "You don't need to have it figured out",
        paragraphs: [
          "Many people delay reaching out for therapy because they feel they do not have a \"good enough\" reason, or because they cannot articulate what they want to work on. Both of these are unnecessary barriers. \"I have not felt like myself for months and I can't figure out why\" is a completely valid reason to start therapy. So is \"things are objectively fine but I feel empty\" or \"I keep repeating the same patterns and I don't know how to stop.\"",
          "Clarity often comes in the process of therapy, not before it. The first few sessions are partly about collaboratively figuring out what you are actually working on.",
        ],
      },
      {
        h2: "What a consultation call does",
        paragraphs: [
          "A free 20-minute consultation call is not a clinical assessment — it is a brief, low-pressure conversation about what has brought you to therapy, what you are looking for, and whether we can help. You can share as little or as much as feels comfortable. Based on that conversation, we can recommend which therapist on our team is best positioned for your situation, and explain what early sessions might look like.",
        ],
      },
      {
        h2: "How therapists work with \"I don't know\"",
        paragraphs: [
          "A skilled therapist is trained to hold uncertainty alongside you. The early sessions are fundamentally exploratory: your therapist will ask questions, reflect back what they are hearing, and help you develop language for experiences that may have felt unspeakable. The goal is not to immediately assign a diagnosis and a treatment plan — it is to create a safe enough space that what is actually going on can begin to surface.",
          "Many people find that within two or three sessions, something clarifies — a thread emerges that they did not know was there. That is often where the meaningful work begins.",
        ],
        internalLinks: [
          { href: "/consultation?source=website", label: "Book a free 20-minute consultation call" },
        ],
      },
    ],
    relatedSlugs: ["first-therapy-session", "how-to-find-therapist", "how-often-therapy"],
  },

  "what-is-valisen": {
    question: "What is Valisen Mental Health?",
    category: "About Valisen",
    categorySlug: "about-valisen",
    metaTitle: "What Is Valisen Mental Health? | Ottawa Therapy Practice",
    metaDescription:
      "Valisen Mental Health is an Ottawa-based private practice offering online individual and couples therapy with registered therapists across Ontario.",
    updatedDate: "2026-12-20",
    intro:
      "Valisen Mental Health is a private therapy practice based in Ottawa, Ontario. We offer evidence-based, personalized therapy for individuals dealing with anxiety, depression, trauma, grief, relationship challenges, and life transitions.",
    sections: [
      {
        h2: "Our approach",
        paragraphs: [
          "We believe that good therapy requires both clinical skill and genuine human connection. Our therapists are selected not only for their training and experience, but for their ability to build warm, real therapeutic relationships — the kind where you feel safe enough to be honest about what is actually going on.",
          "We work primarily with individual adults and offer virtual sessions throughout Ontario. Our team specializes in a range of evidence-based modalities including CBT, EMDR, DBT, and depth-oriented relational approaches.",
        ],
      },
      {
        h2: "Our team",
        paragraphs: [
          "Valisen's team includes Registered Psychotherapists (RP) with the College of Registered Psychotherapists of Ontario and Registered Social Workers (RSW) with the Ontario College of Social Workers and Social Service Workers. Our team is intentionally small — we prioritize quality and clinical fit over volume.",
          "Many extended health plans cover sessions with an RP or RSW, depending on the plan. We provide an official receipt for every session.",
        ],
        internalLinks: [
          { href: "/therapists", label: "Meet our therapists" },
          { href: "/about", label: "More about Valisen" },
        ],
      },
    ],
    relatedSlugs: ["how-to-book", "therapist-credentials", "languages-offered"],
  },

  "how-to-book": {
    question: "How do I book a consultation or my first session?",
    category: "About Valisen",
    categorySlug: "about-valisen",
    metaTitle: "How to Book Therapy at Valisen | Ottawa Mental Health",
    metaDescription:
      "Send a short request, have a free 20-minute phone consultation, then decide whether to book a first session. Here's how booking works at Valisen.",
    updatedDate: "2026-12-20",
    intro:
      "Starting therapy should not be complicated. Here is exactly how the process works at Valisen.",
    sections: [
      {
        h2: "Step 1: Free 20-minute consultation",
        paragraphs: [
          "The simplest starting point is to book a free 20-minute phone consultation. During that call, you can share (briefly) what has brought you to therapy, ask questions about our team and approach, and get a sense of whether Valisen is the right fit. There is no obligation to continue, and you do not need to prepare anything specific.",
          "Request the call through our online form. You can pick an available time after you send it, or wait for our team to contact you. You don't need a referral.",
        ],
      },
      {
        h2: "Step 2: First session",
        paragraphs: [
          "After your consultation call, if you would like to proceed, you will book a full 50-minute intake session with the therapist who is the best fit for your situation. The intake session is a chance to go deeper into what you are working on, ask any remaining questions, and begin building the therapeutic relationship.",
          "You will complete a brief intake form before your first appointment that covers basic information and consent. This keeps the first session itself focused on you rather than on paperwork.",
        ],
      },
      {
        h2: "Prefer to call?",
        paragraphs: [
          "If you would rather speak with someone directly before booking online, you can reach us by phone at 613-707-0333. We are happy to answer questions and help you figure out the right next step.",
        ],
        internalLinks: [
          { href: "/consultation?source=website", label: "Book your free consultation online" },
        ],
      },
    ],
    relatedSlugs: ["what-is-valisen", "first-therapy-session", "dont-know-what-i-need"],
  },

  "languages-offered": {
    question: "Do you offer therapy in languages other than English?",
    category: "About Valisen",
    categorySlug: "about-valisen",
    metaTitle: `Therapy in ${LANGUAGE_LIST} | Valisen`,
    metaDescription:
      `Valisen Mental Health offers online therapy in ${LANGUAGE_LIST} across Ontario. See who speaks each language and how to book a free consultation.`,
    updatedDate: "2026-12-20",
    intro:
      `Yes. Valisen therapists currently offer sessions in ${LANGUAGE_LIST}. The language you work in matters: it can be hard to describe a feeling, a memory or a family situation precisely when you're translating it first.`,
    sections: [
      {
        h2: "Who offers therapy in each language",
        paragraphs: [
          WHO_SPEAKS_WHAT,
          "When you request a consultation, add your preferred language in the notes so we can match you with the right therapist.",
        ],
        internalLinks: [
          ...getLiveLanguagePages().map((page) => ({ href: page.path, label: page.label })),
          { href: "/therapists", label: "Compare all therapists" },
        ],
      },
      {
        h2: "Why it matters",
        paragraphs: [
          "Many people who are fluent in English still find that certain experiences, emotions or memories are tied to their first language. This can be especially true of childhood, family and identity.",
          "You can also move between languages during a session. Some people talk about work in English and family in their first language, and that's fine.",
        ],
      },
    ],
    relatedSlugs: ["what-is-valisen", "how-to-book", "how-to-find-therapist"],
  },

  "therapist-credentials": {
    question: "Are your therapists licensed and regulated in Ontario?",
    category: "About Valisen",
    categorySlug: "about-valisen",
    metaTitle: "Are Valisen Therapists Licensed and Regulated in Ontario?",
    metaDescription:
      "Valisen therapists are registered with CRPO or OCSWSSW, the Ontario colleges for psychotherapists and social workers. How to check any therapist's registration.",
    updatedDate: "2026-12-20",
    intro:
      "Credential transparency matters. In Ontario, anyone can call themselves a \"counsellor\" or \"life coach\" without any regulated training. Understanding what makes a therapist regulated — and how to verify it — protects you as a client.",
    sections: [
      {
        h2: "What it means to be regulated in Ontario",
        paragraphs: [
          "Regulated professionals in Ontario are registered with a professional college that holds them to legally enforceable standards of practice. These standards cover initial training requirements (a master's-level program for RPs, and a bachelor's or master's degree in social work for RSWs), ongoing professional development, professional liability insurance, and a formal complaints and discipline process that the public can access.",
          "Being regulated is not the same as being licensed — in Canada, we typically use the term \"registered\" — but the implications are similar: you have recourse if your care falls below professional standards.",
        ],
      },
      {
        h2: "Valisen therapist designations",
        paragraphs: [
          "Valisen therapists are credentialed members of either the College of Registered Psychotherapists of Ontario (CRPO), as Registered Psychotherapists (RP), or the Ontario College of Social Workers and Social Service Workers (OCSWSSW), as Registered Social Workers (RSW). RPs complete master's-level psychotherapy training, and RSWs hold a bachelor's or master's degree in social work. Both must keep an active registration with their college.",
        ],
      },
      {
        h2: "How to verify",
        paragraphs: [
          "You can verify any therapist's registration at any time through the public registries maintained by CRPO (crpo.ca) or OCSWSSW (ocswssw.org). We are happy to provide the registration number and designation of any Valisen therapist upon request.",
        ],
        internalLinks: [
          { href: "/therapists", label: "Meet our therapists" },
          { href: "/faq/rp-vs-rsw", label: "What is the difference between an RP and an RSW?" },
        ],
      },
    ],
    sources: [
      {
        label: "CRPO, Who we are",
        href: "https://crpo.ca/about-us/who-we-are/",
      },
      {
        label: "OCSWSSW, Psychotherapy",
        href: "https://www.ocswssw.org/registrants/psychotherapy/",
      },
    ],
    relatedSlugs: ["rp-vs-rsw", "what-is-valisen", "does-insurance-cover-therapy"],
  },

  "same-fight-over-and-over": {
    question: "Why do we keep having the same fight?",
    category: "Relationships",
    categorySlug: "relationships",
    metaTitle: "Why Do We Keep Having the Same Fight? | Valisen",
    metaDescription:
      "Same argument, different day? Why couples repeat the same fight, what's usually underneath it, and what to try the next time it starts.",
    publishedDate: "2026-12-25",
    updatedDate: "2026-12-25",
    intro:
      "Usually because the topic changes but the pattern doesn't. One of you pushes to sort it out now, the other shuts down or leaves the room, and each of those reactions sets off the other. By the end you're both hurt, nothing is settled, and it's waiting for next time.",
    sections: [
      {
        h2: "It's rarely about the dishes",
        paragraphs: [
          "The dishes are real, and someone does have to wash them. But if the same fight keeps coming back after you've agreed on a chore chart, there's probably a second conversation under the first.",
          "\"You never help\" might mean \"I feel like I'm doing this alone.\" \"Nothing I do is good enough\" might mean \"I've stopped trying because I expect to get it wrong.\" Those are harder to say, so the dishes get the argument instead.",
        ],
      },
      {
        h2: "The push and pull pattern",
        paragraphs: [
          "Therapists often call this pursue and withdraw. One person moves toward the problem: asking, repeating, raising their voice. The other moves away from it: going quiet, looking at their phone, saying \"I'm not doing this right now.\"",
          "From the inside, each reaction makes sense. The person pushing thinks silence means you don't care. The person pulling away thinks talking will make it worse. So one gets louder, the other gets quieter, and both feel proven right.",
          "You can also swap roles. You might chase when it's about time together and shut down when it's about money.",
        ],
      },
      {
        h2: "What to try next time",
        paragraphs: [
          "Name it early. Something like \"We're doing the thing again\" puts the two of you on the same side of it.",
          "Take a real break. If either of you is too worked up to listen, stop, and say when you'll come back to it. Twenty or thirty minutes doing something else is often enough. Leaving without a time to return can feel like walking out.",
          "Start with one specific thing. \"When I came home to the mess on Tuesday, I felt like I was on my own\" is easier to answer than \"You're so selfish.\"",
          "Say back what you heard before you reply. It feels awkward, and it slows things down, which is the point.",
        ],
        callout:
          "If arguments include hitting, threats, or one person controlling the other, these tips aren't the right tool. Call the Assaulted Women's Helpline at 1-866-863-0511, or 211 to find local support. If you're in immediate danger, call 911.",
      },
      {
        h2: "When to get help with it",
        paragraphs: [
          "Think about talking to someone if you've started avoiding whole subjects, if you say things you can't take back, if your kids are hearing it, or if one of you has stopped trying. You don't have to wait until it's that bad, either.",
          "In couples therapy, the pattern usually shows up in the room. Your therapist can stop it partway through and help each of you say the part that normally gets lost.",
        ],
        internalLinks: [
          { href: "/online-couples-therapy-ontario", label: "How online couples therapy works" },
          { href: "/new-parents-couples-therapy-ontario", label: "Couples therapy for new parents" },
          { href: "/faq/adhd-and-relationships", label: "When ADHD is part of the fight" },
        ],
      },
    ],
    faqs: [
      {
        question: "Is it normal to have the same argument for years?",
        answer:
          "Yes, many couples have a few disagreements that never fully go away. What matters more is whether you can talk about them without hurting each other.",
      },
      {
        question: "Does arguing mean we should break up?",
        answer:
          "Not on its own. Look at how you argue, whether you can make up afterward, and whether you both feel safe and respected the rest of the time.",
      },
    ],
    relatedSlugs: ["partner-wont-go-to-couples-therapy", "couples-therapy-cost-ontario", "after-discovering-an-affair"],
  },

  "partner-wont-go-to-couples-therapy": {
    question: "What if my partner won't go to couples therapy?",
    category: "Relationships",
    categorySlug: "relationships",
    metaTitle: "My Partner Won't Go to Couples Therapy: What Now? | Valisen",
    metaDescription:
      "Your partner says no to couples therapy. How to bring it up without a fight, what might be behind the no, and what you can do on your own.",
    publishedDate: "2026-12-25",
    updatedDate: "2026-12-25",
    intro:
      "You can't make someone go, but a no today isn't always a no forever. Find out what worries them about it, ask for one short call instead of a commitment, and know that you can start on your own if they still say no.",
    sections: [
      {
        h2: "What might be behind the no",
        paragraphs: [
          "Your partner may expect to be blamed for an hour while a stranger takes notes. They may think therapy is for couples who are about to split up. They may worry about the cost, not want to talk about private things, or have had a bad experience before.",
          "They may also be unsure about the relationship and afraid therapy will force a decision. Asking \"What do you picture happening there?\" will tell you more than listing reasons they should go.",
        ],
      },
      {
        h2: "How to bring it up",
        paragraphs: [
          "Pick a calm moment, not the end of a fight. Talk about yourself: \"I miss how we used to be, and I don't know how to fix it by myself.\"",
          "Make the ask small. A free 20-minute phone call is easier to agree to than \"therapy.\" Offer to let them pick the therapist, or the time.",
          "Say what it isn't. A couples therapist doesn't pick a winner, and going doesn't mean you've failed.",
          "Leave room for an answer. Pressing for a yes on the spot, or threatening to leave to get one, tends to get you someone who sits in the session and says nothing.",
        ],
        callout:
          "If your partner stops you from getting help, checks your phone, or frightens you, don't push for couples therapy. Get support on your own first. The Assaulted Women's Helpline is open day and night at 1-866-863-0511.",
      },
      {
        h2: "Starting on your own",
        paragraphs: [
          "Individual sessions can still be about the relationship. You can look at how you react when things get tense, what you need and haven't said, where your limits are, and what you'd do if nothing changed.",
          "If your partner decides to join later, ask your therapist how that would work. Some will suggest a different therapist for the couples sessions, so neither of you feels outnumbered.",
        ],
        internalLinks: [
          { href: "/relationship-counselling-ottawa", label: "Relationship counselling, alone or together" },
          { href: "/online-couples-therapy-ontario", label: "What happens in online couples therapy" },
        ],
      },
    ],
    faqs: [
      {
        question: "Can couples therapy work if one person doesn't want to be there?",
        answer:
          "It's harder, but being unsure is a fine place to start. Tell the therapist at the beginning, so the first sessions can be about whether and how you want to do this.",
      },
      {
        question: "What if my partner says it's too late?",
        answer:
          "Take it seriously and ask what they mean. Some people want help separating well, and some are worn out and not sure. A session can be a place to find out which, without promising to fix things.",
      },
    ],
    relatedSlugs: ["same-fight-over-and-over", "couples-therapy-cost-ontario", "first-therapy-session"],
  },

  "after-discovering-an-affair": {
    question: "What should I do after discovering an affair?",
    category: "Relationships",
    categorySlug: "relationships",
    metaTitle: "What to Do After Discovering an Affair | Valisen",
    metaDescription:
      "Just found out about an affair? What to do in the first days and weeks, what can wait, and where to get support in Ontario, alone or together.",
    publishedDate: "2026-12-25",
    updatedDate: "2026-12-25",
    intro:
      "Look after the basics first: sleep, food, safety, and one person you trust. You don't have to decide whether to stay or leave while you're in shock. Most big decisions can wait a few weeks, and you'll make them with a clearer head.",
    sections: [
      {
        h2: "The first few days",
        paragraphs: [
          "Your body may react before your mind catches up. Shaking, not sleeping, losing your appetite, or going completely numb can all happen after a shock.",
          "Keep things small. Eat something plain, drink water, and ask for help with the kids or a day off if you can. Tell one steady person who will listen without taking over. It's hard to take back what you tell everyone, or post, on the first night.",
          "Some space can help. That might mean separate rooms, or a night at a friend's.",
        ],
        callout:
          "If you're thinking about suicide, call or text 9-8-8 any time. If you're afraid of what your partner might do, or of what you might do, call 911.",
      },
      {
        h2: "What to sort out now, and what can wait",
        paragraphs: [
          "Sort out soon: whether contact with the other person has stopped, whether you need sexual health testing (a doctor, walk-in clinic or public health clinic can arrange it), and what the children will be told, if anything.",
          "Let wait if you can: whether the relationship is over, whether you forgive them, and what the whole family should know. If you need to know your options about housing, money or parenting, a family lawyer can explain them without you having to act on anything.",
        ],
      },
      {
        h2: "Asking questions without going in circles",
        paragraphs: [
          "Wanting every detail is a normal reaction. Some answers help you understand what happened. Others, often the graphic ones, can be hard to stop picturing.",
          "Try setting a time to talk and a time to stop, and write your questions down in between. Before you ask one, check with yourself: will knowing this help me decide something?",
        ],
      },
      {
        h2: "Getting support",
        paragraphs: [
          "You can see a therapist alone, together, or alone first and together later. Therapy can't promise to save the relationship. It can give you both a steadier place to work out what happened and what you want.",
        ],
        internalLinks: [
          { href: "/affair-recovery-counselling-ontario", label: "Counselling after an affair, online in Ontario" },
          { href: "/trauma-therapy-ottawa", label: "Individual trauma therapy" },
        ],
      },
    ],
    faqs: [
      {
        question: "Can a relationship recover after an affair?",
        answer:
          "Some do and some don't. It usually takes honesty, an end to the affair, and time from both people. Nobody can tell you in the first weeks which way yours will go.",
      },
      {
        question: "Should we tell the kids?",
        answer:
          "Children notice tension, but they don't need adult details. A simple, true line such as \"We're going through a hard time, and it's not because of you\" is often enough at first.",
      },
    ],
    relatedSlugs: ["partner-wont-go-to-couples-therapy", "same-fight-over-and-over", "couples-therapy-cost-ontario"],
  },

  "couples-therapy-cost-ontario": {
    question: "How much does couples therapy cost in Ontario, and does insurance cover it?",
    category: "Relationships",
    categorySlug: "relationships",
    metaTitle: "Couples Therapy Cost in Ontario: Fees & Insurance | Valisen",
    metaDescription:
      "What couples therapy costs in Ontario, why it's priced differently from individual sessions, whether insurance or OHIP covers it, and what to ask your plan.",
    publishedDate: "2026-12-25",
    updatedDate: "2026-12-25",
    intro:
      `There's no set price in Ontario. Each clinic decides its own fees. At Valisen, couples sessions are ${COUPLES_PRICE_TEXT}, and that's the total for both of you. OHIP doesn't cover private couples therapy, and only some benefits plans do.`,
    sections: [
      {
        h2: "What changes the price",
        paragraphs: [
          "Fees vary with the therapist's profession and training, the length of the session, and the clinic. Couples sessions often cost more than individual ones, because two people are taking part and sessions can run longer.",
          "When you compare clinics, check three things: how long the session is, whether the price is for both of you, and what happens if you have to cancel late.",
        ],
      },
      {
        h2: "Does insurance cover couples therapy?",
        paragraphs: [
          "Sometimes. A plan that covers individual sessions with a Registered Psychotherapist or Registered Social Worker may still leave out couples sessions, or treat them differently. The only way to know is to ask your own plan.",
          "Here's what to ask: Do you cover couples or relationship therapy? Which types of provider? Whose plan does the claim go through? Can the rest be claimed on my partner's plan? Is there a yearly limit, and do I need a doctor's note?",
          "Ask before your first paid session, and write down the name of the person you spoke with. If your plan needs the receipt set up a certain way, tell us before the session. A receipt has to show the service you actually received, so couples therapy can't be billed as individual therapy.",
        ],
        internalLinks: [{ href: "/insurance", label: "Insurance and direct billing at Valisen" }],
      },
      {
        h2: "Is a 50 or 75-minute session better value?",
        paragraphs: [
          "Fifty minutes suits regular check-ins and couples working on one thing at a time. Seventy-five gives you longer to settle in, get into something hard and finish it. You can ask your therapist what they'd suggest, and you can switch.",
        ],
      },
      {
        h2: "Ways to manage the cost",
        paragraphs: [
          "Use both partners' benefits if your plans allow it. Ask about meeting every two weeks instead of weekly. You may also be able to claim therapy as a medical expense at tax time.",
          "If private fees are out of reach, call 211 to ask about lower-cost counselling near you.",
        ],
        internalLinks: [
          { href: "/faq/tax-deductible-therapy", label: "Claiming therapy on your taxes" },
          { href: "/online-couples-therapy-ontario", label: "Online couples therapy in Ontario" },
        ],
      },
    ],
    relatedSlugs: ["therapy-cost-ottawa", "does-insurance-cover-therapy", "partner-wont-go-to-couples-therapy"],
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const CATEGORY_LABELS: Record<string, string> = {
  "mental-health-signs": "Mental Health Signs",
  relationships: "Relationships",
  "adhd-focus": "ADHD and Focus",
  "finding-a-therapist": "Finding a Therapist",
  "cost-insurance": "Cost and Insurance",
  sessions: "About Sessions",
  "about-valisen": "About Valisen",
};

export function generateStaticParams() {
  return Object.keys(FAQ_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = FAQ_PAGES[slug];
  if (!page) return {};
  return pageMetadata({
    path: `/faq/${slug}`,
    title: page.metaTitle,
    description: page.metaDescription,
    absoluteTitle: true,
  });
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function FAQEntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = FAQ_PAGES[slug];
  if (!page) notFound();

  const related = page.relatedSlugs
    .map((s) => FAQ_PAGES[s])
    .filter(Boolean) as FAQPageEntry[];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: page.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: page.intro + " " + page.sections.map((s) => [...s.paragraphs, ...(s.points ?? []).map((point) => `${point.title}: ${point.body}`)].join(" ")).join(" "),
        },
      },
      ...(page.faqs ?? []).map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    ],
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.question,
    description: page.metaDescription,
    datePublished: page.publishedDate ?? PUBLISHED_DATE,
    dateModified: page.updatedDate,
    inLanguage: "en-CA",
    mainEntityOfPage: absoluteUrl(`/faq/${slug}`),
    author: { "@id": `${absoluteUrl("/")}/#organization` },
    publisher: { "@id": `${absoluteUrl("/")}/#organization` },
  };

  const breadcrumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
    { name: page.question, path: `/faq/${slug}` },
  ]);
  const therapists = page.booking ? therapistsForSpecialty(getSpecialty("adhd-therapy-ottawa")!) : [];
  const shownDate = page.clinicalReview?.date ?? page.updatedDate;
  const wasUpdated = page.updatedDate > (page.publishedDate ?? PUBLISHED_DATE);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbs) }}
      />
      <NavBar bookingHref={page.booking ? "#book" : undefined} />

      <main>
        {/* ── Breadcrumb ── */}
        <nav
          aria-label="Breadcrumb"
          className="border-b border-hairline bg-white px-6 py-3"
        >
          <ol className="container-v flex max-w-[860px] items-center gap-1.5 text-[12px] text-ink-secondary">
            <li>
              <Link href="/" className="hover:text-teal">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={12} />
            </li>
            <li>
              <Link href="/faq" className="hover:text-teal">
                FAQ
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={12} />
            </li>
            <li>
              <Link
                href={`/faq#${page.categorySlug}`}
                className="hover:text-teal"
              >
                {CATEGORY_LABELS[page.categorySlug] ?? page.category}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={12} />
            </li>
            <li className="truncate max-w-[220px] text-ink" aria-current="page">
              {page.question}
            </li>
          </ol>
        </nav>

        {/* ── Article ── */}
        <article className="bg-canvas py-16 md:py-24">
          <div className="container-v max-w-[860px]">
            {/* Back link */}
            <Link
              href="/faq"
              className="mb-8 flex w-fit items-center gap-1.5 text-[13px] text-teal hover:text-teal-dark"
            >
              <ArrowLeft size={14} />
              Back to all FAQs
            </Link>

            {/* Category tag */}
            <span className="badge-outline-teal mb-6 inline-block text-[11px] uppercase tracking-[0.08em]">
              {page.category}
            </span>

            {/* H1 */}
            <h1 className="font-serif text-[34px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-[42px]">
              {page.question}
            </h1>

            {/* A review is only claimed when a named clinician did one. */}
            <p className="mt-4 text-[13px] text-ink-secondary">
              {page.clinicalReview ? (
                <>
                  Clinically reviewed by{" "}
                  {page.clinicalReview.profileHref ? (
                    <Link href={page.clinicalReview.profileHref} className="text-teal-dark underline underline-offset-2">
                      {page.clinicalReview.name}
                    </Link>
                  ) : (
                    page.clinicalReview.name
                  )}
                  , {page.clinicalReview.credentials},{" "}
                </>
              ) : wasUpdated ? (
                "By Valisen Mental Health. Last updated "
              ) : (
                "By Valisen Mental Health. Published "
              )}
              <time dateTime={shownDate}>
                {new Date(`${shownDate}T12:00:00Z`).toLocaleDateString("en-CA", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                })}
              </time>
            </p>

            {/* Intro */}
            <p className="mt-8 text-[17px] leading-[1.8] text-ink md:text-[18px]">
              {page.intro}
            </p>

            {/* Divider */}
            <div className="my-10 h-px bg-hairline" />

            {/* Sections */}
            <div className="space-y-10">
              {page.sections.map((section, i) => (
                <section key={i}>
                  {section.h2 && (
                    <h2 className="mb-4 font-serif text-[22px] font-medium leading-[1.2] tracking-[-0.4px] text-ink md:text-[26px]">
                      {section.h2}
                    </h2>
                  )}
                  <div className="space-y-4">
                    {section.paragraphs.map((p, j) => (
                      <p key={j} className="text-[16px] leading-[1.85] text-ink-secondary">
                        {p}
                      </p>
                    ))}
                  </div>

                  {section.points ? (
                    <dl className={section.paragraphs.length > 0 ? "mt-6" : ""}>
                      {section.points.map((point) => (
                        <div key={point.title} className="border-t border-black/10 py-4 last:border-b">
                          <dt className="text-[17px] font-semibold leading-7 text-ink">{point.title}</dt>
                          <dd className="mt-1 text-[16px] leading-[1.75] text-ink-secondary">{point.body}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  {section.lookalikes ? (
                    <div className="mt-6">
                      {section.lookalikes.map((item) => (
                        <div key={item.name} className="border-t border-black/10 py-5 last:border-b">
                          <h3 className="text-[17px] font-semibold leading-7 text-ink">{item.name}</h3>
                          <dl className="mt-2 grid gap-3 text-[16px] leading-7 sm:grid-cols-2 sm:gap-8">
                            <div>
                              <dt className="text-[14px] text-ink-secondary">How it can look like ADHD</dt>
                              <dd className="text-ink">{item.overlap}</dd>
                            </div>
                            <div>
                              <dt className="text-[14px] text-ink-secondary">A clue it could be this</dt>
                              <dd className="text-ink">{item.clue}</dd>
                            </div>
                          </dl>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  {section.table === "valisen-fees" ? (
                    <div className="mt-6"><TherapistFeeTable /></div>
                  ) : null}
                  {section.table === "provider-comparison" ? <ProviderComparison /> : null}
                  {section.table === "benefits-examples" ? <BenefitsExamples /> : null}

                  {/* Callout block */}
                  {section.callout && (
                    <div className="mt-5 rounded-[12px] border border-teal/20 bg-teal/[0.06] px-5 py-4 text-[14px] leading-[1.7] text-teal-dark">
                      {section.callout}
                    </div>
                  )}

                  {/* Internal links */}
                  {section.internalLinks && section.internalLinks.length > 0 && (
                    <ul className="mt-5 space-y-1.5">
                      {section.internalLinks.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-teal underline underline-offset-2 hover:text-teal-dark"
                          >
                            {link.label}
                            <ChevronRight size={13} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              {page.faqs && page.faqs.length > 0 ? (
                <section aria-labelledby="more-questions">
                  <h2
                    id="more-questions"
                    className="mb-5 font-serif text-[22px] font-medium leading-[1.2] tracking-[-0.4px] text-ink md:text-[26px]"
                  >
                    Other common questions
                  </h2>
                  <dl className="divide-y divide-hairline border-y border-hairline">
                    {page.faqs.map((faq) => (
                      <div key={faq.question} className="py-5">
                        <dt className="text-[16px] font-semibold text-ink">{faq.question}</dt>
                        <dd className="mt-2 text-[15.5px] leading-[1.75] text-ink-secondary">{faq.answer}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ) : null}

              {page.sources && page.sources.length > 0 ? (
                <section aria-labelledby="sources">
                  <h2 id="sources" className="mb-3 text-[14px] font-semibold text-ink">Sources</h2>
                  <ul className="space-y-1.5 text-[14px]">
                    {page.sources.map((source) => (
                      <li key={source.href}>
                        <a
                          href={source.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-teal-dark underline underline-offset-2 hover:text-teal"
                        >
                          {source.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          </div>
        </article>

        {/* ── Related questions ── */}
        {related.length > 0 && (
          <section className="bg-white py-16">
            <div className="container-v max-w-[860px]">
              <h2 className="mb-8 font-serif text-[22px] font-medium tracking-[-0.4px] text-ink">
                Related questions
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r.question}
                    href={`/faq/${Object.keys(FAQ_PAGES).find((k) => FAQ_PAGES[k] === r)}`}
                    className="group rounded-[14px] border border-hairline bg-[#FAFAF8] p-5 transition-all duration-200 hover:border-teal/30 hover:shadow-sm"
                  >
                    <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-teal">
                      {r.category}
                    </span>
                    <p className="text-[14px] font-medium leading-[1.4] text-ink group-hover:text-teal">
                      {r.question}
                    </p>
                  </Link>
                ))}
              </div>
              <div className="mt-8">
                <Link
                  href="/faq"
                  className="inline-flex items-center gap-1.5 text-[14px] text-teal underline underline-offset-2 hover:text-teal-dark"
                >
                  <ArrowLeft size={14} />
                  View all FAQs
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ── CTA ── */}
        {page.booking ? (
          <>
            <section className="bg-[#E7EFE9] py-16 md:py-20" aria-labelledby="article-therapists">
              <div className="container-v">
                <h2 id="article-therapists" className="font-serif text-[30px] font-medium leading-[1.12] tracking-[-0.8px] text-ink md:text-[42px]">
                  Therapists who work with ADHD
                </h2>
                <p className="mb-9 mt-4 max-w-[640px] text-[16px] leading-[1.75] text-ink-secondary">
                  Online across Ontario, with or without a diagnosis. We don&apos;t assess ADHD or prescribe medication.
                </p>
                <FeaturedTherapists
                  therapists={therapists}
                  display={(therapist) => ({
                    focus: ["ADHD", ...therapist.specialties.filter((item) => item !== "ADHD")].slice(0, 4).join(", "),
                  })}
                />
              </div>
            </section>
            <EmbeddedConsultationForm
              audience={page.booking.audience}
              heading={page.booking.heading}
              intro={page.booking.intro}
              therapists={therapists.map(({ slug: id, name, languages }) => ({ slug: id, name, languages }))}
            />
            <StickyBookingBar label="Book a free call" />
          </>
        ) : (
        <section className="bg-teal-dark py-20">
          <div className="container-v max-w-[680px] text-center">
            <span className="badge-outline-white mb-5">READY TO START?</span>
            <h2 className="font-serif text-[30px] font-medium leading-[1.1] tracking-[-0.8px] text-canvas md:text-[36px]">
              Still have questions? Let&apos;s talk.
            </h2>
            <p className="mx-auto mt-4 max-w-[480px] text-[15px] leading-[1.7] text-white/75">
              Book a free 20-minute phone consultation. No pressure, no commitment — just a real
              conversation about how we can help.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href={MATCHING_FORM_URL} className="btn-primary">
                Book Free Consultation
              </Link>
              <a
                href="tel:613-707-0333"
                className="text-[14px] font-medium text-white/80 hover:text-white"
              >
                or call 613‑707‑0333
              </a>
            </div>
          </div>
        </section>
        )}
      </main>

      <Footer />
    </>
  );
}
