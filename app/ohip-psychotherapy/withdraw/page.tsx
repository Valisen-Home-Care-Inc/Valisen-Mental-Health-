import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import WithdrawPanel from "@/components/ohip/WithdrawPanel";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/ohip-psychotherapy/withdraw",
  title: "Manage Your OHIP Waitlist Registration | Valisen",
  description: "Withdraw optional contact or leave the OHIP psychotherapy waitlist.",
  absoluteTitle: true,
  noindex: true,
});

export default function WithdrawPage() {
  return (
    <main className="bg-canvas">
      <NavBar />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[640px] px-4 sm:px-6">
          <WithdrawPanel />
        </div>
      </section>
      <Footer />
    </main>
  );
}
