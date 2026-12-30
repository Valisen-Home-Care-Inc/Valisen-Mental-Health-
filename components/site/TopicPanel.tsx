import Link from "next/link";
import { BookPill } from "@/components/site/ui";
import type { Topic } from "@/components/site/topics";

/** "Does this sound like you?" on the left, what we'd do about it on the right. */
export default function TopicPanel({ topic, bookingHref, more = false, bare = false }: { topic: Topic; bookingHref: string; more?: boolean; bare?: boolean }) {
  return (
    <div className={`vs-panel vs-navy ${bare ? "bare" : ""}`}>
      <div>
        <p className="ph">Does this sound like you?</p>
        <ul className="fl">{topic.sounds.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
      <div className="wo">
        <p className="ph" style={{ marginBottom: 0 }}>What we&apos;d work on</p>
        {topic.work.map((item) => (
          <div key={item.title}><p className="vs-h3 s">{item.title}</p><p className="d">{item.body}</p></div>
        ))}
        <div className="q"><p className="vs-h3 s">{topic.question}</p><p className="d">{topic.answer}</p></div>
      </div>
      {topic.safety ? <p className="wide">{topic.safety}</p> : null}
      <div className="go">
        <BookPill href={bookingHref} />
        <p>20 minutes, by phone. You don&apos;t need a referral.{more ? <> <Link href={`/${topic.slug}`} className="vs-link">See who can help with this</Link></> : null}</p>
      </div>
    </div>
  );
}
