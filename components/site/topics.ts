import { getLiveSpecialties, type SpecialtySlug } from "@/lib/specialties";

/** Each topic in the visitor's own words. Used on Services and at the top of each topic page. */
export type Topic = {
  slug: SpecialtySlug;
  name: string;
  line: string;
  sounds: string[];
  work: Array<{ title: string; body: string }>;
  question: string;
  answer: string;
  safety?: string;
};

export const TOPICS: Topic[] = [
  {
    "slug": "anxiety-therapy-ottawa",
    "name": "Anxiety",
    "line": "My mind won't switch off.",
    "sounds": [
      "It's 2 a.m. and I'm still going over that conversation.",
      "I jump to the worst case, even when things are fine.",
      "I keep putting off calls and plans because they make me anxious.",
      "My heart races or my stomach turns for no clear reason.",
      "I look like I'm coping. It's taking everything I have."
    ],
    "work": [
      {
        "title": "Find what sets it off",
        "body": "And which habits quietly keep it going."
      },
      {
        "title": "Handle the moment",
        "body": "Ways to steady yourself at work, at home or in public."
      },
      {
        "title": "Stop avoiding things",
        "body": "Small steps, at a pace you agree on."
      }
    ],
    "question": "Do I need a diagnosis?",
    "answer": "No. If worry is getting in the way of your life, that's reason enough."
  },
  {
    "slug": "depression-therapy-ottawa",
    "name": "Depression",
    "line": "Everything feels heavy.",
    "sounds": [
      "I feel low, flat or numb most days.",
      "The things I used to love don't interest me.",
      "Getting up, showering or texting back takes real effort.",
      "I'm hard on myself, and I feel like a burden.",
      "I've pulled away from the people I care about."
    ],
    "work": [
      {
        "title": "Start small",
        "body": "One or two things you can manage this week."
      },
      {
        "title": "Be fairer to yourself",
        "body": "Notice the harsh thoughts, and check if they're true."
      },
      {
        "title": "Get to what's underneath",
        "body": "Loss, stress, or something older that still weighs on you."
      }
    ],
    "question": "Should I see a doctor or a therapist?",
    "answer": "Many people see both. A doctor can check for medical causes and talk about medication. We don't prescribe.",
    "safety": "Thinking about suicide? Call or text 9-8-8 now, any time. We're not a crisis service."
  },
  {
    "slug": "trauma-therapy-ottawa",
    "name": "Trauma",
    "line": "It's over, but my body doesn't know that.",
    "sounds": [
      "Memories or nightmares keep coming back.",
      "I'm always on alert, and I startle easily.",
      "I avoid places and people that remind me of it.",
      "I feel numb, or cut off from the people I love.",
      "It was years ago, and it still shapes how I live."
    ],
    "work": [
      {
        "title": "Feel steadier first",
        "body": "Before you go anywhere near the hard memories."
      },
      {
        "title": "Understand your reactions",
        "body": "They made sense then. You learn to spot an old alarm going off now."
      },
      {
        "title": "Work through it when you're ready",
        "body": "You decide how much to share, and you can stop any time."
      }
    ],
    "question": "Will I have to say what happened?",
    "answer": "Not unless you want to. You can tell your therapist what's off limits."
  },
  {
    "slug": "grief-counselling-ottawa",
    "name": "Grief",
    "line": "Everyone else has moved on. I haven't.",
    "sounds": [
      "Someone I love has died, and I don't know how to do this.",
      "I'm grieving a breakup, a divorce or a family that split apart.",
      "I lost a pregnancy, a job, my health or my home.",
      "I feel guilty, angry or relieved, and I can't tell anyone.",
      "Birthdays and holidays bring it all back."
    ],
    "work": [
      {
        "title": "Say it out loud",
        "body": "To someone who won't change the subject or tell you to stay strong."
      },
      {
        "title": "Get through the days",
        "body": "Sleep, work, parenting, and other people's questions."
      },
      {
        "title": "Carry it forward",
        "body": "Stay connected to who or what you lost, with no deadline."
      }
    ],
    "question": "Is it too soon, or too late?",
    "answer": "Neither. Some people come in the first few weeks. Others come years later."
  },
  {
    "slug": "stress-therapy-ottawa",
    "name": "Stress and burnout",
    "line": "I'm tired all the time, and rest doesn't fix it.",
    "sounds": [
      "I dread work, or I feel numb about a job I used to like.",
      "I look after everyone, and there's nothing left for me.",
      "Small things set me off.",
      "I can't switch off, even on holiday.",
      "I'm thinking about taking leave, or scared to go back."
    ],
    "work": [
      {
        "title": "Find the real source",
        "body": "What's coming from the job, and what's coming from the bar you set for yourself."
      },
      {
        "title": "Set limits you can keep",
        "body": "What to say no to, and how to say it."
      },
      {
        "title": "Recover properly",
        "body": "Rest and routines that fit the life you actually have."
      }
    ],
    "question": "How do I fit this in?",
    "answer": "Sessions are by video, with evening and weekend times. There's no commute."
  },
  {
    "slug": "adhd-therapy-ottawa",
    "name": "ADHD",
    "line": "I know what to do, and I still can't start.",
    "sounds": [
      "I start ten things, finish two, and feel guilty about the rest.",
      "Deadlines only feel real the night before.",
      "Small frustrations turn into big reactions.",
      "People think I don't care. I just forgot.",
      "I've been told to try harder my whole life."
    ],
    "work": [
      {
        "title": "Systems that fit your brain",
        "body": "Ones you can keep up on a bad day, not only a good one."
      },
      {
        "title": "Big feelings",
        "body": "Catch frustration earlier, and have something to do with it."
      },
      {
        "title": "How you talk to yourself",
        "body": "Undo years of being called lazy."
      }
    ],
    "question": "Do I need a diagnosis?",
    "answer": "No. We don't assess or diagnose ADHD, but you can start therapy before, during or after."
  },
  {
    "slug": "self-esteem-therapy-ottawa",
    "name": "Self-esteem",
    "line": "I never feel good enough.",
    "sounds": [
      "I say yes when I want to say no.",
      "One small mistake stays with me all day.",
      "I'm waiting for people to find out I'm faking it.",
      "I compare myself to everyone, and I always lose.",
      "I can't take a compliment."
    ],
    "work": [
      {
        "title": "Notice the pattern",
        "body": "When the doubt shows up, and what it stops you from doing."
      },
      {
        "title": "Find where it came from",
        "body": "Often it's a message you picked up a long time ago."
      },
      {
        "title": "Build something steadier",
        "body": "Self-respect, not forced positivity."
      }
    ],
    "question": "Is this a good enough reason to come?",
    "answer": "Yes. You don't need to be in crisis to talk to someone."
  },
  {
    "slug": "relationship-counselling-ottawa",
    "name": "Relationships",
    "line": "We keep having the same fight.",
    "sounds": [
      "We live together, but we feel like roommates.",
      "There's been an affair, and I don't know if we can fix it.",
      "We can't agree on money, parenting or in-laws.",
      "I don't know if I should stay.",
      "I keep ending up in the same kind of relationship."
    ],
    "work": [
      {
        "title": "Together",
        "body": "Slow the fight down and hear what's underneath. Your therapist won't pick a side."
      },
      {
        "title": "On your own",
        "body": "Boundaries, patterns, or getting over a breakup."
      },
      {
        "title": "A big decision",
        "body": "Get clear on what you want before you act."
      }
    ],
    "question": "What if my partner won't come?",
    "answer": "Come alone. Plenty of people do.",
    "safety": "Not safe with your partner? Book on your own, not as a couple. In danger right now? Call 911."
  },
  {
    "slug": "life-transitions-therapy-ottawa",
    "name": "Life changes",
    "line": "Everything changed, and I don't feel like me.",
    "sounds": [
      "I moved here, and I feel between two worlds.",
      "I had a baby, and I love them, and I'm not okay.",
      "I left a job, or a relationship, and I don't know who I am now.",
      "I wanted this change. So why does it feel like a loss?",
      "Everyone thinks I should be happy."
    ],
    "work": [
      {
        "title": "Make sense of it",
        "body": "What you're losing, and what you're gaining."
      },
      {
        "title": "Find your footing",
        "body": "Steadier days while things are still moving."
      },
      {
        "title": "Work out what's next",
        "body": "At your pace, in your own words."
      }
    ],
    "question": "What if I can't explain what's wrong?",
    "answer": "You don't have to. Tell us what's been going on, and we'll start there."
  },
  {
    "slug": "child-therapy-ottawa",
    "name": "Children from 6",
    "line": "My child isn't themselves.",
    "sounds": [
      "They get a sore stomach every morning before school.",
      "Small things turn into huge meltdowns.",
      "They've pulled away from their friends.",
      "They used to love soccer. Now they won't go.",
      "It's been hard since the move, the separation or the new baby."
    ],
    "work": [
      {
        "title": "Put feelings into words",
        "body": "Before they boil over."
      },
      {
        "title": "Get through hard moments",
        "body": "Simple ways to calm down, at home and at school."
      },
      {
        "title": "School, friends and focus",
        "body": "Including the everyday challenges of ADHD."
      }
    ],
    "question": "Does my child have to be on the first call?",
    "answer": "No. It's just you. Tell us what you've been noticing, and ask anything you like."
  },
  {
    "slug": "teen-therapy-ottawa",
    "name": "Teens",
    "line": "Nobody gets it.",
    "sounds": [
      "I worry all the time, or I dread going to school.",
      "Nothing I do feels good enough.",
      "I don't care about things I used to love.",
      "Every talk at home turns into a fight.",
      "I'm still working out who I am."
    ],
    "work": [
      {
        "title": "Anxiety and low mood",
        "body": "What sets it off, and how to get through the day."
      },
      {
        "title": "Pressure",
        "body": "Marks, applications, sports, and comparing yourself online."
      },
      {
        "title": "Family, friends and identity",
        "body": "Without being pushed toward an answer."
      }
    ],
    "question": "Will you tell my parents what I say?",
    "answer": "Mostly no. There are limits if someone is in serious danger, and your therapist explains them before you start."
  }
];

export const topicFor = (slug: string) => TOPICS.find((topic) => topic.slug === slug);

/** Topics whose page is live, so a dropdown never links to a page that isn't there. */
export function liveTopics(): Topic[] {
  const live = new Set(getLiveSpecialties().map((page) => page.slug));
  return TOPICS.filter((topic) => live.has(topic.slug));
}
