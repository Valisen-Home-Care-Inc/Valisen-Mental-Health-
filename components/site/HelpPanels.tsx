"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { HelpGroup, HelpLink } from "@/components/site/helpGroups";
import { Arrow } from "@/components/site/ui";

const items = (links: HelpLink[]) => links.map((link) => <li key={link.href}><Link href={link.href} className="vs-go2">{link.label}<Arrow /></Link></li>);

/** A section's links, with the rest behind one tap. */
export function HelpList({ group }: { group: HelpGroup }) {
  return (
    <div className="vs-hl">
      <ul>{items(group.links)}</ul>
      {group.more.length > 0 ? (
        <details>
          <summary><span className="o">Show {group.more.length} more</span><span className="c">Show fewer</span></summary>
          <ul>{items(group.more)}</ul>
        </details>
      ) : null}
    </div>
  );
}

function Photo({ group, sizes }: { group: HelpGroup; sizes: string }) {
  return group.photo ? <Image src={group.photo} alt="" fill sizes={sizes} /> : null;
}

export default function HelpPanels({ groups }: { groups: HelpGroup[] }) {
  const [first, ...rest] = groups;
  const [active, setActive] = useState("");
  return (
    <div className="vs-op">
      <div className="top">
        <div className="ph"><Photo group={first} sizes="(max-width: 900px) 100vw, 440px" /><h3>{first.title}</h3></div>
        <div className="body"><p className="vs-p">{first.line}</p><HelpList group={first} /></div>
      </div>
      <div className="row">
        {rest.map((group) => {
          const on = group.key === active;
          return (
            <div key={group.key} className={`cd ${on ? "on" : ""}`}>
              <Photo group={group} sizes="(max-width: 900px) 100vw, 620px" />
              <h3>
                <button type="button" aria-expanded={on} aria-controls={`help-${group.key}`} onClick={() => setActive(on ? "" : group.key)}>
                  <span>{group.title}</span><span className="tg">{on ? "Close" : "Open"}</span>
                </button>
              </h3>
              <div className="body" id={`help-${group.key}`}><p className="vs-p">{group.line}</p><HelpList group={group} /></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
