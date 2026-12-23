import Link from "next/link";
import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { ensureDefaultPlans, getActiveSubscription } from "@/lib/subscription";
import { isClickTestMode } from "@/lib/click";
import { PricingClient } from "@/components/PricingClient";

export const instant = false;

export default async function PricingPage() {
  await ensureDefaultPlans();
  const session = await getServerSession();
  const plans = await prisma.plan.findMany({
    where: { isVisible: true },
    orderBy: { priceUzs: "asc" },
  });

  const activeSub = session
    ? await getActiveSubscription(session.userId)
    : null;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827] p-6 sm:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-[#111827]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to SAT 1600
          </Link>
          <div className="flex items-center gap-4 text-xs font-semibold text-stone-500">
            <Link href="/terms" className="hover:text-[#111827]">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-[#111827]">
              Privacy
            </Link>
            <Link href="/refund" className="hover:text-[#111827]">
              Refund Policy
            </Link>
          </div>
        </div>

        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            SAT 1600 Plans
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Simple, Transparent Pricing
          </h1>
          <p className="text-sm sm:text-base text-stone-600">
            Start with our Free plan today. Upgrade anytime via Click when
            premium plans are enabled.
          </p>
        </div>

        {activeSub && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between text-sm text-emerald-900">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Active Plan: {activeSub.plan.name}
            </div>
            <span className="text-xs font-semibold">
              Expires: {new Date(activeSub.expiresAt).toLocaleDateString()}
            </span>
          </div>
        )}

        <PricingClient
          plans={plans.map((p) => ({
            id: p.id,
            slug: p.slug,
            name: p.name,
            priceUzs: p.priceUzs,
            durationDays: p.durationDays,
            features: JSON.parse(p.featuresJson) as string[],
          }))}
          isSignedIn={Boolean(session)}
          testMode={isClickTestMode()}
        />
      </div>
    </div>
  );
}
