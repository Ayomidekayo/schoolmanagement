import { useEffect, useState } from "react";
import { getSubscriptionPlans } from "../api/platform-plan.api";

interface Plan {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  price?: number | null;
  billingInterval?: string | null;
}

export default function PlatformPlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("schoolos_platform_token");

    if (!token) return;

    getSubscriptionPlans(token)
      .then((response) => setPlans(response.data as Plan[]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Subscription plans
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Plans and feature entitlements available to schools.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading plans...
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          No active subscription plans configured.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="font-semibold">{plan.name}</h2>
              <p className="mt-1 text-xs text-slate-500">{plan.code}</p>

              {plan.description && (
                <p className="mt-4 text-sm text-slate-600">
                  {plan.description}
                </p>
              )}

              <div className="mt-5">
                <span className="text-2xl font-bold">
                  {plan.price ?? 0}
                </span>
                {plan.billingInterval && (
                  <span className="ml-1 text-sm text-slate-500">
                    / {plan.billingInterval}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
