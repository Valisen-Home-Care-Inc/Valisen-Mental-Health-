import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LanguageActions, LanguageHero, Say, faqSchema } from "@/components/LanguagePageParts";
import HtmlLang from "@/components/HtmlLang";
import SiteShell from "@/components/site/SiteShell";
import StickyBook from "@/components/site/StickyBook";
import TherapistStrip from "@/components/site/TherapistStrip";
import { stripPeople } from "@/components/site/team";
import { Closing, Dropdowns } from "@/components/site/ui";
import { MATCHING_FORM_URL, getConsultationRequestUrl } from "@/lib/intake";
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
  title: "Thérapeute à Ottawa en français : anxiété, deuil | Valisen",
  description:
    "Psychothérapie en français, en ligne, à Ottawa et partout en Ontario : anxiété, dépression, deuil, trauma, épuisement. Consultation gratuite de 20 minutes.",
  absoluteTitle: true,
  locale: "fr_CA",
});

/** French wording for each French-speaking therapist. Add one per new clinician. */
const DISPLAY: Record<string, { title: string; languages: string; works: string }> = {
  "salima-chehardine": {
    title: "Travailleuse sociale inscrite (RSW)",
    languages: "Français, arabe et anglais",
    works: "Adultes, en individuel. Plus de 10 ans d’expérience. Anxiété, deuil, trauma, épuisement.",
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

/** From each person's own profile in lib/therapists.ts. Add one per new clinician. */
const NOTES: Record<string, string> = {
  "salima-chehardine": "Salima compte plus de 10 ans d’expérience en santé mentale. Elle s’appuie entre autres sur la thérapie cognitivo-comportementale (TCC), la thérapie d’acceptation et d’engagement (ACT) et une approche sensible aux traumatismes.",
};

export default function FrenchTherapyPage() {
  if (therapists.length === 0) notFound();
  const fees = Array.from(new Set(therapists.map(priceFr)));

  return (
    <SiteShell lang="fr-CA" sticky={<StickyBook lang="fr-CA" label="Consultation gratuite" href={onlyTherapist ? getConsultationRequestUrl(onlyTherapist, "website") : MATCHING_FORM_URL} />}>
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
      <LanguageHero
        therapistSlug={onlyTherapist}
        title="Thérapie en français à Ottawa et partout en Ontario"
        lead={<p>Dire ce qu’on vit est plus facile dans sa langue. Rencontrez une thérapeute francophone en ligne, de chez vous, et commencez par un appel gratuit de {CONSULTATION_DURATION_MINUTES} minutes.</p>}
        bookLabel="Demander une consultation gratuite"
        callLabel="Appeler le 613-707-0333"
        aside={<p lang="en">Looking for this in English? <Link href="/therapists" className="vs-link">See all our therapists</Link>.</p>}
      />

      <section className="vs-navy" aria-labelledby="therapeutes">
        <div className="vs-sec" style={{ paddingBottom: 32 }}><h2 id="therapeutes" className="vs-h2">Qui offre des séances en français</h2></div>
        <TherapistStrip people={stripPeople(therapists, (therapist) => ({ fee: `${therapist.therapySessionPriceMaximum}\u00a0$`, ...DISPLAY[therapist.slug] }))} book="Consultation gratuite avec" view="Voir le profil (en anglais)" label="Nos thérapeutes" />
        <div className="vs-sec vs-stack s" style={{ paddingTop: 28, paddingBottom: 48 }}>
          {therapists.map((therapist) => NOTES[therapist.slug] ? <p key={therapist.slug} className="vs-p s">{NOTES[therapist.slug]}</p> : null)}
          <p className="vs-p s"><Link href="/therapists" lang="en" className="vs-link">Comparer tous nos thérapeutes (en anglais)</Link></p>
        </div>
      </section>

      <Say id="anxiete" heading="Une thérapie pour l’anxiété, en français à Ottawa">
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
      </Say>

      <section className="vs-light">
        <div className="vs-sec vs-stack">
          <h2 className="vs-h2">On peut aussi vous aider avec</h2>
          <div className="vs-rows">{CONCERNS.map((concern) => <div key={concern.title} className="vs-row"><h3>{concern.title}</h3><p>{concern.body}</p></div>)}</div>
        </div>
      </section>

      <Say heading="Pourquoi consulter dans sa langue?">
<p>
                Beaucoup de francophones de l’Ontario travaillent, étudient et se font soigner en anglais. On s’y
                habitue. Mais en thérapie, chercher ses mots peut couper l’élan juste au moment où on allait dire
                quelque chose d’important.
              </p>
<p>
                Que votre français vienne de l’Ontario, du Québec, d’Afrique, d’Haïti, du Liban ou d’ailleurs, vous
                n’avez pas à le changer. Et si un mot vous vient en anglais, dites-le en anglais.
              </p>
      </Say>

      <section className="vs-navy" aria-labelledby="etapes">
        <div className="vs-sec vs-stack">
          <h2 id="etapes" className="vs-h2">Comment ça se passe</h2>
          <ol className="vs-stp">{STEPS.map((step) => <li key={step.title}><h3 className="vs-h3">{step.title}</h3><p className="vs-p">{step.body}</p></li>)}</ol>
        </div>
      </section>

      <Say heading="Tarifs et assurances">
        <p className="vs-h3">{fees.join(" ou ")}</p>
        <p>Consultation de {CONSULTATION_DURATION_MINUTES} minutes : gratuite</p>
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
                <Link href="/insurance" lang="en" className="vs-link">En savoir plus sur les assurances (en anglais)</Link> ·{" "}
                <Link href="/faq/therapy-cost-ottawa" lang="en" className="vs-link">Tarifs de la thérapie à Ottawa (en anglais)</Link>
              </p>
      </Say>

      <section className="vs-light" aria-labelledby="questions">
        <div className="vs-sec vs-stack">
          <h2 id="questions" className="vs-h2">Questions fréquentes</h2>
          <Dropdowns items={FAQS} open="Lire" close="Fermer" />
          <p className="vs-p s">
            Valisen n’est pas un service d’urgence. Si vous pensez au suicide ou si vous êtes en crise, appelez ou
            textez le 9-8-8, jour et nuit, en français ou en anglais. En cas de danger immédiat, composez le 911.
          </p>
        </div>
      </section>

      <Closing title={`Prenez ${CONSULTATION_DURATION_MINUTES} minutes pour en parler`} actions={<LanguageActions therapistSlug={onlyTherapist} bookLabel="Demander une consultation gratuite" callLabel="Appeler le 613-707-0333" />} />
    </SiteShell>
  );
}
