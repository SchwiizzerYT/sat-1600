"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, Gift, Eye, EyeOff } from "lucide-react";

interface PlanRow {
  id: string;
  slug: string;
  name: string;
  priceUzs: number;
  durationDays: number;
  isVisible: boolean;
}

interface PaymentRow {
  id: string;
  amountUzs: number;
  provider: string;
  status: string;
  merchantTransId: string;
  createdAt: string;
  user: { email: string; name: string };
  plan: { name: string };
}

export function AdminBillingPanel() {
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [revenueUzs, setRevenueUzs] = useState(0);

  const [grantEmail, setGrantEmail] = useState("");
  const [grantPlanId, setGrantPlanId] = useState("");
  const [grantMsg, setGrantMsg] = useState<string | null>(null);

  const loadBilling = useCallback(async () => {
    const res = await fetch("/api/admin/billing");
    if (res.ok) {
      const data = (await res.json()) as {
        plans: PlanRow[];
        payments: PaymentRow[];
        revenueUzs: number;
      };
      setPlans(data.plans);
      setPayments(data.payments);
      setRevenueUzs(data.revenueUzs);
      if (data.plans.length > 0 && !grantPlanId) {
        setGrantPlanId(data.plans[data.plans.length - 1].id);
      }
    }
  }, [grantPlanId]);

  useEffect(() => {
    void loadBilling();
  }, [loadBilling]);

  async function togglePlanVisibility(plan: PlanRow) {
    await fetch("/api/admin/billing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId: plan.id, isVisible: !plan.isVisible }),
    });
    void loadBilling();
  }

  async function updatePlanPrice(planId: string, priceUzs: number) {
    await fetch("/api/admin/billing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId, priceUzs }),
    });
    void loadBilling();
  }

  async function handleManualGrant(e: React.FormEvent) {
    e.preventDefault();
    setGrantMsg(null);
    const res = await fetch("/api/admin/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: grantEmail, planId: grantPlanId }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok && data.ok) {
      setGrantMsg("Premium granted and logged in audit feed.");
      setGrantEmail("");
    } else {
      setGrantMsg(data.error || "Failed to grant Premium.");
    }
  }

  return (
    <section className="rounded-3xl bg-white border border-stone-200 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 font-bold">
          <CreditCard className="w-5 h-5 text-amber-600" />
          Plans, Click Payments & Revenue
        </div>
        <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
          Completed Revenue: {revenueUzs.toLocaleString("en-US")} UZS
        </div>
      </div>

      {/* Plans Editor */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((p) => (
          <div
            key={p.id}
            className="p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200 space-y-2.5 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm">{p.name}</span>
              <button
                onClick={() => void togglePlanVisibility(p)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg font-bold ${
                  p.isVisible
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-stone-200 text-stone-600"
                }`}
              >
                {p.isVisible ? (
                  <>
                    <Eye className="w-3 h-3" /> Visible
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3 h-3" /> Hidden
                  </>
                )}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                defaultValue={p.priceUzs}
                onBlur={(e) =>
                  void updatePlanPrice(p.id, Number(e.target.value))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white font-mono"
              />
              <span className="text-stone-500 font-semibold">UZS</span>
            </div>
            <div className="text-stone-500">Duration: {p.durationDays} days</div>
          </div>
        ))}
      </div>

      {/* Manual Premium Grant */}
      <form
        onSubmit={handleManualGrant}
        className="p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200 flex flex-wrap items-center gap-3 text-xs"
      >
        <div className="flex items-center gap-1.5 font-bold text-[#111827]">
          <Gift className="w-4 h-4 text-amber-600" />
          Manual Premium Grant:
        </div>
        <input
          type="email"
          required
          value={grantEmail}
          onChange={(e) => setGrantEmail(e.target.value)}
          placeholder="student@gmail.com"
          className="px-3 py-1.5 rounded-xl border border-stone-300 bg-white"
        />
        <select
          value={grantPlanId}
          onChange={(e) => setGrantPlanId(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-stone-300 bg-white font-semibold"
        >
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="px-4 py-1.5 rounded-xl bg-[#111827] text-white font-bold"
        >
          Grant Access
        </button>
        {grantMsg && (
          <span className="font-semibold text-emerald-700">{grantMsg}</span>
        )}
      </form>

      {/* Payments Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 text-stone-500 uppercase border-b border-stone-200">
            <tr>
              <th className="px-3 py-2">User</th>
              <th className="px-3 py-2">Plan</th>
              <th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">Provider</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {payments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-stone-500">
                  No payments recorded yet.
                </td>
              </tr>
            ) : (
              payments.map((pay) => (
                <tr key={pay.id}>
                  <td className="px-3 py-2 font-medium">{pay.user.email}</td>
                  <td className="px-3 py-2">{pay.plan.name}</td>
                  <td className="px-3 py-2 font-mono">
                    {pay.amountUzs.toLocaleString("en-US")} UZS
                  </td>
                  <td className="px-3 py-2">{pay.provider}</td>
                  <td className="px-3 py-2 font-bold">{pay.status}</td>
                  <td className="px-3 py-2 text-stone-500">
                    {new Date(pay.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
