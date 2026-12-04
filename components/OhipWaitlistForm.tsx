"use client";
import { useState, useRef, type FormEvent } from "react";
import TurnstileWidget from "./TurnstileWidget";
import { answers, locations, waitlistConsent } from "@/lib/ohipWaitlist";
export default function OhipWaitlistForm() {
  const [method,setMethod] = useState("email");
  const [token,setToken] = useState<string | null>(null);
  const [attempt,setAttempt] = useState(0);
  const [state,setState] = useState<"idle"|"pending"|"received"|"error">("idle");
  const [message,setMessage] = useState("");
  const submitting = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !token) return;
    submitting.current = true;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setState("pending");
    setMessage("");
    try {
      const response = await fetch("/api/ohip-waitlist",{ method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...fields,consent:fields.consent === "on",token,requestId:crypto.randomUUID()}) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Please try again.");
      setMessage(data.message);
      setState("received");
    } catch(error) {
      setMessage(error instanceof TypeError ? "The connection was interrupted. Please try again." : error instanceof Error ? error.message : "Please retry.");
      setState("error");
      setToken(null);
      setAttempt(n => n+1);
    } finally { submitting.current = false; }
  }
  return <div aria-live="polite">{state === "received" ? <p role="status">{message}</p> : <form method="post" action="/api/ohip-waitlist" onSubmit={submit} className="clinic-form">
    <label>Name <input name="name" autoComplete="name" maxLength={100} required /></label>
    <label>How should we contact you? <select name="method" value={method} onChange={e=>setMethod(e.target.value)}><option value="email">Email</option><option value="phone">Telephone</option></select></label>
    <label>{method === "email" ? "Email address" : "Telephone number"} <input key={method} name="contact" type={method === "email" ? "email":"tel"} autoComplete={method === "email" ? "email" : "tel"} maxLength={method === "email" ? 254:24} required /></label>
    <label>Where do you live? <select name="location" required defaultValue=""><option value="">Choose location</option>{locations.map(x=><option key={x}>{x}</option>)}</select></label>
    {[["healthCard","Do you have an Ontario health card?"],["provider","Do you already have a referring healthcare provider?"]].map(([key,label])=><label key={key}>{label}<select name={key} required defaultValue=""><option value="">Choose an answer</option>{answers.map(x=><option key={x}>{x}</option>)}</select></label>)}
    <label><input type="checkbox" name="consent" required /> {waitlistConsent}</label>
    <TurnstileWidget action="ohip_waitlist" onToken={setToken} resetKey={attempt}/>
    {state === "error" && <p role="alert">{message}</p>}
    <button type="submit" className="btn-primary" disabled={state==="pending" || !token}>{state==="pending"?"Sending request…":"Join the OHIP therapy waitlist"}</button>
  </form>}</div>;
}
