import Link from "next/link";
import { BookPill } from "@/components/site/ui";
import type { Topic } from "@/components/site/topics";

/** "Does this sound like you?" on the left, what we'd do about it on the right. */
export default function TopicPanel({
  topic,
  bookingHref,
  more = false,
  bare = false,
  headings = false,
  hideWork = false,
}: {
  topic: Topic;
  bookingHref: string;
  more?: boolean;
  bare?: boolean;
  headings?: boolean;
  hideWork?: boolean;
}) {
  const Label = headings ? "h2" : "p";
  const ItemTitle = headings ? "h3" : "p";
  return (
    <div className={`vs-panel vs-navy ${bare ? "bare" : ""}`}>
      <div>
        <Label className="ph">Does this sound like you?</Label>
        <ul className="fl">{topic.sounds.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
      <div className="wo">
        {!hideWork ? (
          <>
            <Label className="ph" style={{ marginBottom: 0 }}>What we&apos;d work on</Label>
            {topic.work.map((item) => (
              <div key={item.title}><ItemTitle className="vs-h3 s">{item.title}</ItemTitle><p className="d">{item.body}</p></div>
            ))}
          </>
        ) : null}
        <div className="q"><ItemTitle className="vs-h3 s">{topic.question}</ItemTitle><p className="d">{topic.answer}</p></div>
      </div>
      {topic.safety ? <p className="wide">{topic.safety}</p> : null}
      <div className="go">
        <BookPill href={bookingHref} />
        <p>20 minutes, by phone. You don&apos;t need a referral.{more ? <> <Link href={`/${topic.slug}`} className="vs-link">See who can help with {topic.name.toLowerCase()}</Link></> : null}</p>
      </div>
    </div>
  );
}
