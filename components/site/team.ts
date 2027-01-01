import { getActiveTherapists, type Therapist } from "@/lib/therapists";

/**
 * Plain-spoken profile copy for the redesigned site, from each person's own
 * profile in lib/therapists.ts. Fees, languages and registration numbers are
 * read from there, never repeated here.
 */
export type SiteProfile = {
  /** Photo crop in the strip, and in the large profile photo. */
  position: string;
  heroPosition: string;
  title: string;
  strip: string;
  sees: string;
  where: string;
  line: string;
  native?: string;
  about: string[];
  areas: Array<{ title: string; body: string }>;
  how: string;
  howBody: string;
  uses: string;
  training: Array<{ label: string; value: string }>;
};

const PROFILES: Record<string, SiteProfile> = {
  "rachel-chen": {
    "position": "50% 35%",
    "heroPosition": "50% 40%",
    "title": "Registered Psychotherapist",
    "strip": "Children from 6, teens, adults and couples. Anxiety, ADHD, self-esteem.",
    "sees": "Children from 6, teens, adults and couples",
    "where": "By video, anywhere in Ontario",
    "line": "For when life, work or school has left you anxious, low or worn out, or you're finding your feet in a new country.",
    "about": [
      "Rachel sees people from age 6 up, on their own or as a couple. Parents often come to her with a child who is struggling with worry, anger, ADHD or school.",
      "Her own experience as a BIPOC person is part of why she cares about supporting immigrants, whether they've just arrived or have been here for years.",
      "She works in English and Mandarin. In a family where the child thinks in English and the parent worries in Mandarin, nobody has to translate."
    ],
    "areas": [
      {
        "title": "Children and teens",
        "body": "Worry, low mood, anger, school stress and changes at home."
      },
      {
        "title": "Anxiety and depression",
        "body": "Feeling anxious, down or overwhelmed by life, work or studies."
      },
      {
        "title": "ADHD",
        "body": "Emotions, self-esteem and everyday coping. This is support, not an ADHD assessment."
      },
      {
        "title": "Relationships and couples",
        "body": "For couples, and for anyone who finds it hard to say what they need."
      },
      {
        "title": "Family",
        "body": "Patterns that hold you back, and how they shape the way you connect now."
      },
      {
        "title": "Self-esteem and perfectionism",
        "body": "Harsh self-criticism, impossible standards and lost confidence."
      },
      {
        "title": "Culture and immigration",
        "body": "A new country, family expectations and belonging."
      },
      {
        "title": "LGBTQ2+ identity",
        "body": "Room to explore who you are at your own pace."
      }
    ],
    "how": "She builds a plan around you.",
    "howBody": "That might be a few focused sessions or longer-term support. Together you work out what's worrying you and what's getting in the way, then build skills for it.",
    "uses": "CBT, DBT, ACT, EFT, solution-focused, attachment and relational, psychodynamic, mindfulness and narrative therapy",
    "training": [
      {
        "label": "Degree",
        "value": "Master of Education in Counselling Psychology, University of Ottawa"
      },
      {
        "label": "Couples training",
        "value": "Gottman Method Couples Therapy, Levels 1 and 2"
      },
      {
        "label": "Also trained in",
        "value": "CPI Nonviolent Crisis Intervention"
      }
    ],
    "native": "提供普通话心理咨询服务"
  },
  "salima-chehardine": {
    "position": "50% 25%",
    "heroPosition": "50% 25%",
    "title": "Registered Social Worker",
    "strip": "Adults. Grief, trauma, relationships, burnout.",
    "sees": "Adults",
    "where": "By video, anywhere in Ontario",
    "line": "Over 10 years in mental health, in whichever of three languages feels most like you.",
    "about": [
      "Salima works with adults going through depression, anxiety, grief, relationship trouble, burnout at work and PTSD.",
      "She has more than 10 years of experience in mental health, including work with individuals, families, older adults and teens. At Valisen she sees adults one on one.",
      "She is fluent in English, Arabic and French and offers therapy in all three."
    ],
    "areas": [
      {
        "title": "Anxiety",
        "body": "Worry and overwhelm that make everyday life harder."
      },
      {
        "title": "Depression",
        "body": "Low mood, low motivation and heaviness."
      },
      {
        "title": "Grief",
        "body": "Loss, and everything that changes with it."
      },
      {
        "title": "Trauma and PTSD",
        "body": "The lasting effects of difficult experiences."
      },
      {
        "title": "Relationships",
        "body": "Communication, and patterns that keep repeating."
      },
      {
        "title": "Burnout at work",
        "body": "Exhaustion, and finding a pace you can keep."
      },
      {
        "title": "Hard seasons",
        "body": "When your usual ways of coping stop being enough."
      },
      {
        "title": "Faith and culture",
        "body": "Therapy that makes room for faith, spirituality and identity."
      }
    ],
    "how": "Part science, part art.",
    "howBody": "Salima sees therapy as something you do together. She makes space to explore and reflect, and helps you build resilience and make changes that last.",
    "uses": "Person-centred therapy, CBT, DBT, ACT, EFT, solution-focused, narrative and trauma-informed care",
    "training": [
      {
        "label": "Degrees",
        "value": "Master of Social Work, Dalhousie University. Bachelor of Social Work, University of Manitoba"
      },
      {
        "label": "Experience",
        "value": "Over 10 years as a mental health social worker"
      }
    ]
  },
  "ryann-simpson": {
    "position": "50% 20%",
    "heroPosition": "50% 20%",
    "title": "Registered Social Worker",
    "strip": "Adults and couples. Anxiety, OCD, people-pleasing. By video or phone.",
    "sees": "Adults and couples",
    "where": "By video or phone, in Ontario and Saskatchewan",
    "line": "For people who seem to have it together and are struggling underneath.",
    "about": [
      "Ryann often works with people who describe themselves as self-aware and intuitive, and who are dealing with anxiety, overwhelm and self-criticism on the inside.",
      "She thinks therapy should be more than a good listener. You should leave with something you can use, like understanding why a pattern keeps repeating or knowing your next step.",
      "Many of her clients are deep thinkers and feelers, including people who consider themselves highly sensitive."
    ],
    "areas": [
      {
        "title": "Anxiety",
        "body": "Overwhelm behind a put-together exterior."
      },
      {
        "title": "OCD",
        "body": "Support for obsessive-compulsive disorder."
      },
      {
        "title": "ADHD",
        "body": "Day-to-day patterns, planning and follow-through."
      },
      {
        "title": "Perfectionism",
        "body": "And the self-criticism that comes with it."
      },
      {
        "title": "People-pleasing",
        "body": "Boundaries, and relationships that feel more honest."
      },
      {
        "title": "Relationships",
        "body": "Patterns and communication, on your own or as a couple."
      },
      {
        "title": "Self-esteem",
        "body": "A steadier relationship with yourself."
      },
      {
        "title": "Stress, burnout and big changes",
        "body": "Coping in a way you can keep up."
      }
    ],
    "how": "Curious, and focused on what fits you.",
    "howBody": "She wants to understand what shapes you, then give you insight, tools and strategies you can work with between sessions.",
    "uses": "",
    "training": []
  },
  "tim-kahtava": {
    "position": "55% 50%",
    "heroPosition": "55% 50%",
    "title": "Registered Psychotherapist",
    "strip": "Individuals, couples and families. Anxiety, depression, trauma.",
    "sees": "Individuals, couples and families",
    "where": "By video, anywhere in Ontario",
    "line": "Over 20 years of helping people when their old ways of coping stop working.",
    "about": [
      "Tim works with individuals, couples and families when stress, conflict, grief or emotional pain starts getting in the way of daily life.",
      "He has more than 20 years of experience, including a lot of online therapy and counselling through employee assistance programs.",
      "From 1997 to 2020 he was a director and therapist at Northshore Counselling Centre."
    ],
    "areas": [
      {
        "title": "Anxiety",
        "body": "Worry, panic and the habits that keep them going."
      },
      {
        "title": "Depression",
        "body": "Low mood, isolation and getting routines back."
      },
      {
        "title": "Trauma",
        "body": "Work informed by EMDR, with practical ways to feel steady."
      },
      {
        "title": "Couples",
        "body": "Communication, conflict and practical next steps."
      },
      {
        "title": "Families",
        "body": "Strain, transitions and stress you share."
      },
      {
        "title": "Resilience",
        "body": "Handling emotions and responding to stress more steadily."
      },
      {
        "title": "Life changes",
        "body": "Uncertainty, grief and new responsibilities."
      }
    ],
    "how": "Practical and easy to talk to.",
    "howBody": "Tim helps you get clear on your goals, then builds skills you can use outside the session. He looks after what you need right now and the longer-term change.",
    "uses": "CBT, DBT, EMDR and solution-focused therapy",
    "training": [
      {
        "label": "Education",
        "value": "Master of Divinity. BA in Psychology"
      },
      {
        "label": "Training",
        "value": "CBT Practitioner course certificate, 2023"
      },
      {
        "label": "Experience",
        "value": "Over 20 years with individuals, couples and families"
      }
    ]
  },
  "meryem-ibrahim": {
    "position": "50% 20%",
    "heroPosition": "50% 20%",
    "title": "Registered Psychotherapist (Qualifying)",
    "strip": "Adults and couples. Trauma, grief, Islamic counselling.",
    "sees": "Adults and couples",
    "where": "By video, anywhere in Ontario",
    "line": "A place to feel safe, heard and understood, in Arabic or in English.",
    "about": [
      "Meryem works with adults dealing with anxiety, depression, trauma, stress, grief, relationship trouble and big changes.",
      "Arabic is her first language. She has worked with many communities, including immigrants and refugees, and understands how culture, faith and identity affect mental health.",
      "She also offers faith-integrated Islamic counselling."
    ],
    "areas": [
      {
        "title": "Anxiety",
        "body": "Overthinking, tension and never feeling settled."
      },
      {
        "title": "Depression",
        "body": "Low mood, disconnection and lost motivation."
      },
      {
        "title": "Trauma",
        "body": "Care that puts your safety, choices and pace first."
      },
      {
        "title": "Stress",
        "body": "Pressure, exhaustion and feeling overwhelmed."
      },
      {
        "title": "Grief",
        "body": "Loss, and roles that have changed."
      },
      {
        "title": "Relationships",
        "body": "Communication, boundaries and recurring patterns."
      },
      {
        "title": "Life changes",
        "body": "Work, family roles, migration and identity."
      },
      {
        "title": "Culture and faith",
        "body": "Immigration and refugee experiences, and Islamic counselling."
      }
    ],
    "how": "Gentle, and at your pace.",
    "howBody": "Together you make sense of your emotions, spot patterns that aren't helping, and build coping skills. You can speak in whichever language is more comfortable.",
    "uses": "CBT, DBT, solution-focused therapy, trauma-informed and culturally responsive care",
    "training": [
      {
        "label": "What Qualifying means",
        "value": "Registered with the College and practising under clinical supervision"
      }
    ]
  },
  "dayong-quan": {
    "position": "50% 20%",
    "heroPosition": "50% 20%",
    "title": "Registered Psychotherapist",
    "strip": "Adults. Stress, addiction, cultural adjustment.",
    "sees": "Adults",
    "where": "By video, anywhere in Ontario",
    "line": "Calm, steady help with stress, addiction and life between two cultures.",
    "about": [
      "Dayong works with adults facing anxiety, depression, burnout, addiction and big changes.",
      "He has practised meditation for more than 20 years, and it shapes how he works.",
      "He offers therapy in English and Mandarin. Speaking Mandarin can make it easier to describe family pressure or the stress of migration without translating every detail first."
    ],
    "areas": [
      {
        "title": "Anxiety",
        "body": "Worry, tension, overthinking and panic."
      },
      {
        "title": "Depression",
        "body": "Heaviness, lost motivation and lost routines."
      },
      {
        "title": "Stress and burnout",
        "body": "Exhaustion and strain at work."
      },
      {
        "title": "Addiction and mental health",
        "body": "Substance use, and what sits underneath it."
      },
      {
        "title": "Mindfulness",
        "body": "Ways to notice and steady yourself."
      },
      {
        "title": "Life changes",
        "body": "Moving, study, work and major decisions."
      },
      {
        "title": "Culture and immigration",
        "body": "Expectations, family roles and belonging."
      },
      {
        "title": "Behaviour",
        "body": "Practical attention to patterns and change."
      }
    ],
    "how": "Thoughtful and unhurried.",
    "howBody": "He helps you understand your patterns, manage stress and move forward with more clarity. It suits people who like a steady pace.",
    "uses": "Mindfulness-informed counselling, addictions support and behaviour science",
    "training": [
      {
        "label": "Degrees",
        "value": "MA in Counseling Psychology, Yorkville University. MSc in Psychology, East China Normal University"
      },
      {
        "label": "Certificates",
        "value": "Addictions and Mental Health, Humber College. Autism and Behaviour Science, St. Clair College"
      },
      {
        "label": "Also",
        "value": "Professional Qualification for Counselling in China"
      }
    ],
    "native": "提供普通话心理咨询服务"
  }
};

/** Falls back to the main record, so a new therapist shows up before this copy is written. */
export function siteProfile(therapist: Therapist): SiteProfile {
  return PROFILES[therapist.slug] ?? {
    position: therapist.photoPosition ?? "50% 25%",
    heroPosition: therapist.photoPosition ?? "50% 25%",
    title: therapist.credentialSummary,
    strip: `${therapist.populationsServed.join(", ")}. ${therapist.specialties.slice(0, 3).join(", ")}.`,
    sees: therapist.populationsServed.join(", "),
    where: "By video, anywhere in Ontario",
    line: therapist.headline,
    about: therapist.intro,
    areas: therapist.areasOfSupport.map(({ title, description }) => ({ title, body: description })),
    how: therapist.therapyStyle.summary,
    howBody: therapist.therapyStyle.paragraphs[0] ?? "",
    uses: "",
    training: therapist.credentialsList.filter((item) => item.label !== "Registration"),
  };
}

export const firstName = (therapist: Therapist) => therapist.name.split(" ")[0];
export const feeText = (therapist: Therapist) => `$${therapist.therapySessionPriceMaximum}`;

/** What the strip needs to show one person. Plain data, so client components can use it. */
export type StripPerson = {
  slug: string;
  first: string;
  name: string;
  title: string;
  languages: string;
  fee: string;
  works: string;
  photo: string;
  avatar: string;
  position: string;
  href: string;
};

export function stripPeople(
  therapists: Therapist[] = getActiveTherapists(),
  override?: (therapist: Therapist) => Partial<Pick<StripPerson, "title" | "languages" | "fee" | "works" | "href">>,
): StripPerson[] {
  return therapists.map((therapist) => {
    const profile = siteProfile(therapist);
    const languages = therapist.languages;
    return {
      slug: therapist.slug,
      first: firstName(therapist),
      name: therapist.name,
      title: profile.title,
      languages: languages.length > 1 ? `${languages.slice(0, -1).join(", ")} and ${languages.at(-1)}` : languages[0],
      fee: feeText(therapist),
      works: profile.strip,
      photo: therapist.photo ?? "",
      avatar: therapist.avatar ?? therapist.photo ?? "",
      position: profile.position,
      href: therapist.profileUrl,
      ...override?.(therapist),
    };
  });
}
