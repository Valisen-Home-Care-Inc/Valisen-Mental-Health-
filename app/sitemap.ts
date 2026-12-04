import type { MetadataRoute } from "next";
import { clinic } from "@/lib/clinic";
import { clinicFaqs } from "@/lib/clinicFaqs";
import { clinicServices } from "@/lib/clinicServices";
import { getActiveTherapists } from "@/lib/therapists";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/services", "/about", "/therapists", "/insurance", "/faq",
    "/resources", "/resources/five-signs-of-perfectionism", "/privacy-policy", "/terms",
    "/referrals", "/ohip-therapy", "/donate",
    ...clinicServices.map(service => service.path),
    ...clinicFaqs.map(faq => "/faq/" + faq.slug),
    ...getActiveTherapists().map(person => person.profileUrl),
  ];
  return paths.map(path => ({ url: new URL(path, clinic.url).href }));
}
