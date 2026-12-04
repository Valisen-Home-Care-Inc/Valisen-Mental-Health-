import Link from "next/link";
import ClinicArticle, { clinicMetadata } from "@/components/ClinicArticle";
import { clinicServices } from "@/lib/clinicServices";
const title="Virtual therapy services in Ontario";
const intro="Explore the concerns, languages and appointment formats offered by our Ottawa-based team. Each guide explains what to expect and links to clinicians who offer that service.";
export const metadata=clinicMetadata("/services",title,intro);
export default function ServicesPage(){return <ClinicArticle title={title} intro={intro} crumbs={[{label:"Therapy services",href:"/services"}]}><ul className="grid gap-6 md:grid-cols-2">{clinicServices.map(s=><li key={s.slug}><h2><a href={s.path}>{s.title}</a></h2><p>{s.description}</p></li>)}</ul><p><Link href="/therapists">Compare therapists</Link> or <Link href="/consultation">ask intake for help choosing</Link>.</p></ClinicArticle>;}
