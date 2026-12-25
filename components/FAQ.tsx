import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import {
  CONSULTATION_DURATION_MINUTES,
  getActiveTherapists,
  getTherapistsByPopulation,
  getTherapyPriceSummary,
} from "@/lib/therapists";

const therapists = getActiveTherapists();

const FAQS = [
  {
    question: "How much does therapy cost?",
    answer: `${getTherapyPriceSummary(therapists)}. The exact fee depends on the therapist and session type, and we confirm it before your first paid session.`,
  },
  {
    question: `Is the ${CONSULTATION_DURATION_MINUTES}-minute consultation free?`,
    answer: `Yes. The initial ${CONSULTATION_DURATION_MINUTES}-minute phone consultation is free. It is separate from a paid therapy session.`,
  },
  {
    question: "Will my insurance reimburse therapy?",
    answer:
      `Valisen offers direct billing with ${directBillingProviderNames()} for eligible services and official receipts for other insurers. Private psychotherapy is not covered by OHIP. Coverage depends on your plan and your therapist’s professional designation. Confirm that your plan covers a Registered Psychotherapist (RP) or Registered Social Worker (RSW), as applicable.`,
  },
  {
    question: "How do I choose a therapist?",
    answer:
      "Use the short therapist finder to narrow the team, or compare areas of practice, populations, language, approach, availability, and price directly. The free consultation gives you a chance to ask about fit before deciding what comes next.",
  },
  {
    question: "What happens during the consultation?",
    answer:
      "You can briefly describe what you want support with and ask about the therapist’s approach, scheduling, fees, and whether their experience aligns with what you are looking for.",
  },
  ...(getTherapistsByPopulation("children-6-plus").length > 0
    ? [
        {
          question: "Do you see children and teens?",
          answer:
            "Yes, from age 6. Not every therapist works with young people, so check who each therapist sees, or choose Child and Youth Therapy on the request form and we’ll guide you to the right person. Anyone under 18 needs written consent from a parent or guardian.",
        },
      ]
    : []),
  {
    question: "Can I switch therapists?",
    answer:
      "Yes. If the first conversation does not feel like the right fit, you can compare another Valisen therapist or contact the clinic for help choosing.",
  },
  {
    question: "Is therapy virtual or in person?",
    answer:
      "The therapists listed here offer virtual therapy. Service jurisdiction is shown on every card; most services are available across Ontario, and Ryann also serves Saskatchewan.",
  },
];

export default function FAQ() {
  return (
    <section className="bg-white py-16 md:py-28" aria-labelledby="faq-heading">
      <div className="container-v grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
        <div data-reveal className="lg:sticky lg:top-28 lg:self-start">
          <h2
            id="faq-heading"
            className="font-serif text-[38px] font-medium leading-[1.04] tracking-[-0.02em] text-ink md:text-[56px]"
          >
            Good questions to ask first.
          </h2>
          <Link href="/faq" className="mt-5 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-teal-dark no-underline hover:underline">
            See all questions
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div data-reveal data-reveal-delay="1" className="divide-y divide-hairline border-y border-hairline">
          {FAQS.map((faq, index) => (
            <details key={faq.question} className="group py-2" open={index === 0}>
              <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-5 py-3 text-left [&::-webkit-details-marker]:hidden">
                <span className="text-[17px] font-semibold leading-6 text-ink md:text-[19px]">
                  {faq.question}
                </span>
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-teal-xlight text-lg text-teal transition group-open:rotate-45"
                  aria-hidden="true"
                >
                  +
                </span>
              </summary>
              <p className="max-w-[760px] pb-5 pr-6 text-[16px] leading-7 text-ink-secondary">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
