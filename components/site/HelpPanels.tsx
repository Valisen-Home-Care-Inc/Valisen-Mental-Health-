"use client";

import Link from "next/link";
import { useState } from "react";
import type { HelpGroup } from "@/components/site/helpGroups";
import { Arrow } from "@/components/site/ui";

export default function HelpPanels({ groups }: { groups: HelpGroup[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="vs-op">
      {groups.map((group, index) => (
        <div key={group.key} className={index === active ? "on" : ""}>
          <button type="button" aria-expanded={index === active} aria-controls={`help-${group.key}`} onClick={() => setActive(index)}>
            <span>{group.title}</span>
          </button>
          <div className="in" id={`help-${group.key}`}>
            <p className="vs-p">{group.line}</p>
            <ul>{group.links.map((link) => <li key={link.href}><Link href={link.href} className="vs-go2">{link.label}<Arrow /></Link></li>)}</ul>
          </div>
        </div>
      ))}
    </div>
  );
}
