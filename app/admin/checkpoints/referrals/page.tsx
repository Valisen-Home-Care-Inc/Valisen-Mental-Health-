import { requireCheckpointAdminPage } from "@/lib/server/checkpointAdminAuth";
export const dynamic = "force-dynamic";
export default async function ReferralsDeliveryPage() {
  await requireCheckpointAdminPage("/admin/checkpoints/referrals");
  return <section className="mx-auto max-w-3xl p-6">
    <h1 className="text-3xl font-semibold">Provider referral coordination</h1>
    <p className="mt-4">Authorized referral coordinators review the restricted clinic database queue using their individual staff account.</p>
    <p className="mt-4">This dashboard does not display referral records. Contact the clinic privacy lead for access or assistance.</p>
  </section>;
}
