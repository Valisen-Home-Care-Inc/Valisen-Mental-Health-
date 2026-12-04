import Link from "next/link";
import { insurance } from "@/lib/clinic";

export default function InsuranceBand({ label = "Insurance and reimbursement" }: { label?: string }) {
  return (
    <aside aria-label="Insurance and reimbursement" className="border-y border-hairline-light bg-canvas">
      <div className="container-v py-9">
        <h2 className="font-semibold text-teal-dark">{label}</h2>
        <p className="mt-2 text-sm leading-6 text-ink-secondary">Direct billing is available for eligible {insurance.directBilling.join(", ")} services and plans. Other plans may reimburse eligible visits when you submit your receipt.</p>
        <Link href="/insurance" className="mt-2 inline-block text-sm font-semibold text-teal underline">Check fees and insurance eligibility</Link>
      </div>
    </aside>
  );
}
