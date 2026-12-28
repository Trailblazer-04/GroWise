import { ObjectId } from "mongodb";
import { getCurrentUser } from "../../../../lib/auth";
import { getDb } from "../../../../lib/db";

const DAY_MS = 24 * 60 * 60 * 1000;

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function categoryName(categories, id) {
  return categories.find((item) => item.id === id)?.name || id || "Uncategorized";
}

function transactionDate(txn) {
  const date = new Date(txn.date);
  return Number.isNaN(date.valueOf()) ? null : startOfDay(date);
}

function expenseTransactions(transactions) {
  return safeArray(transactions)
    .filter((item) => item.type === "expense" && Number(item.amount) > 0)
    .map((item) => ({ ...item, amount: Number(item.amount), parsedDate: transactionDate(item) }))
    .filter((item) => item.parsedDate);
}

function daysBetween(a, b) {
  return Math.max(1, Math.round((startOfDay(a) - startOfDay(b)) / DAY_MS) + 1);
}

function averageDailySpend(expenses) {
  if (!expenses.length) return 0;
  const sorted = [...expenses].sort((a, b) => a.parsedDate - b.parsedDate);
  const total = sorted.reduce((sum, item) => sum + item.amount, 0);
  return total / daysBetween(sorted.at(-1).parsedDate, sorted[0].parsedDate);
}

function monthlyTotals(expenses) {
  const buckets = {};
  expenses.forEach((item) => {
    const key = item.date?.slice(0, 7) || "unknown";
    buckets[key] = (buckets[key] || 0) + item.amount;
  });
  return Object.entries(buckets)
    .map(([month, total]) => ({ month, total }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

function buildForecasts({ transactions, categories, savings }) {
  const expenses = expenseTransactions(transactions);
  const avgDaily = averageDailySpend(expenses);
  const recent30Start = startOfDay(Date.now() - 29 * DAY_MS);
  const recent30 = expenses.filter((item) => item.parsedDate >= recent30Start);
  const recentAvgDaily = recent30.length
    ? recent30.reduce((sum, item) => sum + item.amount, 0) / 30
    : avgDaily;
  const blendedDaily = avgDaily ? (avgDaily * 0.45 + recentAvgDaily * 0.55) : recentAvgDaily;
  const income = safeArray(transactions)
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const expense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const balance = income - expense;
  const savingsSaved = safeArray(savings).reduce((sum, item) => sum + Number(item.saved || 0), 0);
  const savingsTarget = safeArray(savings).reduce((sum, item) => sum + Number(item.target || 0), 0);

  const byCategory = {};
  expenses.forEach((item) => {
    byCategory[item.category || "uncategorized"] ??= [];
    byCategory[item.category || "uncategorized"].push(item);
  });

  const categoryForecasts = Object.entries(byCategory)
    .map(([category, items]) => {
      const daily = averageDailySpend(items);
      const projectedMonth = Math.round(daily * 30);
      return {
        category,
        name: categoryName(categories, category),
        predictedMonth: projectedMonth,
        predictedWeek: Math.round(daily * 7),
        confidence: Math.min(92, 55 + items.length * 4)
      };
    })
    .sort((a, b) => b.predictedMonth - a.predictedMonth)
    .slice(0, 6);

  const nextMonthExpense = Math.round(blendedDaily * 30);
  const cashflowShortage = Math.max(0, nextMonthExpense - Math.max(0, balance));
  const projectedSavings = Math.max(0, Math.round(savingsSaved + Math.max(0, balance - nextMonthExpense) * 0.35));

  return {
    summary: {
      nextWeekExpense: Math.round(blendedDaily * 7),
      nextMonthExpense,
      cashflowShortage,
      projectedSavings,
      savingsGap: Math.max(0, savingsTarget - projectedSavings),
      riskLevel: cashflowShortage > 0 ? "high" : nextMonthExpense > Math.max(1, income * 0.75) ? "medium" : "low",
      confidence: expenses.length >= 30 ? 84 : expenses.length >= 10 ? 69 : 48
    },
    monthlyTrend: monthlyTotals(expenses).slice(-6),
    categoryForecasts
  };
}

function buildAnomalies({ transactions, categories, budgets }) {
  const expenses = expenseTransactions(transactions);
  const anomalies = [];
  const seen = new Map();
  const byCategory = {};

  expenses.forEach((item) => {
    byCategory[item.category || "uncategorized"] ??= [];
    byCategory[item.category || "uncategorized"].push(item);
  });

  expenses.forEach((item) => {
    const key = `${item.title?.toLowerCase() || ""}:${item.amount}:${item.date}`;
    if (seen.has(key)) {
      anomalies.push({
        id: `duplicate-${item.id}`,
        transactionId: item.id,
        severity: "medium",
        score: 0.78,
        title: "Possible duplicate charge",
        message: `${item.title || "This transaction"} matches another transaction on ${item.date}.`,
        reason: "same title, amount, and date"
      });
    }
    seen.set(key, item.id);

    const peers = byCategory[item.category || "uncategorized"] || [];
    const avg = peers.reduce((sum, peer) => sum + peer.amount, 0) / Math.max(1, peers.length);
    if (peers.length >= 3 && item.amount > avg * 2.4 && item.amount > 500) {
      anomalies.push({
        id: `spike-${item.id}`,
        transactionId: item.id,
        severity: item.amount > avg * 4 ? "high" : "medium",
        score: Math.min(0.97, item.amount / Math.max(1, avg * 4)),
        title: "Spending spike detected",
        message: `${item.title || "A transaction"} is ${(item.amount / avg).toFixed(1)}x higher than your usual ${categoryName(categories, item.category)} spend.`,
        reason: "category amount deviation"
      });
    }
  });

  const currentMonth = new Date().toISOString().slice(0, 7);
  safeArray(budgets).forEach((budget) => {
    const spent = expenses
      .filter((item) => item.category === budget.category && item.date?.startsWith(currentMonth))
      .reduce((sum, item) => sum + item.amount, 0);
    const limit = Number(budget.limit || 0);
    if (limit > 0 && spent / limit >= 0.9) {
      anomalies.push({
        id: `budget-${budget.id}`,
        transactionId: null,
        severity: spent > limit ? "high" : "medium",
        score: Math.min(1, spent / limit),
        title: spent > limit ? "Budget exceeded" : "Budget almost used",
        message: `${categoryName(categories, budget.category)} is at ${Math.round((spent / limit) * 100)}% of its budget.`,
        reason: "budget threshold"
      });
    }
  });

  return anomalies.slice(0, 8);
}

function buildInsights({ transactions, categories, budgets, savings, recurring, forecasts, anomalies }) {
  const expenses = expenseTransactions(transactions);
  const insights = [];
  const now = new Date();
  const thisMonth = now.toISOString().slice(0, 7);
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonth = lastMonthDate.toISOString().slice(0, 7);
  const monthTotal = (month) => expenses
    .filter((item) => item.date?.startsWith(month))
    .reduce((sum, item) => sum + item.amount, 0);
  const currentMonthSpend = monthTotal(thisMonth);
  const previousMonthSpend = monthTotal(lastMonth);

  if (previousMonthSpend > 0 && currentMonthSpend > previousMonthSpend * 1.15) {
    const change = Math.round(((currentMonthSpend - previousMonthSpend) / previousMonthSpend) * 100);
    insights.push({
      id: "monthly-overspend",
      type: "overspending",
      priority: "high",
      title: "Monthly spend is climbing",
      message: `You have spent ${change}% more this month compared to last month.`,
      evidence: [`This month: ${Math.round(currentMonthSpend)}`, `Last month: ${Math.round(previousMonthSpend)}`]
    });
  }

  const categoryTotals = {};
  expenses.forEach((item) => {
    categoryTotals[item.category || "uncategorized"] = (categoryTotals[item.category || "uncategorized"] || 0) + item.amount;
  });
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  if (topCategory) {
    insights.push({
      id: "top-category",
      type: "category_trend",
      priority: "medium",
      title: `${categoryName(categories, topCategory[0])} is your largest expense area`,
      message: `This category accounts for your highest tracked spending. A 10% reduction would save about ${Math.round(topCategory[1] * 0.1)}.`,
      evidence: [`Total tracked spend: ${Math.round(topCategory[1])}`]
    });
  }

  if (forecasts.summary.cashflowShortage > 0) {
    insights.push({
      id: "cashflow-risk",
      type: "cashflow",
      priority: "high",
      title: "Possible cashflow shortage ahead",
      message: `Projected next-month expenses may exceed available balance by ${forecasts.summary.cashflowShortage}.`,
      evidence: ["Forecast generated from recent and historical daily spend"]
    });
  }

  const recurringExpense = safeArray(recurring)
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  if (recurringExpense > 0) {
    insights.push({
      id: "subscription-review",
      type: "recurring",
      priority: "medium",
      title: "Recurring payments deserve a review",
      message: `You have ${safeArray(recurring).filter((item) => item.type === "expense").length} recurring expenses totaling ${Math.round(recurringExpense)} per cycle.`,
      evidence: ["Recurring bill management data"]
    });
  }

  const underfundedGoal = safeArray(savings).find((goal) => Number(goal.target || 0) > Number(goal.saved || 0));
  if (underfundedGoal && forecasts.summary.riskLevel !== "high") {
    insights.push({
      id: "savings-suggestion",
      type: "savings",
      priority: "low",
      title: `Boost ${underfundedGoal.title}`,
      message: `If cashflow stays healthy, move part of your surplus toward this goal automatically.`,
      evidence: [`Remaining target: ${Math.max(0, Number(underfundedGoal.target || 0) - Number(underfundedGoal.saved || 0))}`]
    });
  }

  if (anomalies.length) {
    insights.push({
      id: "anomaly-review",
      type: "anomaly",
      priority: "high",
      title: "Review unusual financial activity",
      message: `${anomalies.length} anomaly ${anomalies.length === 1 ? "needs" : "need"} your attention.`,
      evidence: anomalies.slice(0, 3).map((item) => item.title)
    });
  }

  if (!insights.length) {
    insights.push({
      id: "healthy-baseline",
      type: "summary",
      priority: "low",
      title: "Your financial baseline is forming",
      message: "Add more transactions to unlock stronger personalized forecasting and anomaly detection.",
      evidence: ["AI confidence improves as transaction history grows"]
    });
  }

  return insights.slice(0, 8);
}

function buildIntelligence(body) {
  const payload = {
    transactions: safeArray(body.transactions),
    categories: safeArray(body.categories),
    budgets: safeArray(body.budgets),
    savings: safeArray(body.savings),
    recurring: safeArray(body.recurring)
  };
  const forecasts = buildForecasts(payload);
  const anomalies = buildAnomalies(payload);
  const insights = buildInsights({ ...payload, forecasts, anomalies });
  return {
    forecasts,
    anomalies,
    insights,
    generatedAt: new Date().toISOString(),
    engine: {
      mode: "rules-plus-statistical-baseline",
      next: "FastAPI PyTorch LSTM, Isolation Forest, ChromaDB RAG"
    }
  };
}

async function saveIntelligence(db, userId, intelligence) {
  await db.collection("aiIntelligence").updateOne(
    { userId },
    { $set: { ...intelligence, userId, updatedAt: new Date() } },
    { upsert: true }
  );
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  const userId = new ObjectId(String(user._id));
  const financeData = await db.collection("financeData").findOne({ userId });
  const intelligence = buildIntelligence(financeData || {});
  await saveIntelligence(db, userId, intelligence);
  return Response.json(intelligence);
}

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const db = await getDb();
  const userId = new ObjectId(String(user._id));
  const intelligence = buildIntelligence(body || {});
  await saveIntelligence(db, userId, intelligence);
  return Response.json(intelligence);
}
