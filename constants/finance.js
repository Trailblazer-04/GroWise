import { CalendarClock, LayoutDashboard, Lightbulb, PiggyBank, Target, Tags, WalletCards, Bell } from "lucide-react";

export const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

export const today = new Date().toISOString().slice(0, 10);

export const tabs = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "insights", label: "Insights", icon: Lightbulb },
  { id: "transactions", label: "Transactions", icon: WalletCards },
  { id: "budgets", label: "Budgets", icon: Target },
  { id: "savings", label: "Savings", icon: PiggyBank },
  { id: "recurring", label: "Recurring", icon: CalendarClock },
  { id: "categories", label: "Categories", icon: Tags },
  { id: "notifications", label: "Notifications", icon: Bell }
];

export const defaultAgentLog = [
  {
    role: "assistant",
    text: "I can add transactions, budgets, savings goals, recurring payments, and compare your expenses for financial insight. Try: Compare this month with last month."
  }
];
