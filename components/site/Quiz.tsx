"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import TrackedLink from "@/components/TrackedLink";
import type { FunnelPage } from "@/lib/analytics";
import { CLINIC_CONTACT } from "@/lib/siteConfig";
import { QUIZ, quizMatch, quizPath } from "@/components/site/quizLogic";
import { usePrivateChoices } from "@/components/site/usePrivateChoices";
import { Arrow } from "@/components/site/ui";

/** Who should I talk to? Answers stay in this component: not saved, sent or tracked. */
export default function Quiz({ page = "sitewide" }: { page?: FunnelPage }) {
  const [answers, setAnswers] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const ref = usePrivateChoices<HTMLDivElement>((value) => {
    moved.current = true;
    if (value === "back") setAnswers((list) => list.slice(0, -1));
    else if (value === "again") setAnswers([]);
    else setAnswers((list) => (list.length < quizPath(list).length ? [...list, Number(value)] : list));
  });
  const path = quizPath(answers);
  const done = answers.length >= path.length;
  const match = done ? quizMatch(answers) : null;
  const question = done ? null : QUIZ[path[answers.length]];

  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
    if (moved.current && ref.current && ref.current.getBoundingClientRect().top < 0) ref.current.scrollIntoView({ block: "start" });
  }, [answers, ref]);

  return (
    <section id="quiz" className="vs-quiz" aria-label="One-minute quiz" data-private="true">
      <div className="qi" ref={ref}>
        {question ? (
          <>
            <div className="vs-stack s">
              <h2 className="vs-qh">Not sure? Take the <span style={{ whiteSpace: "nowrap" }}>one-minute</span> quiz.</h2>
              <p className="vs-p">A few taps, and we&apos;ll suggest who to talk to. No email needed.</p>
            </div>
            <div className="vs-stack s">
              <div className="vs-bar">
                <span>{answers.length + 1} of {path.length}</span>
                <span className="tr" aria-hidden="true"><span style={{ width: `${(100 * (answers.length + 1)) / path.length}%` }} /></span>
                {answers.length > 0 ? <button type="button" className="vs-ql" data-choice="back">Back</button> : null}
              </div>
              <h3 className="vs-qt" ref={heading} tabIndex={-1}>{question.ask}</h3>
              <div className="vs-qo">
                {question.options.map((option, index) => (
                  <button key={option.label} type="button" className="vs-qb" data-choice={index}>{option.label}</button>
                ))}
              </div>
            </div>
          </>
        ) : match ? (
          <div className="vs-qr">
            <div className="vs-qp"><Image src={match.photo} alt={match.name} width={840} height={1000} sizes="(max-width: 900px) 100vw, 420px" style={{ objectPosition: match.position }} /></div>
            <div className="vs-stack s">
              <div>
                <p className="vs-p" style={{ marginBottom: 14, fontWeight: 600 }}>We&apos;d start with</p>
                <h2 className="vs-qh" ref={heading} tabIndex={-1} style={{ outline: "none" }}>{match.name}</h2>
              </div>
              <p className="vs-lead">{match.why}</p>
              {match.note ? <p className="vs-p s">{match.note}</p> : null}
              <div className="vs-act">
                <TrackedLink href={match.bookHref} event="consultation_request_clicked" page={page} placement="finder_result" finderUsed className="vs-pill acc go">
                  <span>Book with {match.first}</span><Arrow />
                </TrackedLink>
                <Link href={match.profileHref} className="vs-pill line go">View {match.first}&apos;s profile</Link>
              </div>
              <p>The first 20 minutes are free, by phone. You don&apos;t need a referral. <button type="button" className="vs-ql" style={{ padding: "0 0 0 8px" }} data-choice="again">Start again</button></p>
            </div>
          </div>
        ) : (
          <div className="vs-stack m">
            <h2 className="vs-qh" ref={heading} tabIndex={-1}>Let&apos;s talk it through.</h2>
            <p className="vs-lead">Call us and we&apos;ll help you find the right person.</p>
            <div className="vs-act"><a className="vs-pill acc go" href={CLINIC_CONTACT.phoneHref}>Call {CLINIC_CONTACT.phoneDisplay}</a></div>
          </div>
        )}
        <p className="end">This quiz helps you find someone to talk to. It isn&apos;t a diagnosis. In a crisis, call or text <strong style={{ color: "#fff" }}>9-8-8</strong>, any time.</p>
      </div>
    </section>
  );
}
