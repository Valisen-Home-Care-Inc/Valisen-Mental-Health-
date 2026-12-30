"use client";

import { useEffect, useRef, useState } from "react";
import { saveInsurerChoice } from "@/lib/insurerHandoff";
import { COST_INSURERS, COST_QUESTIONS, costPath, costResult } from "@/components/site/costLogic";
import { usePrivateChoices } from "@/components/site/usePrivateChoices";
import { BookPill } from "@/components/site/ui";

/** What will you pay? The insurer is passed to the booking form in this tab only. */
export default function CostCheck({ bookingHref }: { bookingHref: string }) {
  const [answers, setAnswers] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const ref = usePrivateChoices<HTMLDivElement>((value) => {
    moved.current = true;
    if (value === "back") setAnswers((list) => list.slice(0, -1));
    else if (value === "again") setAnswers([]);
    else {
      if (answers.length === 0) {
        try {
          saveInsurerChoice(window.sessionStorage, COST_INSURERS[Number(value)].insurer);
        } catch {
          // The form still asks for the insurer when browser storage is blocked.
        }
      }
      setAnswers((list) => (list.length < costPath(list).length ? [...list, Number(value)] : list));
    }
  });
  const path = costPath(answers);
  const done = answers.length >= path.length;
  const result = done ? costResult(answers) : null;
  const question = done ? null : COST_QUESTIONS[path[answers.length]];

  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
    if (moved.current && ref.current && ref.current.getBoundingClientRect().top < 0) ref.current.scrollIntoView({ block: "start" });
  }, [answers, ref]);

  return (
    <section id="what-you-would-pay" className="vs-quiz cost" aria-label="What will you pay?" data-private="true">
      <div className="qi" ref={ref}>
        {question ? (
          <>
            <div className="vs-stack s">
              <h2 className="vs-qh">What will you pay?</h2>
              <p className="vs-p">A few taps and you&apos;ll see a number. No email needed.</p>
            </div>
            <div className="vs-stack s">
              <div className="vs-bar">
                <span>{answers.length + 1} of {path.length}</span>
                <span className="tr" aria-hidden="true"><span style={{ width: `${(100 * (answers.length + 1)) / path.length}%` }} /></span>
                {answers.length > 0 ? <button type="button" className="vs-ql" data-choice="back">Back</button> : null}
              </div>
              <h3 className="vs-qt" ref={heading} tabIndex={-1}>{question.ask}</h3>
              <div className="vs-qo">
                {question.options.map((label, index) => (
                  <button key={label} type="button" className="vs-qb" data-choice={index}>{label}</button>
                ))}
              </div>
            </div>
          </>
        ) : result ? (
          <div className="vs-stack m">
            <div className="vs-res">
              <div>
                <h2 className="vs-h3" ref={heading} tabIndex={-1} style={{ marginBottom: 26, outline: "none" }}>{result.label}</h2>
                <span className={`vs-amt ${result.amount.length > 4 ? "sm" : ""}`}>{result.amount}</span>
                <p className="vs-lead" style={{ marginTop: 26 }}>{result.per}</p>
              </div>
              <div className="vs-stack s"><p className="vs-lead">{result.bill}</p>{result.note ? <p className="vs-p s">{result.note}</p> : null}</div>
            </div>
            <div className="vs-act">
              <BookPill href={bookingHref} className="go" />
              <button type="button" className="vs-pill line go" data-choice="again">Start again</button>
            </div>
          </div>
        ) : null}
        <p className="end">This is an estimate. Your plan may have a yearly or per-session limit, or cover only some therapists. Only your insurer can confirm what it pays.</p>
      </div>
    </section>
  );
}
