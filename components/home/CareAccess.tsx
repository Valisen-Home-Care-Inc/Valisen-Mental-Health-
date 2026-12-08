import { CalendarClock, Clock3, CreditCard, Globe2, Languages, MonitorSmartphone, Send } from "lucide-react";
import { CARE_ACCESS_ITEMS, CLINICAL_HOURS_NOTE } from "@/lib/careAccess";
import { getVerifiedLanguages } from "@/lib/therapists";

const ICONS: Record<string, typeof Clock3> = {
  "online-intake": Clock3,
  "no-private-waitlist": CalendarClock,
  "evenings-weekends": CalendarClock,
  multilingual: Languages,
  "virtual-ontario": MonitorSmartphone,
  "direct-billing": CreditCard,
  "physician-referrals": Send,
};

/** Access advantages as an editorial list rather than a card grid. */
export default function CareAccess({ tone = "light" }: { tone?: "light" | "white" }) {
  const languages = getVerifiedLanguages();
  const languageLine = `Sessions are available in ${languages.slice(0, -1).join(", ")}${languages.length > 1 ? " and " : ""}${languages[languages.length - 1]}.`;
  return (
    <section
      className={`${tone === "white" ? "bg-white" : "bg-canvas"} py-16 md:py-24`}
      aria-labelledby="care-access-heading"
    >
      <div className="container-v grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div data-reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-teal">Access to care</p>
          <h2 id="care-access-heading" className="mt-3 font-serif text-[34px] font-medium leading-[1.1] text-ink md:text-[46px]">
            Care that fits around your life.
          </h2>
          <p className="mt-4 max-w-[440px] text-[15.5px] leading-7 text-ink-secondary">
            Fewer barriers between deciding to get support and your first session.
          </p>
          <p className="mt-6 flex max-w-[440px] gap-2.5 border-l-2 border-gold pl-4 text-[13px] leading-6 text-ink-secondary">
            <Globe2 size={16} className="mt-1 shrink-0 text-gold-dark" aria-hidden="true" />
            {CLINICAL_HOURS_NOTE}
          </p>
        </div>
        <dl data-reveal data-reveal-delay="1" className="grid gap-x-10 sm:grid-cols-2">
          {CARE_ACCESS_ITEMS.map((item) => {
            const Icon = ICONS[item.id] ?? Clock3;
            return (
              <div key={item.id} className="flex gap-4 border-t border-black/[0.08] py-5">
                <Icon size={19} className="mt-0.5 shrink-0 text-teal" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <dt className="text-[15.5px] font-semibold text-ink">{item.title}</dt>
                  <dd className="mt-1 text-[14px] leading-6 text-ink-secondary">
                    {item.id === "multilingual" ? languageLine : item.detail}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
