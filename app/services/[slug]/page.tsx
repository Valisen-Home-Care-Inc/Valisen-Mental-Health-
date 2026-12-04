import { notFound } from "next/navigation";
import ClinicServicePage,{serviceMetadata} from "@/components/ClinicServicePage";
import { clinicServices,getClinicService } from "@/lib/clinicServices";
export const dynamicParams=false;
export const generateStaticParams=()=>clinicServices.filter(s=>s.path.startsWith("/services/")).map(({slug})=>({slug}));
type Props={params:Promise<{slug:string}>};
async function resolve({params}:Props){const {slug}=await params;const s=getClinicService(slug);if(!s || s.path!=="/services/"+slug)notFound();return s;}
export async function generateMetadata(props:Props){return serviceMetadata(await resolve(props));}
export default async function ServicePage(props:Props){return <ClinicServicePage service={await resolve(props)}/>;}
