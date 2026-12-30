"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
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

function Card({ group, open, children }: { group: HelpGroup; open: boolean; children: ReactNode }) {
  return (
    <div className={`cd ${open ? "on" : ""}`}>
      <div className="ph">
        {group.photo ? <Image src={group.photo.src} alt="" fill unoptimized style={{ objectPosition: group.photo.position }} /> : null}
        {children}
      </div>
      <div className="body" id={`help-${group.key}`}><p className="vs-p">{group.line}</p><HelpList group={group} /></div>
    </div>
  );
}

/** One row, like the therapist cards. The first section never closes. The others open beside it. */
export default function HelpPanels({ groups }: { groups: HelpGroup[] }) {
  const [first, ...rest] = groups;
  const [active, setActive] = useState("");
  return (
    <div className={`vs-op ${active ? "two" : ""}`}>
      <Card group={first} open><h3>{first.title}</h3></Card>
      {rest.map((group) => {
        const open = group.key === active;
        return (
          <Card key={group.key} group={group} open={open}>
            <h3>
              <button type="button" aria-expanded={open} aria-controls={`help-${group.key}`} onClick={() => setActive(open ? "" : group.key)}>
                <span>{group.title}</span><span className="tg">{open ? "Close" : "Open"}</span>
              </button>
            </h3>
          </Card>
        );
      })}
    </div>
  );
}
