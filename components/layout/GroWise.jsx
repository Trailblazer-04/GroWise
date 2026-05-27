"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";

import { Agent } from "../agent/Agent";
import { AuthModal } from "../auth/AuthModal";
import { CategoriesPanel } from "../categories/CategoriesPanel";
import { Dashboard } from "../dashboard/Dashboard";
import { tabs } from "../../constants/finance";
import {
  BudgetsPanel,
  RecurringPanel,
  SavingsPanel,
} from "../management/ManagementPanels";
import { useFinanceWorkspace } from "../../hooks/useFinanceWorkspace";
import { InsightsPanel } from "../intelligence/IntelligencePanel";
import LandingPage from "../landing/LandingPage";

import { Brand } from "../ui/Brand";
import { TransactionsPanel } from "../transactions/TransactionsPanel";

const initialAuthForm = {
  name: "",
  email: "",
  password: "",
  otp: "",
  newPassword: "",
};

const routeByTab = {
  dashboard: "/dashboard",
  insights: "/insights",
  transactions: "/transactions",
  budgets: "/budgets",
  savings: "/savings",
  recurring: "/recurring",
  categories: "/categories",
};
const userCacheKey = "growise.user.cache";

function readUserCache() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(sessionStorage.getItem(userCacheKey) || "null");
  } catch {
    return null;
  }
}

function writeUserCache(user) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(userCacheKey, JSON.stringify(user));
}

function clearUserCache() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(userCacheKey);
}

async function parseJsonResponse(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { error: "The server returned an invalid response." };
  }
}

export default function GroWise({ initialTab = "dashboard" }) {
  const router = useRouter();
  const [cachedUser] = useState(() => readUserCache());
  const [user, setUser] = useState(cachedUser);
  const [authLoading, setAuthLoading] = useState(() => !cachedUser);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [showAuth, setShowAuth] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authForm, setAuthForm] = useState(initialAuthForm);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [toasts, setToasts] = useState([]);

  const workspace = useFinanceWorkspace(user, notify);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  function navigateTab(tabId) {
    setActiveTab(tabId);
    router.push(routeByTab[tabId] || "/dashboard");
  }

  function notify(message, type = "success") {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  }

  useEffect(() => {
    async function bootstrap() {
      const me = await fetch("/api/auth/me")
        .then((r) => r.json())
        .catch(() => ({ user: null }));

      if (me.user) {
        setUser(me.user);
        writeUserCache(me.user);
        workspace.loadFinance();
      } else {
        clearUserCache();
        setUser(null);
      }
      workspace.markDataLoaded();
      setAuthLoading(false);
    }
    bootstrap();
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  function openAuth(mode) {
    setAuthMode(mode);
    setAuthMessage("");
    setShowAuth(true);
  }

  async function submitAuth(event) {
    event.preventDefault();
    setAuthMessage("");
    setAuthSubmitting(true);

    const endpoint = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(authForm),
    });

    const data = await parseJsonResponse(res);
    if (!res.ok) {
      setAuthMessage(data.error || "Authentication failed.");
      notify(data.error || "Authentication failed.", "error");
      setAuthSubmitting(false);
      return;
    }

    setUser(data.user);
    writeUserCache(data.user);
    setShowAuth(false);
    await workspace.loadFinance();
    workspace.markDataLoaded();
    setAuthSubmitting(false);
    notify(authMode === "register" ? "Account created." : "Welcome back.");
  }

  async function requestOtp(event) {
    event.preventDefault();
    setAuthMessage("");

    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: authForm.email }),
    });

    const data = await parseJsonResponse(res);
    if (!res.ok) {
      setAuthMessage(data.error || "Could not send OTP.");
      notify(data.error || "Could not send OTP.", "error");
      return;
    }

    setAuthMessage("OTP sent if an account exists for this email.");
    setAuthMode("reset");
    notify("OTP sent if the account exists.");
  }

  async function resetPassword(event) {
    event.preventDefault();
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: authForm.email,
        otp: authForm.otp,
        password: authForm.newPassword,
      }),
    });

    const data = await parseJsonResponse(res);
    if (!res.ok) {
      setAuthMessage(data.error || "Reset failed.");
      notify(data.error || "Reset failed.", "error");
      return;
    }

    setAuthMessage("Password updated. Sign in with your new password.");
    setAuthMode("login");
    notify("Password updated.");
  }

  async function logout() {
    setUser(null);
    clearUserCache();
    setShowAuth(false);
    setAuthForm(initialAuthForm);
    workspace.resetWorkspace();
    setMobileMenuOpen(false);
    router.push("/");
    notify("Logged out.");
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {
      notify("Logout request could not reach the server.", "error");
    });
  }

  const toastLayer = (
    <div className="fixed right-4 top-4 z-[200] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`rounded-lg border px-4 py-3 text-sm font-semibold shadow-lg ${
            toast.type === "error"
              ? "border-[#f1b7b7] bg-[#fff4f4] text-[#A32D2D]"
              : "border-[#C0DD97] bg-white text-[#3B6D11]"
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );

  const authModal = showAuth ? (
    <AuthModal
      mode={authMode}
      setMode={setAuthMode}
      form={authForm}
      setForm={setAuthForm}
      message={authMessage}
      showPassword={showPassword}
      setShowPassword={setShowPassword}
      onClose={() => setShowAuth(false)}
      onSubmit={
        authMode === "forgot"
          ? requestOtp
          : authMode === "reset"
            ? resetPassword
            : submitAuth
      }
      loading={authSubmitting}
    />
  ) : null;

  if (authLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#F7F8F4] text-[#18191A]">
      <div className="w-1/2 h-1/2 flex items-center justify-center animate-pulse">
        <img 
          src='/full-logo.png'
          alt="GroWise Logo Loading" 
          className="max-h-full max-w-full" 
        />
      </div>
        {toastLayer}
      </main>
    );
  }

  if (!user) {
    return (
      <>
        <LandingPage
          onLogin={() => openAuth("login")}
          onRegister={() => openAuth("register")}
          showAuthModal={authModal}
        />
        {toastLayer}
      </>
    );
  }

  const activeTabLabel = tabs.find((t) => t.id === activeTab)?.label;
  const firstName = user?.name ? user.name.split(" ")[0] : "User";

  return (
    <>
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 z-[100] flex w-[260px] max-w-[80vw] flex-col border-r border-black/10 bg-white shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-black/[0.08] px-4">
          <Brand email={user.email} />
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/[0.08] bg-[#F7F8F4]"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  navigateTab(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 rounded-xl p-3 text-left text-sm transition-all ${
                  active
                    ? "bg-[#EAF3DE] font-semibold text-[#3B6D11]"
                    : "text-[#52534E] hover:bg-neutral-100"
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-black/[0.08] p-3">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-sm text-[#9A9B94] hover:text-red-600"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className={`relative flex h-screen w-full overflow-hidden bg-[#F7F8F4] font-sans text-[#18191A] antialiased ${darkMode ? "dark-theme" : ""}`}>
        
        <aside
          className={`hidden shrink-0 flex-col overflow-hidden border-r border-black/10 bg-white transition-all duration-300 md:flex ${
            sidebarCollapsed ? "w-[70px]" : "w-[240px]"
          }`}
        >
          <div
            className={`flex min-h-[56px] items-center border-b border-black/[0.08] ${
              sidebarCollapsed ? "flex-col gap-2 p-3" : "justify-between p-4"
            }`}
          >
            {!sidebarCollapsed && <Brand email={user.email} />}
            <button
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/[0.08] bg-[#F7F8F4]"
            >
              {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => navigateTab(tab.id)}
                  className={`flex items-center gap-3 rounded-xl p-3 text-sm transition-all ${
                    sidebarCollapsed ? "justify-center" : "justify-start"
                  } ${
                    active
                      ? "bg-[#EAF3DE] font-semibold text-[#3B6D11]"
                      : "text-[#52534E] hover:bg-neutral-100"
                  }`}
                >
                  <Icon size={18} />
                  {!sidebarCollapsed && <span>{tab.label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-black/[0.08] p-3">
            <button
              onClick={logout}
              className={`flex items-center gap-3 rounded-xl p-3 text-sm text-[#9A9B94] hover:text-red-600 ${
                sidebarCollapsed ? "justify-center" : "justify-start"
              }`}
            >
              <LogOut size={18} />
              {!sidebarCollapsed && <span>Logout</span>}
            </button>
          </div>
        </aside>

        <section className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-black/10 bg-white px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  if (window.innerWidth < 768) {
                    setMobileMenuOpen(true);
                  } else {
                    setSidebarCollapsed((v) => !v);
                  }
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/[0.08] bg-[#F7F8F4]"
              >
                <Menu size={16} />
              </button>

              <div className="flex flex-col">
                <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-[#9A9B94] sm:block">
                  Welcome back, {firstName}
                </span>
                <h1 className="text-sm font-bold sm:text-base">{activeTabLabel}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setDarkMode((value) => !value)}
                title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-[#F7F8F4] text-[#52534E]"
              >
                {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <button
                onClick={() => workspace.exportPdf()}
                className="flex items-center gap-2 rounded-full border border-black/[0.08] bg-[#F7F8F4] px-3 py-2 text-xs font-semibold text-[#52534E]"
              >
                <Download size={14} />
                <span className="hidden sm:inline">Export PDF</span>
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 pb-24 sm:p-6">
            {activeTab === "dashboard" && (
              <Dashboard
                summary={workspace.summary}
                trend={workspace.trend}
                budgetRows={workspace.budgetRows}
                savings={workspace.savings}
                recurring={workspace.recurring}
                topTransactions={workspace.topTransactions}
                categories={workspace.categories}
                onAsk={() => setAgentOpen(true)}
                setActiveTab={navigateTab}
              />
            )}

            {activeTab === "insights" && (
              <InsightsPanel
                intelligence={workspace.intelligence}
                loading={workspace.intelligenceLoading}
                onRefresh={workspace.refreshIntelligence}
              />
            )}

            {activeTab === "transactions" && (
              <TransactionsPanel
                form={workspace.transactionForm}
                setForm={workspace.setTransactionForm}
                addTransaction={workspace.addTransaction}
                categories={workspace.categories}
                query={workspace.query}
                setQuery={workspace.setQuery}
                filteredTransactions={workspace.filteredTransactions}
                updateTransaction={workspace.updateTransaction}
                deleteTransaction={workspace.deleteTransaction}
                exportPdf={workspace.exportPdf}
              />
            )}

            {activeTab === "budgets" && (
              <BudgetsPanel
                form={workspace.budgetForm}
                setForm={workspace.setBudgetForm}
                addBudget={workspace.addBudget}
                budgetRows={workspace.budgetRows}
                categories={workspace.categories}
                updateBudget={workspace.updateBudget}
                deleteBudget={workspace.deleteBudget}
              />
            )}

            {activeTab === "savings" && (
              <SavingsPanel
                form={workspace.savingsForm}
                setForm={workspace.setSavingsForm}
                addSavings={workspace.addSavings}
                savings={workspace.savings}
                updateSavings={workspace.updateSavings}
                deleteSavings={workspace.deleteSavings}
                exportPdf={workspace.exportPdf}
              />
            )}

            {activeTab === "recurring" && (
              <RecurringPanel
                form={workspace.recurringForm}
                setForm={workspace.setRecurringForm}
                addRecurring={workspace.addRecurring}
                recurring={workspace.recurring}
                categories={workspace.categories}
                updateRecurring={workspace.updateRecurring}
                deleteRecurring={workspace.deleteRecurring}
                exportPdf={workspace.exportPdf}
              />
            )}

            {activeTab === "categories" && (
              <CategoriesPanel
                form={workspace.categoryForm}
                setForm={workspace.setCategoryForm}
                addCategory={workspace.addCategory}
                categories={workspace.categories}
              />
            )}
          </div>
        </section>

        <div className="fixed bottom-4 right-4 z-30 md:bottom-6 md:right-6">
          <Agent
            open={agentOpen}
            setOpen={setAgentOpen}
            log={workspace.agentLog}
            loading={workspace.agentLoading}
            text={workspace.agentText}
            setText={workspace.setAgentText}
            submit={workspace.submitAgent}
          />
        </div>

        {authModal}
        {toastLayer}
      </main>
    </>
  );
}






