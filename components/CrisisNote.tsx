export default function CrisisNote({className="",dark=false}:{className?:string;dark?:boolean}) {
  return <p className={`text-sm leading-relaxed ${dark?"text-white/85":"text-ink-secondary"} ${className}`}>
    Valisen does not provide emergency care. For immediate danger, <a href="tel:911" className="underline">call 911</a>. For suicide crisis support in Canada, <a href="tel:988?oai_link_source=model_response_hotline" className="underline">call 988</a> or <a href="sms:988?oai_link_source=model_response_hotline" className="underline">text 988</a>.
  </p>;
}
