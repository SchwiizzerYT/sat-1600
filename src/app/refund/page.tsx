import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";

export default function RefundPolicyPage() {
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
            <RotateCcw className="w-4 h-4" />
            Legal & Billing
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Refund Policy</h1>
          <p className="text-xs text-stone-500">
            Last updated: December 23, 2026
          </p>

          <div className="space-y-4 text-sm text-stone-700 leading-relaxed">
            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                1. 7-Day Satisfaction Guarantee
              </h2>
              <p>
                If you purchase a Premium plan on SAT 1600 via Click and are not
                satisfied within 7 calendar days of your initial purchase, you
                may request a full refund provided you have not completed more
                than 20% of the premium question bank.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                2. Duplicate or Failed Transactions
              </h2>
              <p>
                If you were charged more than once due to a network or payment
                gateway issue, we will refund the duplicate charge in full after
                verifying the Click transaction ID.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                3. How to Request a Refund
              </h2>
              <p>
                Email{" "}
                <a
                  href="mailto:javalaradash@gmail.com"
                  className="font-semibold text-amber-700 hover:underline"
                >
                  javalaradash@gmail.com
                </a>{" "}
                with your account email and Click transaction ID. Approved
                refunds are processed within 5–7 business days.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
