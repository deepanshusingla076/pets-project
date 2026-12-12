import { useState } from "react";
import { Link } from "react-router-dom";

const plans = {
  BASIC: { label: "Basic", price: 0, billing: "/mo" },
  PRO: { label: "Pro Care", price: 29, billing: "/mo" },
  PREMIUM: { label: "Premium Wellness", price: 59, billing: "/mo" },
};

export default function PricingSection({ contactEmail, onNotice }) {
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    name: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    email: "",
  });
  const [paymentStatus, setPaymentStatus] = useState("idle");

  const openCheckout = (planKey) => {
    const plan = plans[planKey];
    if (!plan) return;

    const amount = billingCycle === "monthly" ? plan.price : Math.round(plan.price * 10);
    const billing = billingCycle === "monthly" ? "/mo" : "/yr";
    setSelectedPlan({ ...plan, amount, billing });
    setPaymentStatus("idle");
    setPaymentForm((previous) => ({
      ...previous,
      email: contactEmail || previous.email,
    }));
    setShowCheckout(true);
  };

  const closeCheckout = () => {
    if (paymentStatus === "processing") return;
    setShowCheckout(false);
    setPaymentStatus("idle");
  };

  const handlePaymentSubmit = (event) => {
    event.preventDefault();
    if (!selectedPlan) return;

    setPaymentStatus("processing");
    setTimeout(() => {
      setPaymentStatus("success");
      onNotice(`Payment successful for ${selectedPlan.label}. Redirecting to signup...`);
      setTimeout(() => {
        setShowCheckout(false);
        setPaymentStatus("idle");
        window.location.href = "/auth";
      }, 1200);
    }, 1300);
  };

  return (
    <>
      <section id="pricing" className="py-16 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="text-center mb-12 md:mb-20">
            <h2 className="font-headline text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-on-surface-variant max-w-xl mx-auto text-lg">Choose the care plan that fits your family's needs.</p>
            <div className="mt-7 inline-flex rounded-full bg-surface-container-low p-1.5 border border-outline-variant/20">
              <button
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${billingCycle === "monthly" ? "bg-primary text-white shadow-md" : "text-slate-500 hover:text-slate-700"}`}
                onClick={() => setBillingCycle("monthly")}
                type="button"
              >
                Monthly
              </button>
              <button
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${billingCycle === "yearly" ? "bg-primary text-white shadow-md" : "text-slate-500 hover:text-slate-700"}`}
                onClick={() => setBillingCycle("yearly")}
                type="button"
              >
                Yearly (2 months free)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="bg-surface-container-low p-6 sm:p-10 rounded-xl">
              <h6 className="font-headline text-xl font-bold mb-2">Basic</h6>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-extrabold">$0</span>
                <span className="text-on-surface-variant">{billingCycle === "monthly" ? "/mo" : "/yr"}</span>
              </div>
              <ul className="space-y-4 mb-10">
                <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Health Tracking</li>
                <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Community Access</li>
                <li className="flex items-center gap-3 text-sm opacity-50"><span className="material-symbols-outlined text-xl">block</span> 24/7 Vet Support</li>
              </ul>
              <Link className="block w-full py-3 rounded-full border-2 border-outline font-bold hover:bg-surface-container-high transition-all text-on-surface text-center" to="/auth">Get Started</Link>
            </div>

            <div className="relative bg-gradient-to-br from-primary to-primary-dim p-7 sm:p-12 rounded-xl shadow-2xl shadow-primary/30 transform md:scale-105 z-10 text-on-primary">
              <div className="absolute -top-4 right-10 bg-secondary px-4 py-1 rounded-full text-on-secondary font-bold text-xs uppercase tracking-widest">Most Popular</div>
              <h6 className="font-headline text-2xl font-bold mb-2">Pro Care</h6>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-5xl font-extrabold">${billingCycle === "monthly" ? "29" : "290"}</span>
                <span className="opacity-80">{billingCycle === "monthly" ? "/mo" : "/yr"}</span>
              </div>
              <ul className="space-y-5 mb-12">
                <li className="flex items-center gap-4"><span className="material-symbols-outlined text-on-primary text-2xl">check_circle</span> Everything in Basic</li>
                <li className="flex items-center gap-4"><span className="material-symbols-outlined text-on-primary text-2xl">check_circle</span> Priority Vet Guidance</li>
                <li className="flex items-center gap-4"><span className="material-symbols-outlined text-on-primary text-2xl">check_circle</span> Priority Matching</li>
                <li className="flex items-center gap-4"><span className="material-symbols-outlined text-on-primary text-2xl">check_circle</span> 10% Off Marketplace</li>
              </ul>
              <button className="w-full py-4 rounded-full bg-white text-primary font-headline font-bold text-lg hover:scale-105 active:scale-95 transition-all shadow-lg" onClick={() => openCheckout("PRO")} type="button">Choose Pro Care</button>
            </div>

            <div className="bg-surface-container-low p-6 sm:p-10 rounded-xl">
              <h6 className="font-headline text-xl font-bold mb-2">Premium Wellness</h6>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-extrabold">${billingCycle === "monthly" ? "59" : "590"}</span>
                <span className="text-on-surface-variant">{billingCycle === "monthly" ? "/mo" : "/yr"}</span>
              </div>
              <ul className="space-y-4 mb-10">
                <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Everything in Pro</li>
                <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Quarterly Pet Spa Day</li>
                <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Annual Medical Checkup</li>
                <li className="flex items-center gap-3 text-sm"><span className="material-symbols-outlined text-primary text-xl">check_circle</span> Dedicated Concierge</li>
              </ul>
              <button className="w-full py-3 rounded-full border-2 border-outline font-bold hover:bg-surface-container-high transition-all text-on-surface" onClick={() => openCheckout("PREMIUM")} type="button">Get Premium</button>
            </div>
          </div>
        </div>
      </section>

      {showCheckout && selectedPlan && (
        <div className="fixed inset-0 z-[90] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-slate-100">
            <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest font-bold text-primary">Secure Checkout</p>
                <h3 className="font-headline text-2xl font-extrabold text-slate-900 mt-1">{selectedPlan.label}</h3>
                <p className="text-slate-500 text-sm mt-1">${selectedPlan.amount}{selectedPlan.billing}</p>
              </div>
              <button className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600" onClick={closeCheckout} type="button">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form className="p-6 space-y-4" onSubmit={handlePaymentSubmit}>
              <input className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary" onChange={(event) => setPaymentForm((previous) => ({ ...previous, name: event.target.value }))} placeholder="Cardholder Name" required value={paymentForm.name} />
              <input className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary" inputMode="numeric" maxLength={19} onChange={(event) => setPaymentForm((previous) => ({ ...previous, cardNumber: event.target.value }))} placeholder="Card Number" required value={paymentForm.cardNumber} />
              <div className="grid grid-cols-2 gap-3">
                <input className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary" maxLength={5} onChange={(event) => setPaymentForm((previous) => ({ ...previous, expiry: event.target.value }))} placeholder="MM/YY" required value={paymentForm.expiry} />
                <input className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary" inputMode="numeric" maxLength={4} onChange={(event) => setPaymentForm((previous) => ({ ...previous, cvv: event.target.value }))} placeholder="CVV" required value={paymentForm.cvv} />
              </div>
              <input className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary" onChange={(event) => setPaymentForm((previous) => ({ ...previous, email: event.target.value }))} placeholder="Receipt Email" required type="email" value={paymentForm.email} />

              {paymentStatus === "success" && (
                <p className="rounded-xl bg-emerald-50 text-emerald-700 text-sm font-semibold px-4 py-3">Payment captured. Activating your account...</p>
              )}

              <button className="w-full rounded-xl bg-primary text-white font-bold py-3.5 disabled:opacity-70" disabled={paymentStatus === "processing" || paymentStatus === "success"} type="submit">
                {paymentStatus === "processing" ? "Processing Payment..." : `Pay $${selectedPlan.amount} Securely`}
              </button>
              <p className="text-[11px] text-slate-400 text-center">Protected checkout powered by PetConnect Pay.</p>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
