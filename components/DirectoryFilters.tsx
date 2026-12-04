import type { Therapist } from "@/lib/therapists";
import { therapistShifts, type ConsultationTherapist } from "@/lib/consultationSchedules";

function consultationTimes(person: Therapist) {
  const slug = person.slug as ConsultationTherapist;
  const days = Array.from({length:7},(_,day)=>therapistShifts(slug,day));
  const labels:string[]=[];
  if(days.some(shifts=>shifts.some(([,end])=>end>18*60))) labels.push("Evening consultation");
  if(days[0].length || days[6].length) labels.push("Weekend consultation");
  return labels;
}
const facets: {label:string; values:(person:Therapist)=>string[]}[] = [
  {label:"Area of support",values:p=>p.specialties},
  {label:"Language",values:p=>p.languages},
  {label:"Who is attending?",values:p=>p.populationsServed.map(x=>x.startsWith("Individual")?"Individual":x)},
  {label:"Designation",values:p=>[p.credentialSummary]},
  {label:"Availability",values:p=>[p.acceptingNewClients?"Accepting new clients":"Ask intake"]},
  {label:"Consultation times",values:consultationTimes},
  {label:"Individual session fee",values:p=>["$"+p.therapySessionPriceMaximum]},
  {label:"Appointment format",values:p=>p.formats},
  {label:"Province",values:p=>p.jurisdictions},
];
export type Preferences = Record<string,string>;
export function matchesPreferences(person:Therapist,selected:Preferences) {
  return facets.every(f=>!selected[f.label] || f.values(person).includes(selected[f.label]));
}
export default function DirectoryFilters({people,selected,onChange}:{people:Therapist[];selected:Preferences;onChange:(s:Preferences)=>void}){
  return <fieldset className="mt-8"><legend className="font-semibold">Filter clinicians</legend>
    <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{facets.map(f=><label key={f.label} className="text-sm">{f.label}
      <select className="directory-filter mt-1" value={selected[f.label] || ""} onChange={e=>onChange({...selected,[f.label]:e.target.value})}>
        <option value="">Any</option>{Array.from(new Set(people.flatMap(f.values))).sort().map(v=><option key={v}>{v}</option>)}
      </select></label>)}</div><p className="mt-4">Evening and weekend filters use usual consultation hours. Intake confirms therapy session times.</p>
  </fieldset>;
}
