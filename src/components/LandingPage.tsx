import { Clock, CloudSun, ShoppingBasket, Repeat, Wallet } from "lucide-react";
import { Logo, LogoMark } from "./Logo";
import { CountUp } from "./CountUp";

const FEATURES = [
  {
    icon: Clock,
    title: "Reads your day",
    body: "One line about busy, relaxed, or short on time shapes the whole plan.",
  },
  {
    icon: CloudSun,
    title: "Checks the weather",
    body: "Live conditions for your saved city, not a guess from last week.",
  },
  {
    icon: ShoppingBasket,
    title: "Builds the grocery list",
    body: "Grouped by category, with quantities, ready to shop.",
  },
  {
    icon: Wallet,
    title: "Calls the budget",
    body: "Feasible, tight, or over budget, before you spend a thing.",
  },
];

export function LandingPage({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <Logo />
      </div>

      <section className="mx-auto max-w-5xl px-6 pb-20 pt-8 sm:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <h1 className="font-display text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-tight">
              What's for dinner stops being a daily guess.
            </h1>
            <p className="max-w-md text-[clamp(1rem,1.3vw,1.125rem)] text-muted">
              Tell Mise one line about your day. It checks the weather over your kitchen and
              builds breakfast, lunch, and dinner, a grocery list, and a straight answer on
              whether it fits your budget.
            </p>
            <button
              onClick={onGetStarted}
              className="rounded-[var(--radius)] bg-accent px-6 py-3 font-medium text-paper transition-transform hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
            >
              Get your first plan
            </button>
          </div>

          <div className="glass-jar rounded-[var(--radius)] p-8 text-center">
            <p className="font-mono text-[clamp(3rem,8vw,4.5rem)] font-medium leading-none text-accent">
              <CountUp to={6} />
            </p>
            <p className="mt-3 text-sm text-muted">
              things sorted in one pass: 3 meals, a grocery list, substitutions, and a budget
              call.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-[var(--radius)] border border-ink/10 p-5"
            >
              <f.icon className="h-5 w-5 text-accent" strokeWidth={1.75} />
              <h3 className="mt-4 font-display text-base font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-5xl items-center gap-2 px-6 pb-10 text-xs text-muted">
        <LogoMark size={14} />
        <span>Mise, mise en place: everything set out before you cook.</span>
      </footer>
    </main>
  );
}
