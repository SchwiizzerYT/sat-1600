import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function PrivacyPolicyPage() {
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
            <ShieldCheck className="w-4 h-4" />
            Legal & Privacy
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-stone-500">
            Last updated: December 20, 2026
          </p>

          <div className="space-y-4 text-sm text-stone-700 leading-relaxed">
            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                1. Information We Collect
              </h2>
              <p>
                When you sign in to SAT 1600 using Google OAuth, Gmail OTP, or
                email and password, we collect your name, email address, and
                selected SAT target score level to personalize your learning
                experience and track your study progress (XP and daily streaks).
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                2. How We Use Your Information
              </h2>
              <p>
                We use your information strictly to authenticate your account,
                save your lesson and practice progress, and send one-time
                verification codes when requested. We do not sell, rent, or
                share your personal data with third-party advertisers.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                3. Cookies & Sessions
              </h2>
              <p>
                We use a secure, HTTP-only session cookie (<code>sat_session</code>)
                to keep you signed in across pages. You can sign out at any time
                to clear your session cookie.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-base text-[#111827]">
                4. Contact Us
              </h2>
              <p>
                If you have any questions about this Privacy Policy or wish to
                delete your account data, please contact us at{" "}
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
