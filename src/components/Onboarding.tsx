import { useState } from "react";
import { ImagePlus, ArrowLeft } from "lucide-react";
import type { Account } from "../lib/account";
import { fileToDataUrl } from "../lib/account";
import { Logo } from "./Logo";

interface OnboardingProps {
  initial?: Account | null;
  onSave: (account: Account) => void;
  onBack?: () => void;
  backLabel?: string;
}

export function Onboarding({ initial, onSave, onBack, backLabel = "Back" }: OnboardingProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [state, setState] = useState(initial?.state ?? "");
  const [country, setCountry] = useState(initial?.country ?? "");
  const [photoDataUrl, setPhotoDataUrl] = useState(initial?.photoDataUrl);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const canSubmit = name.trim() && city.trim() && state.trim() && country.trim();

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("That file isn't an image. Try a JPG or PNG.");
      return;
    }
    setPhotoError(null);
    try {
      setPhotoDataUrl(await fileToDataUrl(file));
    } catch {
      setPhotoError("Couldn't load that photo. Try a different file.");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    onSave({
      name: name.trim(),
      city: city.trim(),
      state: state.trim(),
      country: country.trim(),
      photoDataUrl,
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-12 text-ink">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Logo />
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-sm text-muted hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {backLabel}
            </button>
          )}
        </div>

        <h1 className="font-display text-2xl font-semibold tracking-tight">
          {initial ? "Update your kitchen profile" : "Set up your kitchen"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          Mise needs your name and where you cook to pull live weather and plan food that fits
          the place and the season.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="flex items-center gap-4">
            <label
              htmlFor="photo"
              className="flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-ink/25 bg-paper-raised text-muted hover:border-accent/60"
            >
              {photoDataUrl ? (
                <img src={photoDataUrl} alt="Your profile" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="h-5 w-5" strokeWidth={1.5} />
              )}
            </label>
            <input id="photo" type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
            <div className="text-xs text-muted">
              <p>Profile picture, optional.</p>
              {photoError && <p className="mt-1 text-ember">{photoError}</p>}
            </div>
          </div>

          <Field label="Name" required>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="What should Mise call you?"
              className="field"
              required
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="City" required>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="field"
                required
              />
            </Field>
            <Field label="State" required>
              <input
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="Karnataka"
                className="field"
                required
              />
            </Field>
          </div>

          <Field label="Country" required>
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="India"
              className="field"
              required
            />
          </Field>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-[var(--radius)] bg-accent px-6 py-3 font-medium text-paper disabled:cursor-not-allowed disabled:opacity-40"
          >
            {initial ? "Save changes" : "Open the dashboard"}
          </button>
        </form>
      </div>
    </main>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted">
        {label}
        {required && <span className="text-ember"> *</span>}
      </span>
      {children}
    </label>
  );
}
