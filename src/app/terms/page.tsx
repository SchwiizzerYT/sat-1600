import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827] p-6 sm:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-[#111827]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to SAT 1600
        </Link>

        <div className="rounded-3xl bg-white border border-stone-200 p-8 sm:p-10 shadow-xs space-y-6">
          <div className="flex items-center gap-2 text-amber-600 text-xs font-bold uppercase tracking-wider">
            <FileText className="w-4 h-4" />
            Legal & Terms
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs text-stone-500">
            Last updated: December 20, 2026
          </p>

          <div className="space-y-4 text-sm text-stone-700 leading-relaxed">
            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                1. Acceptance of Terms
              </h2>
              <p>
                By accessing or using SAT 1600 (sat-1600-site.vercel.app), you
                agree to be bound by these Terms of Service and our Privacy
                Policy.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                2. Educational Use
              </h2>
              <p>
                SAT 1600 provides interactive lessons, practice questions, and
                study tracking tools for personal, non-commercial educational
                preparation. SAT® is a trademark registered by the College Board,
                which is not affiliated with and does not endorse this platform.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                3. User Accounts
              </h2>
              <p>
                You are responsible for maintaining the confidentiality of your
                account credentials. We reserve the right to suspend accounts
                that abuse or attempt to disrupt the service.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                4. Contact
              </h2>
              <p>
                For questions regarding these Terms, contact{" "}
                <a
                  href="mailto:javalaradash@gmail.com"
                  className="font-semibold text-amber-700 hover:underline"
                >
                  javalaradash@gmail.com
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
