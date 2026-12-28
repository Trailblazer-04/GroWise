"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { defaultAgentLog, money, today } from "../constants/finance";
import { amountFrom, categoryName, exportFinancePdf, findCategory, slug } from "../lib/finance/utils";

const safe = (v) => (Array.isArray(v) ? v : []);
const financeCacheKey = "growise.finance.cache";

function readFinanceCache() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(sessionStorage.getItem(financeCacheKey) || "null");
  } catch {
    return null;
  }
}

function writeFinanceCache(data) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(financeCacheKey, JSON.stringify(data));
}

function clearFinanceCache() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(financeCacheKey);
}

export function useFinanceWorkspace(user, notify = () => {}) {
  const [initialFinance] = useState(() => readFinanceCache());
  const [transactions, setTransactions] = useState(() => safe(initialFinance?.transactions));
  const [categories,   setCategories]   = useState(() => safe(initialFinance?.categories));
  const [budgets,      setBudgets]      = useState(() => safe(initialFinance?.budgets));
  const [savings,      setSavings]      = useState(() => safe(initialFinance?.savings));
  const [recurring,    setRecurring]    = useState(() => safe(initialFinance?.recurring));
  const [query,        setQuery]        = useState("");
  const [dataLoaded,   setDataLoaded]   = useState(() => Boolean(initialFinance));
  const [agentText,    setAgentText]    = useState("");
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentLog,     setAgentLog]     = useState(defaultAgentLog);
  const [pendingAction, setPendingAction] = useState(null);
  const [intelligence, setIntelligence] = useState(null);
  const [intelligenceLoading, setIntelligenceLoading] = useState(false);
  const skipNextSaveRef = useRef(false);

  const [transactionForm, setTransactionForm] = useState(
    { title: "", amount: "", type: "expense", category: "", date: today, note: "" }
  );
  const [categoryForm, setCategoryForm] = useState(
    { name: "", type: "expense", color: "#3B6D11" }
  );
  const [budgetForm, setBudgetForm] = useState(
    { category: "", limit: "" }
  );
  const [savingsForm, setSavingsForm] = useState(
    { title: "", target: "", saved: "", deadline: "" }
  );
  const [recurringForm, setRecurringForm] = useState(
    { title: "", amount: "", type: "expense", category: "", cadence: "Monthly", nextDate: today }
  );

  useEffect(() => {
    if (!user || !dataLoaded) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    const t = setTimeout(async () => {
      writeFinanceCache({ transactions, categories, budgets, savings, recurring });
      try {
        const res = await fetch("/api/finance", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transactions, categories, budgets, savings, recurring }),
        });
        if (!res.ok) {
          notify("Could not sync changes to the server.", "error");
        }
      } catch {
        notify("Network error while syncing changes.", "error");
      }
    }, 500);
    return () => clearTimeout(t);
  }, [transactions, categories, budgets, savings, recurring, user, dataLoaded]);

  useEffect(() => {
    if (!user || !dataLoaded) return;
    const t = setTimeout(() => {
      refreshIntelligence({ silent: true });
    }, 900);
    return () => clearTimeout(t);
  }, [transactions, categories, budgets, savings, recurring, user, dataLoaded]);

  async function loadFinance() {
    const data = await fetch("/api/finance").then(r => r.json()).catch(() => null);
    if (!data || data.error) {
      notify("Could not load finance data.", "error");
      return;
    }
    skipNextSaveRef.current = true;
    setTransactions(safe(data.transactions));
    setCategories  (safe(data.categories));
    setBudgets     (safe(data.budgets));
    setSavings     (safe(data.savings));
    setRecurring   (safe(data.recurring));
    writeFinanceCache({
      transactions: safe(data.transactions),
      categories: safe(data.categories),
      budgets: safe(data.budgets),
      savings: safe(data.savings),
      recurring: safe(data.recurring),
    });
    loadIntelligence();
  }

  function markDataLoaded() { setDataLoaded(true); }

  function resetWorkspace() {
    setTransactions([]); setCategories([]); setBudgets([]);
    setSavings([]); setRecurring([]); setIntelligence(null); setDataLoaded(false);
    clearFinanceCache();
  }

  async function loadIntelligence() {
    if (!user) return;
    setIntelligenceLoading(true);
    const data = await fetch("/api/ai/intelligence").then(r => r.json()).catch(() => null);
    if (data && !data.error) setIntelligence(data);
    setIntelligenceLoading(false);
  }

  async function refreshIntelligence({ silent = false } = {}) {
    if (!user) return;
    setIntelligenceLoading(true);
    const data = await fetch("/api/ai/intelligence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transactions, categories, budgets, savings, recurring }),
    }).then(r => r.json()).catch(() => null);
    if (data && !data.error) {
      setIntelligence(data);
      if (!silent) notify("Insights refreshed.");
    } else {
      if (!silent) notify("Could not refresh insights.", "error");
    }
    setIntelligenceLoading(false);
  }

  const summary = useMemo(() => {
    const txns = safe(transactions), cats = safe(categories), savs = safe(savings);
    const income  = txns.filter(t => t.type === "income") .reduce((s, t) => s + Number(t.amount), 0);
    const expense = txns.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
    const spentByCategory = cats
      .filter(c => c.type === "expense")
      .map(c => ({ id: c.id, name: c.name, color: c.color,
        total: txns.filter(t => t.type === "expense" && t.category === c.id).reduce((s, t) => s + Number(t.amount), 0) }))
      .filter(c => c.total > 0).sort((a, b) => b.total - a.total);
    const totalSaved    = savs.reduce((s, g) => s + Number(g.saved),  0);
    const savingsTarget = savs.reduce((s, g) => s + Number(g.target), 0);
    return { income, expense, balance: income - expense, totalSaved, savingsTarget,
      savingsRate: income ? Math.round(((income - expense) / income) * 100) : 0, spentByCategory };
  }, [transactions, categories, savings]);

  const trend = useMemo(() => {
    const buckets = {};
    safe(transactions).forEach(t => {
      const key = t.date?.slice(5, 10) ?? "??";
      buckets[key] ??= { date: key, income: 0, expense: 0 };
      buckets[key][t.type] += Number(t.amount);
    });
    return Object.values(buckets).sort((a, b) => a.date.localeCompare(b.date));
  }, [transactions]);

  const budgetRows = useMemo(() => {
    const currentMonth = today.slice(0, 7);
    return safe(budgets).map(b => {
      const spent = safe(transactions)
        .filter(t => t.type === "expense" && t.category === b.category && t.date?.startsWith(currentMonth))
        .reduce((s, t) => s + Number(t.amount), 0);
      const limit = Number(b.limit) || 0;
      const percent = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
      return { ...b, name: categoryName(categories, b.category), spent, percent };
    });
  }, [budgets, categories, transactions]);

  const topTransactions = useMemo(() =>
    [...safe(transactions)].sort((a, b) => Number(b.amount) - Number(a.amount)).slice(0, 5),
    [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = query.toLowerCase();
    return safe(transactions).filter(t =>
      `${t.title} ${t.note} ${categoryName(categories, t.category)}`.toLowerCase().includes(q));
  }, [transactions, categories, query]);

  function addTransaction(e) {
    e.preventDefault();
    if (!transactionForm.title || !transactionForm.amount || !transactionForm.category) {
      notify("Add a title, amount, and category first.", "error");
      return;
    }
    setTransactions(prev => [
      { ...transactionForm, id: crypto.randomUUID(), amount: Number(transactionForm.amount) },
      ...safe(prev),
    ]);
    setTransactionForm({ title: "", amount: "", type: "expense", category: "", date: today, note: "" });
    notify("Transaction added.");
  }

  function updateTransaction(id, fields) {
    setTransactions(prev => safe(prev).map(t => t.id === id ? { ...t, ...fields } : t));
    notify("Transaction updated.");
  }

  function deleteTransaction(id) {
    setTransactions(prev => safe(prev).filter(t => t.id !== id));
    notify("Transaction deleted.");
  }

  function addCategory(e) {
    e.preventDefault();
    if (!categoryForm.name) {
      notify("Add a category name first.", "error");
      return;
    }
    setCategories(prev => [...safe(prev), { ...categoryForm, id: slug(categoryForm.name) }]);
    setCategoryForm({ name: "", type: "expense", color: "#3B6D11" });
    notify("Category added.");
  }

  function updateCategory(id, fields) {
    setCategories(prev => safe(prev).map(c => c.id === id ? { ...c, ...fields } : c));
    notify("Category updated.");
  }

  function deleteCategory(id) {
    setCategories(prev => safe(prev).filter(c => c.id !== id));
    notify("Category deleted.");
  }

  function addBudget(e) {
    e.preventDefault();
    if (!budgetForm.category || !budgetForm.limit) {
      notify("Choose a category and limit first.", "error");
      return;
    }
    setBudgets(prev => [
      { id: crypto.randomUUID(), category: budgetForm.category, limit: Number(budgetForm.limit) },
      ...safe(prev).filter(b => b.category !== budgetForm.category),
    ]);
    setBudgetForm({ category: "", limit: "" });
    notify("Budget saved.");
  }

  function updateBudget(id, fields) {
    setBudgets(prev => safe(prev).map(b => b.id === id ? { ...b, ...fields } : b));
    notify("Budget updated.");
  }

  function deleteBudget(id) {
    setBudgets(prev => safe(prev).filter(b => b.id !== id));
    notify("Budget deleted.");
  }

  function addSavings(e) {
    e.preventDefault();
    if (!savingsForm.title || !savingsForm.target) {
      notify("Add a savings title and target first.", "error");
      return;
    }
    setSavings(prev => [
      { id: crypto.randomUUID(), title: savingsForm.title,
        target: Number(savingsForm.target), saved: Number(savingsForm.saved) || 0,
        deadline: savingsForm.deadline || "" },
      ...safe(prev),
    ]);
    setSavingsForm({ title: "", target: "", saved: "", deadline: "" });
    notify("Savings goal added.");
  }

  function updateSavings(id, fields) {
    setSavings(prev => safe(prev).map(g => g.id === id ? { ...g, ...fields } : g));
    notify("Savings goal updated.");
  }

  function deleteSavings(id) {
    setSavings(prev => safe(prev).filter(g => g.id !== id));
    notify("Savings goal deleted.");
  }

  function addRecurring(e) {
    e.preventDefault();
    if (!recurringForm.title || !recurringForm.amount) {
      notify("Add a recurring title and amount first.", "error");
      return;
    }
    setRecurring(prev => [
      { ...recurringForm, id: crypto.randomUUID(), amount: Number(recurringForm.amount) },
      ...safe(prev),
    ]);
    setRecurringForm({ title: "", amount: "", type: "expense", category: "", cadence: "Monthly", nextDate: today });
    notify("Recurring item added.");
  }

  function updateRecurring(id, fields) {
    setRecurring(prev => safe(prev).map(r => r.id === id ? { ...r, ...fields } : r));
    notify("Recurring item updated.");
  }

  function deleteRecurring(id) {
    setRecurring(prev => safe(prev).filter(r => r.id !== id));
    notify("Recurring item deleted.");
  }

  function exportPdf(options = {}) {
    const ok = exportFinancePdf({
      title: options.title || "GroWise Financial Analysis",
      rangeLabel: options.rangeLabel || "All available data",
      transactions: safe(transactions),
      categories: safe(categories),
      budgets: safe(budgets),
      savings: safe(savings),
      recurring: safe(recurring),
      from: options.from || "",
      to: options.to || "",
    });
    notify(ok ? "PDF report opened. Choose Save as PDF in the print dialog." : "Allow popups to export the PDF.", ok ? "success" : "error");
  }

  function applyAgentAction(text) {
    const lower = text.toLowerCase(), amount = amountFrom(text);
    if (pendingAction) {
      const p = pendingAction;
      const filled = { ...(p.draft || {}) };
      if (p.missing.includes("amount")) {
        const a = amountFrom(text);
        if (a) {
          filled.amount = a;
          p.missing = p.missing.filter(m => m !== "amount");
        }
      }
      if (p.missing.includes("category")) {
        const c = findCategory(categories, text, p.type === "income" ? "income" : "expense");
        if (c) {
          filled.category = c;
          p.missing = p.missing.filter(m => m !== "category");
        }
      }
      if (p.missing.includes("name")) {
        const name = text.match(/[A-Za-z ]{2,}/)?.[0]?.trim();
        if (name) {
          filled.name = name;
          p.missing = p.missing.filter(m => m !== "name");
        }
      }

      if (p.missing.length === 0) {
        if (p.type === "transaction") {
          const type = p.draft.type || "expense";
          const category = filled.category || findCategory(categories, text, type);
          const t = { id: crypto.randomUUID(), title: filled.name || (categoryName(categories, category) + " " + type), amount: Number(filled.amount || 0), type, category, date: today, note: "Added by AI agent" };
          setTransactions(prev => [t, ...safe(prev)]);
          notify("Transaction created by agent.");
          setPendingAction(null);
          return `Done. Added ${t.title} as ${t.type} for ${money.format(t.amount)}.`;
        }
        if (p.type === "recurring") {
          const type = p.draft.type || "expense";
          const category = filled.category || findCategory(categories, text, type);
          const r = { id: crypto.randomUUID(), title: filled.name || "Recurring item", amount: Number(filled.amount || 0), type, category, cadence: p.draft.cadence || "Monthly", nextDate: p.draft.nextDate || today };
          setRecurring(prev => [r, ...safe(prev)]);
          notify("Recurring item created by agent.");
          setPendingAction(null);
          return `Done. Added ${r.title} as recurring ${r.type} for ${money.format(r.amount)}.`;
        }
        if (p.type === "savings") {
          const g = { id: crypto.randomUUID(), title: filled.name || "New savings goal", target: Number(filled.amount || 0), saved: 0, deadline: p.draft.deadline || "" };
          setSavings(prev => [g, ...safe(prev)]);
          notify("Savings goal created by agent.");
          setPendingAction(null);
          return `Done. Added "${g.title}" with target ${money.format(g.target)}.`;
        }
        if (p.type === "category") {
          const id = slug(filled.name || p.draft.name || "category");
          setCategories(prev => [...safe(prev), { id, name: filled.name || p.draft.name, type: p.draft.type || "expense", color: p.draft.color || "#3B6D11" }]);
          notify("Category created by agent.");
          setPendingAction(null);
          return `Done. Created category ${filled.name}.`;
        }
      } else {
        const q = p.missing.includes("amount") && p.missing.includes("category") ? "What amount and category should I use?" : p.missing.includes("amount") ? "What amount should I use?" : "Which category should I use?";
        setPendingAction({ ...p, draft: filled, missing: p.missing });
        return q;
      }
    }

    if (lower.includes("budget")) {
      const category = findCategory(categories, text, "expense");
      const b = { id: crypto.randomUUID(), category, limit: amount || 10000 };
      setBudgets(prev => [b, ...safe(prev).filter(x => x.category !== category)]);
      notify("Budget created by agent.");
      return `Done. Set ${categoryName(categories, category)} budget to ${money.format(b.limit)}.`;
    }
    if (lower.includes("saving") || lower.includes("goal")) {
      const title = text.match(/(?:for|called|goal)\s+([a-zA-Z ]+)/i)?.[1]?.trim() || "New savings goal";
      const endOfYear = `${new Date().getFullYear()}-12-31`;
      const g = { id: crypto.randomUUID(), title, target: amount || 50000, saved: 0, deadline: endOfYear };
      setSavings(prev => [g, ...safe(prev)]);
      notify("Savings goal created by agent.");
      return `Done. Added "${g.title}" with target ${money.format(g.target)}.`;
    }
    if (lower.includes("recurring") || lower.includes("monthly") || lower.includes("subscription")) {
      const type = /(income|salary|retainer)/i.test(text) ? "income" : "expense";
      const category = findCategory(categories, text, type);
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1, 1);
      const nextDate = nextMonth.toISOString().slice(0, 10);
      const r = { id: crypto.randomUUID(),
        title: text.replace(/\d+/g,"").replace(/recurring|monthly|subscription|add|expense|income/gi,"").trim() || "Recurring item",
        amount: amount || 1000, type, category, cadence: "Monthly", nextDate };
      setRecurring(prev => [r, ...safe(prev)]);
      notify("Recurring item created by agent.");
      return `Done. Added ${r.title} as monthly ${type} for ${money.format(r.amount)}.`;
    }
    
    if (/\b(create|add|i want to create|i want to add)\b/.test(lower)) {
      if (/transaction|expense|income|transaction\b/.test(lower)) {
        const missing = [];
        if (!amount) missing.push("amount");
        const type = /income/.test(lower) ? "income" : "expense";
        const category = findCategory(categories, text, type);
        if (!category) missing.push("category");
        const draft = { type };
        if (missing.length === 0) {
          const title = text
            .replace(/\d+/g, "")
            .replace(/\b(create|add|i want to|a|an|transaction|expense|income|rs|inr|rupees)\b/gi, "")
            .trim() || `${categoryName(categories, category)} ${type}`;
          const t = { id: crypto.randomUUID(), title, amount, type, category, date: today, note: "Added by AI agent" };
          setTransactions(prev => [t, ...safe(prev)]);
          notify("Transaction created by agent.");
          return `Done. Added ${t.title} as ${type} for ${money.format(amount)}.`;
        } else {
          setPendingAction({ type: "transaction", missing, draft: { ...draft, amount, category } });
          return "Sure — what amount and category should I use for this transaction?";
        }
      }
      if (/recurring|monthly|subscription/.test(lower)) {
        const missing = [];
        if (!amount) missing.push("amount");
        const draft = { type: /(income|salary)/i.test(lower) ? "income" : "expense", cadence: "Monthly" };
        setPendingAction({ type: "recurring", missing, draft });
        return "Okay — what's the amount, category, and title for the recurring item?";
      }
      if (/saving|savings|goal/.test(lower)) {
        const missing = [];
        if (!amount) missing.push("amount");
        setPendingAction({ type: "savings", missing, draft: {} });
        return "Got it — what's the goal name and target amount?";
      }
      if (/category/.test(lower)) {
        const name = text.match(/(?:category|called|named)\s+([A-Za-z ]{2,})/)?.[1]?.trim();
        const missing = name ? [] : ["name"];
        setPendingAction({ type: "category", missing, draft: { name, type: /income/.test(lower) ? "income" : "expense" } });
        return missing.length ? "What should the category be called?" : `I'll create the category ${name}. Any color?`;
      }
    }
    if (amount && /(add|spent|paid|bought|expense|income|earned|received|salary|transaction)/i.test(text)) {
      const type = /(income|earned|received|salary|credit|freelance)/i.test(text) ? "income" : "expense";
      const category = findCategory(categories, text, type);
      const t = { id: crypto.randomUUID(),
        title: text.replace(/\d+/g,"").replace(/add|spent|paid|bought|expense|income|transaction|rs|inr|rupees/gi,"").trim()
               || `${categoryName(categories, category)} ${type}`,
        amount, type, category, date: today, note: "Added by AI agent" };
      setTransactions(prev => [t, ...safe(prev)]);
      notify("Transaction created by agent.");
      return `Done. Added ${t.title} as ${type} for ${money.format(amount)}.`;
    }
    return null;
  }

  async function submitAgent(e) {
    e.preventDefault();
    if (!agentText.trim()) {
      notify("Type a question for the agent first.", "error");
      return;
    }
    const prompt = agentText.trim();
    setAgentText("");
    setAgentLog(prev => [...prev, { role: "user", text: prompt }]);
    const local = applyAgentAction(prompt);
    if (local) { setAgentLog(prev => [...prev, { role: "assistant", text: local }]); return; }
    setAgentLoading(true);
    const res  = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: prompt, summary: { totals: summary, budgets: budgetRows,
        savings: safe(savings), recurring: safe(recurring), intelligence,
        recentTransactions: safe(transactions).slice(0, 8) } }) });
    const data = await res.json().catch(() => ({}));
    setAgentLog(prev => [...prev, { role: "assistant", text: data.answer || data.error || "Could not answer that yet." }]);
    setAgentLoading(false);
    notify(data.answer ? "Agent replied." : "Agent could not answer.", data.answer ? "success" : "error");
  }

  return {
    transactions, categories, budgets, savings, recurring,
    query, setQuery, setTransactions, setCategories, setBudgets, setSavings, setRecurring,
    intelligence, intelligenceLoading, refreshIntelligence,
    agentText, setAgentText, agentLoading, agentLog,
    transactionForm, setTransactionForm,
    categoryForm,    setCategoryForm,
    budgetForm,      setBudgetForm,
    savingsForm,     setSavingsForm,
    recurringForm,   setRecurringForm,
    loadFinance, markDataLoaded, resetWorkspace,
    summary, trend, budgetRows, topTransactions, filteredTransactions,
    addTransaction, updateTransaction, deleteTransaction,
    addCategory,    updateCategory,    deleteCategory,
    addBudget,      updateBudget,      deleteBudget,
    addSavings,     updateSavings,     deleteSavings,
    addRecurring,   updateRecurring,   deleteRecurring,
    exportPdf, submitAgent,
  };
}


