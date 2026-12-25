import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FeaturedTherapists, {
  type FeaturedTherapistCopy,
  type TherapistDisplay,
} from "@/components/FeaturedTherapists";
import Footer from "@/components/Footer";
import {
  BODY_TEXT,
  LanguageActions,
  LanguageHero,
  QuestionList,
  SECTION_HEADING,
  TEXT_LINK,
  faqSchema,
} from "@/components/LanguagePageParts";
import HtmlLang from "@/components/HtmlLang";
import NavBar from "@/components/NavBar";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import {
  CONSULTATION_DURATION_MINUTES,
  THERAPY_SESSION_DURATION_MINUTES,
  getTherapistsByLanguage,
  type Therapist,
} from "@/lib/therapists";

const PATH = "/french-speaking-therapists-ontario";
const therapists = getTherapistsByLanguage("French");
const onlyTherapist = therapists.length === 1 ? therapists[0].slug : undefined;

// This page is written in French only. It has no hreflang links because no
// English page on the site is a translation of it.
export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: "Thérapeute francophone à Ottawa et en Ontario | Valisen",
  description:
    "Psychothérapie en français, en ligne, à Ottawa et partout en Ontario : anxiété, dépression, deuil, trauma, épuisement. Consultation gratuite de 20 minutes.",
  absoluteTitle: true,
  locale: "fr_CA",
});

const COPY: FeaturedTherapistCopy = {
  languages: "Langues",
  sees: "Clientèle",
  focus: "Domaines",
  session: "Tarif",
  book: "Consultation gratuite",
  profile: "Voir le profil (en anglais)",
  accepting: "Accepte de nouveaux clients",
};

/** French wording for each French-speaking therapist. Add one per new clinician. */
const DISPLAY: Record<string, Omit<TherapistDisplay, "session">> = {
  "salima-chehardine": {
    credentials: "Travailleuse sociale inscrite (RSW), maîtrise en service social",
    languages: "Français, arabe, anglais",
    sees: "Adultes de 18 ans et plus, en individuel",
    focus: "Anxiété, dépression, deuil, trauma et TSPT, épuisement professionnel",
    note: "Salima compte plus de 10 ans d’expérience en santé mentale. Elle s’appuie entre autres sur la thérapie cognitivo-comportementale (TCC), la thérapie d’acceptation et d’engagement (ACT) et une approche sensible aux traumatismes.",
  },
};

function priceFr(therapist: Therapist) {
  return `${therapist.therapySessionPriceMaximum} $ par séance de ${therapist.therapySessionDurationMinutes} minutes`;
}

const CONCERNS = [
  {
    title: "La dépression",
    body: "Quand tout demande un effort, que le plaisir a disparu ou que vous vous sentez à plat depuis des semaines.",
  },
  {
    title: "Le deuil",
    body: "Après un décès, une séparation ou toute autre perte, qu’elle soit récente ou ancienne.",
  },
  {
    title: "Le trauma et le TSPT",
    body: "Pour avancer à votre rythme, sans avoir à tout raconter dès le départ.",
  },
  {
    title: "Les relations",
    body: "Conflits, communication difficile, limites à poser ou situations qui se répètent.",
  },
  {
    title: "L’épuisement professionnel",
    body: "Quand le repos ne suffit plus et que le travail prend toute la place.",
  },
];

const STEPS = [
  {
    title: "Faites votre demande",
    body: "Remplissez le court formulaire en ligne ou appelez-nous. Le formulaire est en anglais, mais vous pouvez y répondre en français. Indiquez aussi les jours et les heures qui vous conviennent.",
  },
  {
    title: `Parlez à une thérapeute pendant ${CONSULTATION_DURATION_MINUTES} minutes`,
    body: "Cet appel est gratuit et ne vous engage à rien. Expliquez ce que vous cherchez, posez vos questions et voyez si le courant passe.",
  },
  {
    title: "Commencez quand vous êtes prêt ou prête",
    body: `Les séances durent ${THERAPY_SESSION_DURATION_MINUTES} minutes et se déroulent par vidéo. Il vous faut une connexion Internet et un endroit tranquille.`,
  },
];

const FAQS = [
  {
    question: "Faut-il habiter à Ottawa?",
    answer:
      "Non. Valisen est établie à Ottawa, mais toutes les séances se font en ligne. Vous pouvez consulter de Sudbury, de Hawkesbury, de Toronto ou d’ailleurs en Ontario.",
  },
  {
    question: "Faut-il une recommandation d’un médecin?",
    answer:
      "Non, vous pouvez prendre rendez-vous par vous-même. Certains régimes d’assurance en demandent une pour vous rembourser. Vérifiez auprès du vôtre avant la première séance payante.",
  },
  {
    question: "Quelle est la différence entre une travailleuse sociale et une psychothérapeute?",
    answer:
      "En Ontario, les deux professions sont réglementées et peuvent offrir de la psychothérapie. La formation et l’ordre professionnel diffèrent, et certains régimes d’assurance couvrent l’une et pas l’autre. Demandez à votre assureur si votre régime couvre une travailleuse sociale inscrite (« Registered Social Worker » ou RSW).",
  },
  {
    question: "Offrez-vous la thérapie de couple en français?",
    answer:
      "Pour le moment, les séances en français s’adressent aux adultes, en individuel. Communiquez avec nous si vous cherchez une thérapie de couple : nous vous dirons ce qui est possible.",
  },
];

const PAGE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Thérapie en français à Ottawa et partout en Ontario",
  inLanguage: "fr-CA",
};

export default function FrenchTherapyPage() {
  if (therapists.length === 0) notFound();
  const fees = Array.from(new Set(therapists.map(priceFr)));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(PAGE_SCHEMA) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema(FAQS, "fr-CA")) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Therapists", path: "/therapists" },
            { name: "Thérapie en français", path: PATH },
          ])),
        }}
      />
      <HtmlLang lang="fr-CA" />
      <NavBar />
      <main lang="fr-CA">
        <LanguageHero
          therapistSlug={onlyTherapist}
          title={
            <>
              Thérapie en français à Ottawa et{" "}
              <em className="font-normal italic text-teal-dark">partout en Ontario</em>
            </>
          }
          lead={
            <p>
              Dire ce qu’on vit est plus facile dans sa langue. Rencontrez une thérapeute francophone en ligne, de
              chez vous, et commencez par un appel gratuit de {CONSULTATION_DURATION_MINUTES} minutes.
            </p>
          }
          bookLabel="Demander une consultation gratuite"
          callLabel="Appeler le 613-707-0333"
          aside={
            <p lang="en">
              Looking for this in English? <Link href="/therapists" className={TEXT_LINK}>See all our therapists</Link>.
            </p>
          }
        />

        <section className="bg-canvas py-16 md:py-24" aria-labelledby="therapeutes">
          <div className="container-v">
            <h2 id="therapeutes" className={SECTION_HEADING}>Qui offre des séances en français</h2>
            <div className="mt-8">
              <FeaturedTherapists
                therapists={therapists}
                copy={COPY}
                display={(therapist) => ({ ...DISPLAY[therapist.slug], session: priceFr(therapist) })}
              />
            </div>
          </div>
        </section>

        <section className="bg-white py-16 md:py-24" aria-labelledby="anxiete">
          <div className="container-v grid gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <h2 id="anxiete" className={SECTION_HEADING}>Une thérapie pour l’anxiété, en français</h2>
              <div className={`mt-5 space-y-4 ${BODY_TEXT}`}>
                <p>
                  L’anxiété peut prendre la forme d’inquiétudes qui tournent en boucle, de crises de panique, de nuits
                  blanches ou de rendez-vous qu’on repousse sans cesse. On peut avoir l’air de bien s’en sortir et
                  trouver chaque journée épuisante.
                </p>
                <p>
                  En thérapie, vous apprenez à reconnaître ce qui déclenche l’anxiété, à calmer votre corps quand elle
                  monte et à retrouver, petit à petit, ce que vous évitez. Vous n’avez pas besoin d’un diagnostic pour
                  commencer.
                </p>
              </div>
            </div>
            <div>
              <h3 className="text-[17px] font-semibold text-ink">On peut aussi vous aider avec</h3>
              <dl className="mt-3">
                {CONCERNS.map((concern) => (
                  <div key={concern.title} className="border-t border-black/[0.08] py-4">
                    <dt className="font-serif text-[20px] font-medium text-ink">{concern.title}</dt>
                    <dd className="mt-1 text-[15.5px] leading-7 text-ink-secondary">{concern.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="bg-canvas py-16 md:py-24" aria-labelledby="langue">
          <div className="container-v max-w-[860px]">
            <h2 id="langue" className={SECTION_HEADING}>Pourquoi consulter dans sa langue?</h2>
            <div className={`mt-5 space-y-4 ${BODY_TEXT}`}>
              <p>
                Beaucoup de francophones de l’Ontario travaillent, étudient et se font soigner en anglais. On s’y
                habitue. Mais en thérapie, chercher ses mots peut couper l’élan juste au moment où on allait dire
                quelque chose d’important.
              </p>
              <p>
                Que votre français vienne de l’Ontario, du Québec, d’Afrique, d’Haïti, du Liban ou d’ailleurs, vous
                n’avez pas à le changer. Et si un mot vous vient en anglais, dites-le en anglais.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 md:py-24" aria-labelledby="etapes">
          <div className="container-v">
            <h2 id="etapes" className={SECTION_HEADING}>Comment ça se passe</h2>
            <ol className="mt-9 grid gap-8 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="border-t-2 border-teal pt-5">
                  <span className="font-serif text-[24px] text-teal" aria-hidden="true">{index + 1}</span>
                  <h3 className="mt-2 text-[18px] font-semibold leading-7 text-ink">{step.title}</h3>
                  <p className="mt-2 text-[15.5px] leading-7 text-ink-secondary">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-[#E2F0EB] py-16 md:py-24" aria-labelledby="tarifs">
          <div className="container-v grid gap-10 lg:grid-cols-2">
            <div>
              <h2 id="tarifs" className={SECTION_HEADING}>Tarifs et assurances</h2>
              <p className="mt-5 font-serif text-[26px] font-medium leading-snug text-teal-dark">
                {fees.join(" ou ")}
              </p>
              <p className="mt-2 text-[16px] text-ink-secondary">
                Consultation de {CONSULTATION_DURATION_MINUTES} minutes : gratuite
              </p>
            </div>
            <div className={`space-y-4 ${BODY_TEXT}`}>
              <p>
                De nombreux régimes d’assurance collective remboursent une partie ou la totalité des séances. Tout
                dépend de votre régime : les professionnels admissibles, le montant par séance et le maximum annuel.
              </p>
              <p>
                Nous pouvons facturer directement {directBillingProviderNames("fr")} pour les services admissibles. Vous
                payez alors seulement ce que votre régime ne couvre pas. Pour les autres assureurs, nous vous remettons
                un reçu officiel.
              </p>
              <p>
                L’Assurance-santé de l’Ontario (OHIP) ne couvre pas ces séances privées.{" "}
                <Link href="/insurance" className={TEXT_LINK}>En savoir plus sur les assurances (en anglais)</Link>
              </p>
            </div>
          </div>
        </section>

        <section className="bg-canvas py-16 md:py-24" aria-labelledby="questions">
          <div className="container-v">
            <h2 id="questions" className={`mb-8 ${SECTION_HEADING}`}>Questions fréquentes</h2>
            <QuestionList faqs={FAQS} />
            <p className="mt-8 max-w-[760px] text-[15px] leading-7 text-ink-secondary">
              Valisen n’est pas un service d’urgence. Si vous pensez au suicide ou si vous êtes en crise, appelez ou
              textez le 9-8-8, jour et nuit, en français ou en anglais. En cas de danger immédiat, composez le 911.
            </p>
          </div>
        </section>

        <section className="bg-[#0C3B3D] py-16 text-white md:py-20">
          <div className="container-v flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="max-w-[560px] font-serif text-[32px] font-medium leading-tight md:text-[42px]">
              Prenez {CONSULTATION_DURATION_MINUTES} minutes pour en parler
            </h2>
            <LanguageActions dark therapistSlug={onlyTherapist} bookLabel="Demander une consultation gratuite" callLabel="Appeler le 613-707-0333" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
