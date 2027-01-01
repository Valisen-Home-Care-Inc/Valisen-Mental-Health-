"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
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
        {group.photo ? <Image src={group.photo.src} alt="" fill sizes="(max-width: 900px) 100vw, 56vw" style={{ objectPosition: group.photo.position }} /> : null}
        {children}
      </div>
      <div className="body" id={`help-${group.key}`}><p className="vs-p">{group.line}</p><HelpList group={group} />{group.key === "feel" ? <p className="lots">Lots going on at once? <a href="#quiz">Take the one-minute quiz</a></p> : null}</div>
    </div>
  );
}

/** One row that works like the therapist cards: the first section starts open, and opening another folds it. */
export default function HelpPanels({ groups }: { groups: HelpGroup[] }) {
  const [active, setActive] = useState(groups[0].key);
  const held = useRef<{ button: HTMLElement; top: number } | null>(null);

  // On a phone the section above folds shut, so keep the one that was tapped where it was.
  useLayoutEffect(() => {
    if (!held.current) return;
    window.scrollBy({ top: held.current.button.getBoundingClientRect().top - held.current.top, behavior: "instant" });
    held.current = null;
  }, [active]);

  return (
    <div className="vs-op">
      {groups.map((group) => {
        const open = group.key === active;
        return (
          <Card key={group.key} group={group} open={open}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`help-${group.key}`}
                onClick={(event) => {
                  held.current = { button: event.currentTarget, top: event.currentTarget.getBoundingClientRect().top };
                  setActive(group.key);
                }}
              >
                <span>{group.title}</span>{open ? null : <span className="tg">Open</span>}
              </button>
            </h3>
          </Card>
        );
      })}
    </div>
  );
}
