import { useState } from "react";
import type { Account } from "./lib/account";
import { getAccount, saveAccount, clearAccount } from "./lib/account";
import { LandingPage } from "./components/LandingPage";
import { Onboarding } from "./components/Onboarding";
import { Dashboard } from "./components/Dashboard";

type View = "landing" | "onboarding" | "dashboard";

export default function App() {
  const [account, setAccount] = useState<Account | null>(() => getAccount());
  const [view, setView] = useState<View>(() => (getAccount() ? "dashboard" : "landing"));

  function handleSave(next: Account) {
    saveAccount(next);
    setAccount(next);
    setView("dashboard");
  }

  function handleSwitchAccount() {
    clearAccount();
    setAccount(null);
    setView("landing");
  }

  if (view === "onboarding") {
    return (
      <Onboarding
        initial={account}
        onSave={handleSave}
        onBack={account ? () => setView("dashboard") : undefined}
        backLabel="Cancel"
      />
    );
  }

  if (view === "dashboard" && account) {
    return (
      <Dashboard
        account={account}
        onEditProfile={() => setView("onboarding")}
        onSwitchAccount={handleSwitchAccount}
      />
    );
  }

  return <LandingPage onGetStarted={() => setView("onboarding")} />;
}
