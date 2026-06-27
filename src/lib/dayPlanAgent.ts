import { callAgent } from "./geminiClient";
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

export const DEMO_PLAN: DayPlanResponse = {
  summary: "A humid Bengaluru evening after a packed day calls for something quick, light, and easy to clean up after.",
  meals: {
    breakfast: {
      name: "Curd rice with tempered mustard seed and curry leaf",
      description: "Cooling and ready in one pot, good against the morning humidity. Keep it cold from the fridge.",
      minutes: 10,
    },
    lunch: {
      name: "Lemon rice with roasted peanuts",
      description: "No stove time beyond reheating rice. Packs well if lunch happens at a desk.",
      minutes: 15,
    },
    dinner: {
      name: "Moong dal khichdi with cucumber raita",
      description: "One pot, light on the stomach, and forgiving if dinner ends up later than planned.",
      minutes: 30,
    },
  },
  groceryList: [
    {
      category: "Grains",
      items: [
        { name: "Rice", quantity: "1 kg" },
        { name: "Moong dal", quantity: "250 g" },
      ],
    },
    {
      category: "Dairy",
      items: [
        { name: "Curd", quantity: "500 g" },
        { name: "Yogurt for raita", quantity: "200 g" },
      ],
    },
    {
      category: "Produce",
      items: [
        { name: "Cucumber", quantity: "2" },
        { name: "Curry leaves", quantity: "1 sprig" },
        { name: "Lemon", quantity: "2" },
        { name: "Ginger", quantity: "1 small piece" },
      ],
    },
    {
      category: "Spices",
      items: [
        { name: "Mustard seeds", quantity: "1 tsp" },
        { name: "Turmeric", quantity: "1 tsp" },
        { name: "Cumin seeds", quantity: "1 tsp" },
      ],
    },
    {
      category: "Other",
      items: [{ name: "Roasted peanuts", quantity: "100 g" }],
    },
  ],
  substitutions: [
    {
      ingredient: "Curry leaves",
      substitute: "Bay leaf, used sparingly",
      reason: "Curry leaves wilt fast and are not always in stock; bay leaf holds a similar background note.",
    },
    {
      ingredient: "Moong dal",
      substitute: "Red lentils (masoor dal)",
      reason: "Cooks at roughly the same speed and works in the same khichdi method.",
    },
  ],
  budget: {
    amount: 420,
    currencyCode: "INR",
    note: "All five items are pantry basics in most Bengaluru kitchens already, so this is closer to a top-up than a full shop.",
    verdict: "feasible",
  },
};

export async function getDayPlan(
  req: DayPlanRequest,
  signal?: AbortSignal
): Promise<{ data: DayPlanResponse; source: "live" | "mock" }> {
  const { data, source } = await callAgent<
    Omit<DayPlanRequest, "weather"> & { temperatureC: number; condition: string },
    DayPlanResponse
  >(
    {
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
    },
    { mock: () => DEMO_PLAN, signal }
  );
  return { data, source };
}
