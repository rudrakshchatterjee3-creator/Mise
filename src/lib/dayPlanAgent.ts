import type { WeatherNow } from "./weather";

export interface DayPlanRequest {
  dayText: string;
  city: string;
  state: string;
  country: string;
  weather: WeatherNow;
}

export interface Meal {
  name: string;
  description: string;
  minutes: number;
}

export interface GroceryItem {
  name: string;
  quantity: string;
}

export interface GroceryGroup {
  category: string;
  items: GroceryItem[];
}

export interface Substitution {
  ingredient: string;
  substitute: string;
  reason: string;
}

export interface Budget {
  amount: number;
  currencyCode: string;
  verdict: "feasible" | "tight" | "over_budget";
  note: string;
}

export interface DayPlanResponse {
  summary: string;
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
  };
  groceryList: GroceryGroup[];
  substitutions: Substitution[];
  budget: Budget;
}

const SCHEMA_HINT = `{
  "summary": string (one sentence, reflects the day text, the weather, and the location back to the reader),
  "meals": {
    "breakfast": { "name": string, "description": string, "minutes": number },
    "lunch": { "name": string, "description": string, "minutes": number },
    "dinner": { "name": string, "description": string, "minutes": number }
  },
  "groceryList": [ { "category": string, "items": [ { "name": string, "quantity": string } ] } ],
  "substitutions": [ { "ingredient": string, "substitute": string, "reason": string } ],
  "budget": { "amount": number, "currencyCode": string (ISO 4217, e.g. INR, USD, GBP), "verdict": "feasible" | "tight" | "over_budget", "note": string }
}`;

function systemPrompt(req: DayPlanRequest): string {
  return [
    `You are a cooking planner for a home cook in ${req.city}, ${req.state}, ${req.country}.`,
    `Current weather there: ${req.weather.temperatureC}°C, ${req.weather.condition}.`,
    `Reason about food that is regionally and seasonally appropriate for this exact place and this exact weather: local staples, what is in season, and how the weather should change the meal (lighter and cooling food in heat, warming and longer-cook food in cold or rain).`,
    `Match the effort to the day described: a busy day gets faster meals with fewer steps; a relaxed day can carry one ambitious dish.`,
    `Group the grocery list by category (produce, dairy, grains, spices, protein, other) with realistic quantities for one person's three meals.`,
    `Suggest substitutions only for ingredients that are plausibly hard to find in that region, with a short reason.`,
    `Estimate total grocery cost in the local currency for that country and give a verdict: "feasible" for a normal grocery budget, "tight" if it is pushing it, "over_budget" if it is unreasonable for a daily plan. Be realistic about local prices.`,
    `Return ONLY the JSON object. No prose outside it.`,
  ].join(" ");
}

export async function getDayPlan(
  req: DayPlanRequest,
  signal?: AbortSignal
): Promise<DayPlanResponse> {
  const res = await fetch("/api/agent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      task: "cooking-day-plan",
      input: {
        dayText: req.dayText,
        city: req.city,
        state: req.state,
        country: req.country,
        temperatureC: req.weather.temperatureC,
        condition: req.weather.condition,
      },
      schemaHint: SCHEMA_HINT,
      system: systemPrompt(req),
    }),
  });

  const json = (await res.json()) as { data?: unknown; error?: string };
  if (!res.ok || json.error) {
    throw new Error(json.error || `Mise couldn't reach the model (HTTP ${res.status}).`);
  }
  return (typeof json.data === "string" ? JSON.parse(json.data) : json.data) as DayPlanResponse;
}
