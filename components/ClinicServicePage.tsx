import ClinicArticle, { StructuredData, clinicMetadata } from "./ClinicArticle";
import { clinic, fees } from "@/lib/clinic";
import { formatTherapySession } from "@/lib/therapists";
import { getServiceClinicians, type ClinicService } from "@/lib/clinicServices";
export const serviceMetadata = (s: ClinicService) => clinicMetadata(s.path,s.title + " in Ontario",s.description);
export default function ClinicServicePage({service:s}:{service:ClinicService}) {
  const people = getServiceClinicians(s);
  return <ClinicArticle title={s.title} intro={s.description} crumbs={[{href:"/services",label:"Therapy services"},{href:s.path,label:s.title}]}>
    <StructuredData value={{"@context":"https://schema.org","@type":"Service",name:s.title,description:s.description,url:clinic.url+s.path,areaServed:"Ontario",provider:{"@id":clinic.url+"/#organization"}}}/>
    {s.sections.map(x=><section key={x.heading}><h2>{x.heading}</h2><p>{x.body}</p></section>)}
    <section><h2>Meet the clinicians</h2><ul>{people.map(p=><li key={p.slug}><a href={p.profileUrl}>{p.name}</a> · {p.credentialSummary} · {p.languages.join(", ")}{s.appointmentType === "individual" && " · " + formatTherapySession(p)}</li>)}</ul>
    <p>{s.appointmentType === "couples" ? "Couples therapy is $"+fees.couples+" per appointment. Confirm the appointment type and fee before booking." : s.appointmentType === "family" ? "For a family appointment, discuss who will attend and confirm the fee with intake." : "Discuss fit and preferences during a free private consultation."} <a href="/insurance">Fees and insurance</a></p></section>
    <section><h2>Questions about {s.title.toLowerCase()}</h2>{s.faqs.map(f=><details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</section>
    <p><a className="btn-primary" href="/consultation">Request a free consultation</a></p>
    <section><h2>Further reading</h2><ul>{s.sources.map(x=><li key={x.url}><a href={x.url}>{x.label}</a></li>)}</ul><p>Prepared by Valisen Mental Health. <a href="/about">About the clinic</a>.</p></section>
  </ClinicArticle>;
}
