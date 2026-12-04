import type { ReactNode } from "react";
import Link from "next/link";
import NavBar from "./NavBar";
import Footer from "./Footer";
import { clinic } from "@/lib/clinic";
export function clinicMetadata(path: string, title: string, description: string) {
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path, images: ["/valisen-logo.png"] } };
}
export function StructuredData({ value }: { value: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replace(/</g, "\\u003c") }} />;
}
type Crumb = { label: string; href: string };
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const crumbs = [{label: "Home", href: "/"}, ...items];
  return <nav aria-label="Breadcrumb" className="mb-7 text-sm">
    <ol className="flex flex-wrap gap-2">{crumbs.map((item,i) => <li key={item.href}>{i > 0 && <span aria-hidden="true">/ </span>}{i === crumbs.length - 1 ? <span aria-current="page">{item.label}</span> : <Link href={item.href} className="underline">{item.label}</Link>}</li>)}</ol>
    <StructuredData value={{ "@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:crumbs.map((c,i)=>({"@type":"ListItem",position:i+1,name:c.label,item:new URL(c.href,clinic.url).href})) }} />
  </nav>;
}
export default function ClinicArticle({ title, intro, crumbs, children }: { title: string; intro: string; crumbs: Crumb[]; children: ReactNode }) {
  return <><NavBar/><main id="clinic-content" className="bg-canvas">
    <header className="container-v py-12 md:py-16"><Breadcrumbs items={crumbs}/><h1 className="max-w-4xl font-serif text-4xl md:text-6xl">{title}</h1><p className="mt-5 max-w-3xl text-lg leading-relaxed">{intro}</p></header>
    <div className="bg-white"><div className="clinic-copy container-v max-w-4xl py-12">{children}</div></div>
  </main><Footer/></>;
}
