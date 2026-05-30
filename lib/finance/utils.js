import { money } from "../../constants/finance";

export function categoryName(categories, id) {
  if (!id) return "Uncategorized";
  const fallback = String(id)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
  return categories.find((item) => item.id === id)?.name || fallback;
}

export function categoryColor(categories, id) {
  return categories.find((item) => item.id === id)?.color || "#64748b";
}

export function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || crypto.randomUUID();
}

export function amountFrom(text) {
  const match = text.replaceAll(",", "").match(/(?:rs\.?|inr)?\s*(\d{2,9})(?:\s*(?:rs|inr|rupees))?/i);
  return match ? Number(match[1]) : 0;
}

export function findCategory(categories, text, preferredType = "expense") {
  const lower = text.toLowerCase();
  const direct = categories.find((item) => lower.includes(item.name.toLowerCase()) && item.type === preferredType);
  if (direct) return direct.id;

  const hints = [
    ["food", ["food", "grocery", "restaurant", "lunch", "dinner", "coffee"]],
    ["rent", ["rent", "apartment", "house"]],
    ["travel", ["travel", "uber", "metro", "taxi", "flight", "train"]],
    ["shopping", ["shopping", "amazon", "clothes", "headphones", "bought"]],
    ["utilities", ["electricity", "internet", "wifi", "bill", "utility"]],
    ["salary", ["salary", "payroll"]],
    ["freelance", ["freelance", "client", "project"]]
  ];
  const hinted = hints.find(([, words]) => words.some((word) => lower.includes(word)));
  if (hinted && categories.some((item) => item.id === hinted[0])) return hinted[0];
  if (hinted) return hinted[0];
  return categories.find((item) => item.type === preferredType)?.id || categories[0]?.id || "uncategorized";
}

function formatDate(value) {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return value;
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function monthLabel(monthKey) {
  const [year, month] = String(monthKey).split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.valueOf())) return monthKey || "Unknown month";
  return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function summarizeByMonth(transactions) {
  const buckets = {};
  transactions.forEach((item) => {
    const month = item.date?.slice(0, 7) || "unknown";
    buckets[month] ??= { month, income: 0, expense: 0, count: 0 };
    buckets[month][item.type] += Number(item.amount || 0);
    buckets[month].count += 1;
  });
  return Object.values(buckets).sort((a, b) => a.month.localeCompare(b.month));
}

function summarizeCategories(transactions, categories) {
  const totals = {};
  transactions
    .filter((item) => item.type === "expense")
    .forEach((item) => {
      const id = item.category || "uncategorized";
      totals[id] = (totals[id] || 0) + Number(item.amount || 0);
    });
  return Object.entries(totals)
    .map(([id, total]) => ({ id, name: categoryName(categories, id), total }))
    .sort((a, b) => b.total - a.total);
}

function barHtml(value, max, color) {
  const width = max ? Math.max(4, Math.round((value / max) * 100)) : 0;
  return `<div class="bar"><span style="width:${width}%;background:${color}"></span></div>`;
}

export function exportFinancePdf({
  title = "GroWise Financial Analysis",
  rangeLabel = "All available data",
  transactions = [],
  categories = [],
  budgets = [],
  savings = [],
  recurring = [],
  from = "",
  to = "",
} = {}) {
  const scopedTransactions = transactions.filter((item) => {
    if (from && item.date < from) return false;
    if (to && item.date > to) return false;
    return true;
  });
  const months = summarizeByMonth(scopedTransactions);
  const categoryRows = summarizeCategories(scopedTransactions, categories);
  const maxMonth = Math.max(1, ...months.map((item) => Math.max(item.income, item.expense)));
  const maxCategory = Math.max(1, ...categoryRows.map((item) => item.total));
  const income = scopedTransactions.filter((item) => item.type === "income").reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const expense = scopedTransactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const totalSaved = savings.reduce((sum, item) => sum + Number(item.saved || 0), 0);
  const savingsTarget = savings.reduce((sum, item) => sum + Number(item.target || 0), 0);
  const recurringExpense = recurring.filter((item) => item.type === "expense").reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const period = from || to ? `${from ? formatDate(from) : "Start"} to ${to ? formatDate(to) : "Today"}` : rangeLabel;

  const monthlyRows = months.map((item) => {
    const net = item.income - item.expense;
    return `
      <tr>
        <td>${escapeHtml(monthLabel(item.month))}</td>
        <td>${money.format(item.income)}</td>
        <td>${money.format(item.expense)}</td>
        <td class="${net >= 0 ? "positive" : "negative"}">${money.format(net)}</td>
        <td>${item.count}</td>
      </tr>`;
  }).join("");

  const html = `<!doctype html>
<html>
<head>
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4; margin: 16mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Arial, sans-serif; color: #18191A; background: #fff; }
    h1 { margin: 0; font-size: 24px; }
    h2 { margin: 24px 0 10px; font-size: 15px; }
    p { color: #52534E; line-height: 1.5; }
    .muted { color: #72746d; font-size: 11px; }
    .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 18px 0; }
    .tile { border: 1px solid #dedfd8; border-radius: 8px; padding: 12px; }
    .tile span { display: block; color: #72746d; font-size: 10px; text-transform: uppercase; }
    .tile strong { display: block; margin-top: 5px; font-size: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border-bottom: 1px solid #e5e5df; padding: 8px; text-align: left; }
    th { background: #F7F8F4; color: #52534E; text-transform: uppercase; font-size: 9px; }
    .positive { color: #3B6D11; font-weight: 700; }
    .negative { color: #A32D2D; font-weight: 700; }
    .bar { height: 10px; background: #eef0ea; border-radius: 99px; overflow: hidden; }
    .bar span { display: block; height: 100%; border-radius: 99px; }
    .chart-row { display: grid; grid-template-columns: 145px 1fr 90px; gap: 10px; align-items: center; margin: 8px 0; font-size: 11px; }
    .section { break-inside: avoid; }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(title)}</h1>
    <p class="muted">Period: ${escapeHtml(period)} | Generated ${formatDate(new Date().toISOString())}</p>
  </header>

  <section class="summary">
    <div class="tile"><span>Income</span><strong>${money.format(income)}</strong></div>
    <div class="tile"><span>Expenses</span><strong>${money.format(expense)}</strong></div>
    <div class="tile"><span>Balance</span><strong>${money.format(income - expense)}</strong></div>
    <div class="tile"><span>Savings</span><strong>${money.format(totalSaved)} / ${money.format(savingsTarget)}</strong></div>
  </section>

  <section class="section">
    <h2>Month-wise analysis</h2>
    <table>
      <thead><tr><th>Month</th><th>Income</th><th>Expense</th><th>Net</th><th>Transactions</th></tr></thead>
      <tbody>${monthlyRows || `<tr><td colspan="5">No transactions in this range.</td></tr>`}</tbody>
    </table>
  </section>

  <section class="section">
    <h2>Monthly graph</h2>
    ${months.map((item) => `
      <div class="chart-row">
        <strong>${escapeHtml(monthLabel(item.month))}</strong>
        <div>
          ${barHtml(item.income, maxMonth, "#3B6D11")}
          ${barHtml(item.expense, maxMonth, "#A32D2D")}
        </div>
        <span>${money.format(item.income - item.expense)}</span>
      </div>`).join("") || "<p>No chart data available.</p>"}
  </section>

  <section class="section">
    <h2>Expense comparison by category</h2>
    ${categoryRows.map((item) => `
      <div class="chart-row">
        <strong>${escapeHtml(item.name)}</strong>
        ${barHtml(item.total, maxCategory, "#185FA5")}
        <span>${money.format(item.total)}</span>
      </div>`).join("") || "<p>No category expenses in this range.</p>"}
  </section>

  <section class="section">
    <h2>Budgets</h2>
    <table><thead><tr><th>Category</th><th>Limit</th><th>Spent in range</th><th>Status</th></tr></thead><tbody>
      ${budgets.map((budget) => {
        const spent = scopedTransactions.filter((item) => item.type === "expense" && item.category === budget.category).reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const pct = Math.round((spent / Math.max(1, Number(budget.limit || 0))) * 100);
        return `<tr><td>${escapeHtml(categoryName(categories, budget.category))}</td><td>${money.format(budget.limit || 0)}</td><td>${money.format(spent)}</td><td>${pct}% used</td></tr>`;
      }).join("") || `<tr><td colspan="4">No budgets configured.</td></tr>`}
    </tbody></table>
  </section>

  <section class="section">
    <h2>Savings and recurring</h2>
    <p>Savings progress: <strong>${money.format(totalSaved)}</strong> saved toward <strong>${money.format(savingsTarget)}</strong>. Recurring expenses total <strong>${money.format(recurringExpense)}</strong> per cycle.</p>
  </section>
  <script>window.onload = () => setTimeout(() => window.print(), 250);</script>
</body>
</html>`;

  try {
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const printWindow = window.open(url, "_blank", "noopener,noreferrer");
    if (!printWindow) return false;
    printWindow.addEventListener("load", () => setTimeout(() => printWindow.print(), 250));
    return true;
  } catch (e) {
    return false;
  }
}
