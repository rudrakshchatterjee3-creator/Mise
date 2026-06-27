import { Coffee, Sun, Moon, Repeat, Wallet, ShoppingBasket } from "lucide-react";
import type { DayPlanResponse } from "../lib/dayPlanAgent";

const MEAL_ICONS = { breakfast: Coffee, lunch: Sun, dinner: Moon } as const;

const VERDICT_STYLE: Record<DayPlanResponse["budget"]["verdict"], string> = {
  feasible: "text-sage border-sage/40 bg-sage/10",
  tight: "text-accent border-accent/40 bg-accent/10",
  over_budget: "text-ember border-ember/40 bg-ember/10",
};

const VERDICT_LABEL: Record<DayPlanResponse["budget"]["verdict"], string> = {
  feasible: "Fits the budget",
  tight: "Tight, but doable",
  over_budget: "Over budget",
};

function formatCurrency(amount: number, currencyCode: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency: currencyCode }).format(
      amount
    );
  } catch {
    return `${currencyCode} ${amount}`;
  }
}

export function PlanResult({ plan }: { plan: DayPlanResponse }) {
  return (
    <div className="space-y-6">
      <p className="font-display text-lg leading-snug text-ink">{plan.summary}</p>

      <div className="grid gap-3 sm:grid-cols-3">
        {(["breakfast", "lunch", "dinner"] as const).map((key) => {
          const meal = plan.meals[key];
          const Icon = MEAL_ICONS[key];
          return (
            <div key={key} className="rounded-[var(--radius)] border border-ink/10 p-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted">
                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                {key}
              </div>
              <h3 className="mt-2 font-display text-base font-semibold leading-snug">
                {meal.name}
              </h3>
              <p className="mt-1.5 text-sm text-muted">{meal.description}</p>
              <p className="mt-2 text-xs text-muted">{meal.minutes} min</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[var(--radius)] border border-ink/10 p-5">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted">
            <ShoppingBasket className="h-3.5 w-3.5" strokeWidth={1.75} />
            Grocery list
          </div>
          <div className="mt-3 space-y-4">
            {plan.groceryList.map((group) => (
              <div key={group.category}>
                <p className="text-sm font-medium text-ink">{group.category}</p>
                <ul className="mt-1.5 space-y-1">
                  {group.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex justify-between text-sm text-muted"
                    >
                      <span>{item.name}</span>
                      <span className="font-mono text-xs text-ink/70">{item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {plan.substitutions.length > 0 && (
            <div className="rounded-[var(--radius)] border border-ink/10 p-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted">
                <Repeat className="h-3.5 w-3.5" strokeWidth={1.75} />
                If you can't find it
              </div>
              <ul className="mt-3 space-y-3">
                {plan.substitutions.map((sub) => (
                  <li key={sub.ingredient} className="text-sm">
                    <p className="text-ink">
                      {sub.ingredient} <span className="text-muted">→ {sub.substitute}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{sub.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="glass-jar rounded-[var(--radius)] p-5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted">
              <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} />
              Budget call
            </div>
            <p className="mt-2 font-mono text-2xl font-medium text-ink">
              {formatCurrency(plan.budget.amount, plan.budget.currencyCode)}
            </p>
            <span
              className={`mt-2 inline-block rounded-full border px-2.5 py-1 text-xs font-medium ${VERDICT_STYLE[plan.budget.verdict]}`}
            >
              {VERDICT_LABEL[plan.budget.verdict]}
            </span>
            <p className="mt-3 text-sm text-muted">{plan.budget.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
