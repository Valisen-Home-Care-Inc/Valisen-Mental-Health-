"use client";
import { useRef, useState } from "react";
import Logo from "./Logo";
import { clinic } from "@/lib/clinic";
const links = [
  ["/therapists","Find a Therapist"],["/services","Therapy Services"],["/ohip-therapy","OHIP Therapy"],
  ["/insurance","Insurance & Fees"],["/referrals","For Healthcare Providers"],["/about","About Valisen"],
] as const;
export default function NavBar({hideBookingCta=false}:{hideBookingCta?:boolean}) {
  const [open,setOpen]=useState(false);
  const toggle=useRef<HTMLButtonElement>(null);
  return <nav aria-label="Main navigation" className="sticky top-0 z-50 border-b border-hairline-light bg-white" onKeyDown={e=>{if(e.key==="Escape" && open){setOpen(false);toggle.current?.focus();}}}>
    <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-5 py-3">
      <Logo/>
      <button type="button" ref={toggle} aria-controls="clinic-navigation" aria-expanded={open} className="min-h-11 px-4 text-teal-dark xl:hidden" onClick={()=>setOpen(!open)}>{open?"Close menu":"Open menu"}</button>
      <ul id="clinic-navigation" className={(open?"flex":"hidden")+" absolute inset-x-0 top-full max-h-[75vh] flex-col gap-1 overflow-auto border-b bg-white px-5 pb-4 xl:static xl:flex xl:max-h-none xl:flex-row xl:items-center xl:gap-3 xl:overflow-visible xl:border-0 xl:p-0"}>
        {links.map(([href,label])=><li key={href}><a href={href} className="inline-flex min-h-11 items-center text-sm font-medium text-ink hover:underline">{label}</a></li>)}
        <li><a className="inline-flex min-h-11 items-center text-sm text-teal-dark underline" href={clinic.jane}>Returning clients</a></li>
        {!hideBookingCta && <li><a className="btn-dark" href="/consultation">Book a Free Consultation</a></li>}
      </ul>
    </div>
  </nav>;
}
