"use client";

import { useState } from "react";
import { Arrow, BookPill } from "@/components/site/ui";

/** Public Service Health Care Plan. Recheck these figures every six months. Last checked December 2026. */
const COPY = {
  en: {
    title: "Federal employee?",
    percent: "80%",
    lead: "of eligible costs paid back, up to $4,000 a year.",
    text: "The Public Service Health Care Plan covers psychotherapists and social workers. You don't need a prescription, and we can send eligible claims to Canada Life for you.",
    book: "Book a free consultation",
    more: "How claims work",
    claims: "Canada Life sometimes pays you instead of us. If that happens, you pay us the full fee and keep the money they send. Claims are due by December 31 of the year after your session.",
  },
  fr: {
    title: "Vous travaillez au fédéral?",
    percent: "80\u00a0%",
    lead: "des frais admissibles remboursés, jusqu'à 4\u00a0000\u00a0$ par année.",
    text: "Le Régime de soins de santé de la fonction publique couvre les psychothérapeutes et les travailleurs sociaux. Vous n'avez pas besoin d'une ordonnance, et nous pouvons envoyer vos demandes admissibles à la Canada Vie pour vous.",
    book: "Réservez un appel gratuit",
    more: "Comment présenter une demande",
    claims: "Il arrive que la Canada Vie vous rembourse directement. Dans ce cas, vous nous payez le tarif complet et vous gardez le remboursement. Vous avez jusqu'au 31 décembre de l'année suivant votre séance pour présenter votre demande.",
  },
} as const;

function Flag() {
  return (
    <svg className="vs-flag" viewBox="0 0 9600 4800" role="img" aria-label="Canadian flag">
      <path fill="#fff" d="M0 0h9600v4800H0z" />
      <path fill="#D80621" d="M0 0h2400v4800H0zM7200 0h2400v4800H7200zM4890 4430l-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z" />
    </svg>
  );
}

/** Laptop: both languages side by side. Phone: one at a time, with a switch. */
export default function FederalPlan({ bookingHref }: { bookingHref: string }) {
  const [lang, setLang] = useState<"en" | "fr">("en");
  const phone = COPY[lang];
  return (
    <section id="pshcp" className="vs-acc">
      <div className="vs-sec vs-stack">
        <div className="vs-fd vs-stack">
          <div className="vs-fed">
            <h2 className="vs-stack s"><span className="vs-fh">Federal<br />employee?</span><span className="vs-fh" lang="fr">Vous travaillez<br />au fédéral?</span></h2>
            <Flag />
          </div>
          <div className="vs-duo">
            <p className="vs-p" style={{ fontWeight: 500 }}>The Public Service Health Care Plan covers psychotherapists and social workers. We can send eligible claims to Canada Life for you. Sessions are available in English and French.</p>
            <p className="vs-p" lang="fr" style={{ fontWeight: 500 }}>Le Régime de soins de santé de la fonction publique couvre les psychothérapeutes et les travailleurs sociaux. Nous pouvons envoyer vos demandes admissibles à la Canada Vie pour vous. Des séances sont offertes en français et en anglais.</p>
          </div>
          <div className="vs-tri">
            <div><span className="vs-num">80%</span><p className="vs-h3 s" style={{ margin: "14px 0 10px" }}>of eligible costs paid back</p><p className="vs-h3 s" lang="fr">des frais admissibles remboursés</p></div>
            <div><span className="vs-num">$4,000</span><p className="vs-h3 s" style={{ margin: "14px 0 10px" }}>the most you can get back in a year</p><p className="vs-h3 s" lang="fr">le remboursement maximal par année</p></div>
            <div><span className="vs-num">0</span><p className="vs-h3 s" style={{ margin: "14px 0 10px" }}>prescriptions needed</p><p className="vs-h3 s" lang="fr">ordonnance requise</p></div>
          </div>
          <div className="vs-duo"><p className="vs-p s">{COPY.en.claims}</p><p className="vs-p s" lang="fr">{COPY.fr.claims}</p></div>
          <div className="vs-act">
            <BookPill href={bookingHref} look="ink" />
            <BookPill href={bookingHref} look="ink" lang="fr">Réservez une consultation gratuite</BookPill>
          </div>
        </div>
        <div className="vs-fp" lang={lang}>
          <div className="vs-lsw" role="group" aria-label="Language / Langue">
            <button type="button" lang="en" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
            <button type="button" lang="fr" aria-pressed={lang === "fr"} onClick={() => setLang("fr")}>Français</button>
          </div>
          <h2>{phone.title}</h2>
          <Flag />
          <div><span className="n">{phone.percent}</span><p className="ld">{phone.lead}</p></div>
          <p className="vs-p s">{phone.text}</p>
          <BookPill href={bookingHref} look="ink">{phone.book}</BookPill>
          <details style={{ borderTop: "2px solid currentColor" }}>
            <summary style={{ listStyle: "none", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, minHeight: 60, fontSize: 21, fontWeight: 700, cursor: "pointer" }}>{phone.more}<Arrow down /></summary>
            <p className="vs-p s" style={{ paddingTop: 8 }}>{phone.claims}</p>
          </details>
        </div>
        <p className="vs-note">Details checked December 2026 with <a className="vs-link" href="https://pshcp.ca/benefits/extended-health-provision/medical-practitioners-benefit/">the plan</a>. We aren&apos;t affiliated with the Government of Canada, the plan or Canada Life.</p>
      </div>
    </section>
  );
}
