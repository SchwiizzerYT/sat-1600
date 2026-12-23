"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Check, CreditCard, FlaskConical } from "lucide-react";

interface PlanView {
  id: string;
  slug: string;
  name: string;
  priceUzs: number;
  durationDays: number;
  features: string[];
}

export function PricingClient({
  plans,
  isSignedIn,
  testMode,
}: {
  plans: PlanView[];
  isSignedIn: boolean;
  testMode: boolean;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const testPaymentId = searchParams.get("test_payment");
  const paymentStatus = searchParams.get("payment");

  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout(planId: string) {
    setError(null);
    if (!isSignedIn) {
      router.push("/?auth=required");
      return;
    }
    setLoadingId(planId);
    try {
      const res = await fetch("/api/payments/click/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = (await res.json()) as {
        checkoutUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.checkoutUrl) {
        setError(data.error || "Unable to start checkout.");
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setError("Network error starting checkout.");
    } finally {
      setLoadingId(null);
    }
  }

  async function handleTestAction(cancel: boolean) {
    if (!testPaymentId) return;
    await fetch("/api/payments/test-complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: testPaymentId, cancel }),
    });
    router.replace("/pricing");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {testMode && testPaymentId && (
        <div className="rounded-2xl bg-amber-50 border-2 border-amber-400 p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-amber-900 text-sm">
            <FlaskConical className="w-5 h-5" />
            TEST MODE CHECKOUT (Disabled in Production)
          </div>
          <p className="text-xs text-amber-800">
            Simulate Click Complete callback for payment{" "}
            <code>{testPaymentId}</code>:
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => void handleTestAction(false)}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              Simulate Paid (Complete)
            </button>
            <button
              onClick={() => void handleTestAction(true)}
              className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
            >
              Simulate Cancel
            </button>
          </div>
        </div>
      )}

      {paymentStatus === "pending" && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs font-semibold text-amber-900">
          Your Click payment is being verified. Premium activates automatically
          once Click confirms the transaction.
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-semibold text-rose-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isFree = plan.priceUzs === 0;
          return (
            <div
              key={plan.id}
              className="rounded-3xl bg-white border border-stone-200 p-6 shadow-xs flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-[#111827]">
                  {plan.name}
                </h2>
                <div className="text-3xl font-extrabold text-[#111827]">
                  {isFree
                    ? "Free"
                    : `${plan.priceUzs.toLocaleString("en-US")} UZS`}
                  {!isFree && (
                    <span className="text-xs font-semibold text-stone-500 ml-1">
                      / {plan.durationDays} days
                    </span>
                  )}
                </div>

                <ul className="space-y-2.5 pt-2">
                  {plan.features.map((f, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-stone-600"
                    >
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {isFree ? (
                <button
                  onClick={() => router.push("/")}
                  className="w-full py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-[#111827] font-bold text-sm border border-stone-200 border-b-4 border-b-stone-300"
                >
                  Start Practicing Free
                </button>
              ) : (
                <button
                  onClick={() => void handleCheckout(plan.id)}
                  disabled={loadingId === plan.id}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#111827] font-bold text-sm border-b-4 border-amber-700 active:border-b-0 active:translate-y-1 transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <CreditCard className="w-4 h-4" />
                  {loadingId === plan.id
                    ? "Redirecting..."
                    : testMode
                    ? "Pay with Click (Test Mode)"
                    : "Pay with Click"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
