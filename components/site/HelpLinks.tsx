import Link from "next/link";
import HelpPanels from "@/components/site/HelpPanels";
import { helpGroups, type HelpLink } from "@/components/site/helpGroups";
import { Arrow } from "@/components/site/ui";

const Pill = ({ link }: { link: HelpLink }) => <Link href={link.href} className="vs-go2">{link.label}<Arrow /></Link>;

function Head() {
  return (
    <div className="vs-stack s">
      <h2 className="vs-h2" id="help">What do you need help with?</h2>
      <p className="vs-p">Pick one. You&apos;ll see what it&apos;s like to work on it, who can help and what it costs.</p>
    </div>
  );
}

/** Every page as its own round button, sorted into four short groups. */
export function HelpPills() {
  return (
    <section className="vs-acc" aria-labelledby="help">
      <div className="vs-sec vs-stack">
        <Head />
        <div className="vs-hp">
          {helpGroups().map((group) => (
            <div key={group.key}>
              <h3 className="vs-h3 s">{group.title}</h3>
              <ul>{group.links.map((link) => <li key={link.href}><Pill link={link} /></li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Four tall panels that open like the therapist cards. */
export function HelpOpen() {
  return (
    <section className="vs-acc" aria-labelledby="help">
      <div className="vs-sec vs-stack"><Head /><HelpPanels groups={helpGroups()} /></div>
    </section>
  );
}

/** Big round buttons that drift past, like the insurer logos. */
export function HelpMoving() {
  const links = helpGroups().flatMap((group) => group.links);
  const rows = [0, 1, 2].map((row) => links.filter((_, index) => index % 3 === row));
  return (
    <section className="vs-acc" aria-labelledby="help">
      <div className="vs-sec" style={{ paddingBottom: 32 }}><Head /></div>
      <div className="vs-strips vs-drift">
        {rows.map((row, index) => (
          <div key={index} className={`vs-strip d${index}`}>
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-hidden={copy || undefined}>
                {row.map((link) => <li key={link.href}><Link href={link.href} tabIndex={copy ? -1 : undefined}>{link.label}<Arrow /></Link></li>)}
              </ul>
            ))}
          </div>
        ))}
      </div>
      <div style={{ height: 64 }} />
    </section>
  );
}

export default HelpPills;
