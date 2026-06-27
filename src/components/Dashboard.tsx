import { useEffect, useState } from "react";
import {
  Loader2,
  AlertCircle,
  Sparkles,
  Pencil,
  LogOut,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  MapPin,
} from "lucide-react";
import type { Account } from "../lib/account";
import { getWeatherForLocation } from "../lib/weather";
import type { WeatherNow } from "../lib/weather";
import { getDayPlan, DEMO_PLAN } from "../lib/dayPlanAgent";
import type { DayPlanResponse } from "../lib/dayPlanAgent";
import { Logo } from "./Logo";
import { PlanResult } from "./PlanResult";

const WEATHER_ICONS = {
  sun: Sun,
  cloud: Cloud,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
  fog: CloudFog,
} as const;

export function Dashboard({
  account,
  onEditProfile,
  onSwitchAccount,
}: {
  account: Account;
  onEditProfile: () => void;
  onSwitchAccount: () => void;
}) {
  const [weather, setWeather] = useState<WeatherNow | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [dayText, setDayText] = useState("");
  const [planLoading, setPlanLoading] = useState(false);
  const [plan, setPlan] = useState<DayPlanResponse | null>(null);
  const [planSource, setPlanSource] = useState<"live" | "mock" | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setWeatherLoading(true);
    setWeatherError(null);
    getWeatherForLocation(account.city, account.state, account.country)
      .then((w) => {
        if (!cancelled) setWeather(w);
      })
      .catch((err) => {
        if (!cancelled) setWeatherError(err instanceof Error ? err.message : "Couldn't load weather.");
      })
      .finally(() => {
        if (!cancelled) setWeatherLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [account.city, account.state, account.country]);

  async function handlePlan() {
    if (!weather) return;
    setPlanLoading(true);
    setPlanError(null);
    try {
      const { data, source } = await getDayPlan({
        dayText: dayText.trim() || "An ordinary day, nothing unusual planned.",
        city: account.city,
        state: account.state,
        country: account.country,
        weather,
      });
      setPlan(data);
      setPlanSource(source);
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : "Couldn't build a plan. Try again.");
    } finally {
      setPlanLoading(false);
    }
  }

  function handleLoadDemo() {
    setPlanError(null);
    setPlan(DEMO_PLAN);
    setPlanSource("mock");
  }

  const WeatherIcon = weather ? WEATHER_ICONS[weather.icon] : Cloud;

  return (
    <main className="min-h-screen bg-paper px-6 py-8 text-ink">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {account.photoDataUrl ? (
                <img
                  src={account.photoDataUrl}
                  alt={account.name}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-paper-raised text-xs font-medium text-muted">
                  {account.name.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-sm">{account.name}</span>
            </div>
            <button
              onClick={onEditProfile}
              className="flex items-center gap-1.5 rounded-[var(--radius)] border border-ink/10 px-3 py-1.5 text-xs text-muted hover:text-ink"
            >
              <Pencil className="h-3 w-3" />
              Edit profile
            </button>
            <button
              onClick={onSwitchAccount}
              className="flex items-center gap-1.5 rounded-[var(--radius)] border border-ink/10 px-3 py-1.5 text-xs text-muted hover:text-ink"
            >
              <LogOut className="h-3 w-3" />
              Switch account
            </button>
          </div>
        </header>

        <section className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
          <div className="glass-jar rounded-[var(--radius)] p-5">
            {weatherLoading && (
              <div className="space-y-3" aria-busy="true" aria-label="Resolving your location and weather">
                <div className="h-3 w-1/2 animate-pulse rounded bg-ink/10" />
                <div className="h-8 w-1/3 animate-pulse rounded bg-ink/10" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-ink/10" />
              </div>
            )}

            {!weatherLoading && weatherError && (
              <div className="flex items-start gap-2 text-sm text-ember">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{weatherError} Mise can't yet check the weather for {account.city}.</span>
              </div>
            )}

            {!weatherLoading && weather && (
              <div>
                <div className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted">
                  <MapPin className="h-3.5 w-3.5" />
                  {weather.place}
                </div>
                <div className="mt-2 flex items-baseline gap-3">
                  <WeatherIcon className="h-7 w-7 text-accent" strokeWidth={1.5} />
                  <span className="font-mono text-3xl font-medium">{weather.temperatureC}°C</span>
                </div>
                <p className="mt-1 text-sm text-muted">{weather.condition} right now</p>
              </div>
            )}
          </div>

          <div className="rounded-[var(--radius)] border border-ink/10 p-5">
            <label htmlFor="dayText" className="text-xs uppercase tracking-wide text-muted">
              Today, in one line
            </label>
            <textarea
              id="dayText"
              value={dayText}
              onChange={(e) => setDayText(e.target.value)}
              placeholder="Back to back meetings until 6, then I'm free. Or: relaxed Sunday, happy to cook all afternoon."
              rows={3}
              className="field mt-2 resize-none"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={handlePlan}
                disabled={planLoading || weatherLoading || !weather}
                className="inline-flex items-center gap-2 rounded-[var(--radius)] bg-accent px-5 py-2.5 font-medium text-paper disabled:cursor-not-allowed disabled:opacity-40"
              >
                {planLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Plan my day
              </button>
              <button
                onClick={handleLoadDemo}
                className="rounded-[var(--radius)] border border-ink/10 px-5 py-2.5 text-sm text-muted hover:text-ink"
              >
                Load demo
              </button>
            </div>
          </div>
        </section>

        <section className="mt-8">
          {planLoading && (
            <div className="space-y-4" aria-busy="true" aria-label="Building your plan">
              <div className="h-5 w-2/3 animate-pulse rounded bg-ink/10" />
              <div className="grid gap-3 sm:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-28 animate-pulse rounded-[var(--radius)] bg-ink/5" />
                ))}
              </div>
              <div className="h-40 animate-pulse rounded-[var(--radius)] bg-ink/5" />
            </div>
          )}

          {!planLoading && planError && (
            <div className="flex items-start gap-2 rounded-[var(--radius)] border border-ember/40 bg-ember/10 p-4 text-sm text-ember">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{planError} Try "Load demo" to see a full plan with no network call.</span>
            </div>
          )}

          {!planLoading && !planError && !plan && (
            <div className="rounded-[var(--radius)] border border-dashed border-ink/15 p-10 text-center text-muted">
              <p>Nothing planned yet.</p>
              <p className="mt-1 text-sm">
                Describe your day above and press "Plan my day" to get breakfast, lunch, dinner,
                a grocery list, and a budget call.
              </p>
            </div>
          )}

          {!planLoading && plan && (
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-wide text-muted">
                {planSource === "mock" ? "Demo data, no live call" : "Live plan from Mise"}
              </p>
              <PlanResult plan={plan} />
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
