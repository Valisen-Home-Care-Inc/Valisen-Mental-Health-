import Image from "next/image";
import { BIG_LOGOS, SMALL_LOGOS, type StripLogo } from "@/components/site/insurerLogos";

function Row({ logos, className }: { logos: StripLogo[]; className: string }) {
  const list = (copy: boolean) => (
    <ul aria-hidden={copy || undefined}>
      {logos.map((logo) => (
        <li key={logo.src}>
          <Image src={logo.src} alt={copy ? "" : logo.name} width={logo.width} height={logo.height} sizes="330px" style={{ height: logo.shownHeight }} />
        </li>
      ))}
    </ul>
  );
  return <div className={`vs-strip ${className}`}>{list(false)}{list(true)}</div>;
}

/** Two rows of moving logos. They stop when pointed at, and for anyone who turned motion off. */
export default function InsurerStrips() {
  return (
    <div className="vs-strips" role="region" aria-label="Insurers we bill">
      <Row logos={BIG_LOGOS} className="a" />
      <Row logos={SMALL_LOGOS} className="b" />
    </div>
  );
}
