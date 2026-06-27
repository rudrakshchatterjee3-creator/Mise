// Local-only account. No server, no auth: this is a single-user kitchen app.
const KEY = "mise:account";

export interface Account {
  name: string;
  photoDataUrl?: string;
  city: string;
  state: string;
  country: string;
}

export function getAccount(): Account | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Account;
    if (!parsed.name || !parsed.city || !parsed.state || !parsed.country) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveAccount(account: Account): void {
  localStorage.setItem(KEY, JSON.stringify(account));
}

export function clearAccount(): void {
  localStorage.removeItem(KEY);
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
}
