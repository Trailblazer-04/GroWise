import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { Bot, CalendarClock, Plus, Sparkles, ArrowRight, TrendingUp, TrendingDown, Wallet, Percent } from "lucide-react";
import { money } from "../../constants/finance";
import { categoryColor, categoryName } from "../../lib/finance/utils";

const featureCards = [
  { title: "Transactions", text: "Track income and expenses with searchable history and PDF analysis.", tab: "transactions", emoji: "💳" },
  { title: "AI entry",     text: "Use chat to add spending, budgets, savings goals, and recurring payments.", tab: null, emoji: "🤖" },
  { title: "Budgets",      text: "Compare category spend against monthly limits as your data grows.", tab: "budgets", emoji: "🗂️" },
  { title: "Savings",      text: "Set targets and monitor progress toward each goal.", tab: "savings", emoji: "🎯" },
  { title: "Recurring",    text: "Keep rent, subscriptions, salary, and retainers visible.", tab: "recurring", emoji: "🔁" },
  { title: "Categories",   text: "Customize income and expense categories with color labels.", tab: "categories", emoji: "🏷️" },
];

function Card({ children, className = "" }) {
  return (
    <div className={`bg-white border border-black/5 rounded-[14px] shadow-[0_1px_3px_rgba(0,0,0,0.06),0_4px_16px_rgba(0,0,0,0.04)] overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

function CardHeader({ title }) {
  return (
    <div className="p-[12px_16px] border-b border-black/5 text-xs font-semibold text-[#52534E] tracking-wide uppercase text-opacity-90">
      {title}
    </div>
  );
}

const metaMap = {
  Income:         { icon: TrendingUp,   bg: "bg-[#EAF3DE]", col: "text-growise-green" },
  Expenses:       { icon: TrendingDown, bg: "bg-[#FCEBEB]", col: "text-[#A32D2D]" },
  Balance:        { icon: Wallet,       bg: "bg-[#E6F1FB]", col: "text-[#185FA5]" },
  "Savings rate": { icon: Percent,      bg: "bg-[#FAEEDA]", col: "text-[#BA7517]" },
};

function MetricTile({ label, value }) {
  const meta = metaMap[label] || { icon: Wallet, bg: "bg-[#EAF3DE]", col: "text-growise-green" };
  const Icon = meta.icon;
  return (
    <div className="bg-white border border-black/5 rounded-[14px] p-[16px_18px] shadow-[0_1px_3px_rgba(0,0,0,0.06),0_4px_16px_rgba(0,0,0,0.04)] flex items-center gap-3">
      <div className={`w-9 h-9 rounded-z-10 rounded-xl ${meta.bg} flex items-center justify-center shrink-0`}>
        <Icon size={16} className={meta.col} />
      </div>
      <div>
        <div className="text-[10px] text-[#9A9B94] mb-0.5 font-medium tracking-wide uppercase">{label}</div>
        <div className={`text-lg font-bold ${meta.col} tracking-tight`}>{value}</div>
      </div>
    </div>
  );
}

export function Dashboard({ summary, trend, budgetRows, savings, recurring, topTransactions, categories, onAsk, setActiveTab }) {
  const hasActivity = summary.income > 0 || summary.expense > 0 || savings.length > 0 || recurring.length > 0 || budgetRows.length > 0;

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-[24px_28px] font-sans text-[#18191A] bg-[#F7F8F4] min-h-screen w-full box-border">

      <section className="bg-growise-green rounded-[18px] p-[24px_28px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#C0DD97] bg-white/12 p-[4px_12px] rounded-full mb-2.5 select-none">
            <Sparkles size={12} /> AI-ready overview
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight mb-1.5 leading-snug">
            {money.format(summary.balance)} available after current expenses
          </h2>
          <p className="text-xs sm:text-sm text-[#C0DD97] leading-relaxed max-w-3xl">
            Cashflow, budgets, savings goals, recurring payments, and top transactions in one unified command center.
          </p>
        </div>
        <button 
          onClick={onAsk} 
          className="flex items-center gap-2 shrink-0 text-xs sm:text-sm font-medium p-[10px_20px] rounded-full border-none bg-white text-growise-green cursor-pointer shadow-sm hover:bg-[#f4f7f0] active:scale-[0.98] transition-all focus:outline-none"
        >
          <Bot size={16} /> Ask agent
        </button>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricTile label="Income"       value={money.format(summary.income)} />
        <MetricTile label="Expenses"     value={money.format(summary.expense)} />
        <MetricTile label="Balance"      value={money.format(summary.balance)} />
        <MetricTile label="Savings rate" value={`${summary.savingsRate}%`} />
      </section>

      {!hasActivity && (
        <Card className="p-[36px_24px] text-center max-w-2xl mx-auto w-full">
          <div className="text-3xl mb-2.5">📊</div>
          <div className="text-sm font-semibold mb-1.5 text-[#18191A]">Your dashboard is ready for real data</div>
          <p className="text-xs text-[#52534E] mb-4.5 max-w-[360px] mx-auto leading-normal">
            Add your first transaction manually or ask the AI agent to extract it from context.
          </p>
          <button 
            onClick={() => setActiveTab("transactions")} 
            className="inline-flex items-center gap-1.5 text-xs font-medium p-[9px_20px] rounded-full border-none bg-growise-green text-white cursor-pointer hover:bg-[#2f570e] active:scale-[0.98] transition-all focus:outline-none"
          >
            <Plus size={15} /> Add first transaction
          </button>
        </Card>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {featureCards.map(({ title, text, tab, emoji }) => (
          <div 
            key={title} 
            className="bg-white border border-black/5 rounded-[14px] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_4px_16px_rgba(0,0,0,0.04)] flex flex-col justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#EAF3DE] flex items-center justify-center text-sm shrink-0 select-none">
                {emoji}
              </div>
              <div className="flex-1">
                <div className="text-xs font-semibold mb-0.5 text-[#18191A]">{title}</div>
                <p className="text-[11px] text-[#52534E] leading-relaxed">{text}</p>
              </div>
            </div>
            <button
              onClick={() => tab ? setActiveTab(tab) : onAsk()}
              className="align-self-end self-end flex items-center gap-1 text-[10px] font-medium p-[4px_12px] rounded-full border border-[#C0DD97] bg-[#EAF3DE] text-growise-green cursor-pointer hover:bg-[#dcedca] transition-all active:scale-[0.97] focus:outline-none"
            >
              {tab ? "Open" : "Ask"} <ArrowRight size={11} className="mt-0.5" />
            </button>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <Card>
          <CardHeader title="Cashflow trend" />
          <div className="p-[16px_12px_12px] w-full">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEBE5" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9A9B94" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#9A9B94" }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => money.format(v)}
                  contentStyle={{ background: "#FFFFFF", border: "0.5px solid rgba(0,0,0,0.08)", borderRadius: 8, fontSize: 11 }}
                />
                <Area dataKey="income"  stroke="#3B6D11" fill="#EAF3DE" strokeWidth={2} dot={false} />
                <Area dataKey="expense" stroke="#A32D2D"   fill="#FCEBEB"   strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Budget usage" />
          <div className="p-[16px_12px_12px] w-full">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={budgetRows} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEBE5" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9A9B94" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#9A9B94" }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => money.format(v)}
                  contentStyle={{ background: "#FFFFFF", border: "0.5px solid rgba(0,0,0,0.08)", borderRadius: 8, fontSize: 11 }}
                />
                <Bar dataKey="spent" fill="#3B6D11" radius={[5, 5, 0, 0]} />
                <Bar dataKey="limit" fill="#E2E4DC" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Savings goals" />
          <div className="p-[12px_16px] flex flex-col gap-2.5">
            {savings.length ? savings.slice(0, 4).map(goal => (
              <div key={goal.id} className="w-full">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[11px] font-medium text-[#18191A]">{goal.title}</span>
                  <span className="text-[10px] text-[#9A9B94]">{money.format(goal.saved)} / {money.format(goal.target)}</span>
                </div>
                <div className="h-1.5 bg-[#F0F1EC] rounded-full overflow-hidden w-full">
                  <div 
                    className="h-full rounded-full bg-growise-green transition-all duration-700 ease-out" 
                    style={{ width: `${Math.min(100, (goal.saved / goal.target) * 100).toFixed(1)}%` }} 
                  />
                </div>
              </div>
            )) : (
              <div className="text-center py-6">
                <div className="text-2xl mb-1.5">🎯</div>
                <div className="text-xs text-[#9A9B94]">No savings goals yet — create one using your assistant.</div>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Top transactions" />
          <div className="py-1">
            {topTransactions.length ? topTransactions.map(item => (
              <div key={item.id} className="flex items-center gap-2.5 p-[9px_16px] border-b border-black/5 last:border-none">
                <div 
                  className="w-2 h-2 rounded-full shrink-0" 
                  style={{ background: categoryColor(categories, item.category) }} 
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-medium text-[#18191A] truncate">{item.title}</div>
                  <div className="text-[10px] text-[#9A9B94] truncate">{categoryName(categories, item.category)}</div>
                </div>
                <div className={`text-xs font-semibold ${item.type === "income" ? "text-growise-green" : "text-growise-red"} shrink-0`}>
                  {item.type === "income" ? "+" : "−"}{money.format(item.amount)}
                </div>
              </div>
            )) : (
              <div className="text-center py-6">
                <div className="text-2xl mb-1.5">💳</div>
                <div className="text-xs text-[#9A9B94]">Your ledger transactions will appear right here.</div>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Expense split" />
          <div className="p-[8px_12px_12px] w-full flex justify-center items-center">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={summary.spentByCategory} dataKey="total" nameKey="name" innerRadius={52} outerRadius={82}>
                  {summary.spentByCategory.map(item => <Cell key={item.id} fill={item.color} />)}
                </Pie>
                <Tooltip
                  formatter={(v) => money.format(v)}
                  contentStyle={{ background: "#FFFFFF", border: "0.5px solid rgba(0,0,0,0.08)", borderRadius: 8, fontSize: 11 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Upcoming recurring" />
          <div className="py-1">
            {recurring.length ? recurring.slice(0, 4).map(item => (
              <div key={item.id} className="flex items-center gap-2.5 p-[9px_16px] border-b border-black/5 last:border-none">
                <div className="w-7 h-7 rounded-lg bg-[#EAF3DE] flex items-center justify-center shrink-0">
                  <CalendarClock size={13} className="text-growise-green" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-medium text-[#18191A] truncate">{item.title}</div>
                  <div className="text-[10px] text-[#9A9B94] truncate">{item.nextDate}</div>
                </div>
                <div className={`text-xs font-semibold ${item.type === "income" ? "text-growise-green" : "text-[#A32D2D]"} shrink-0`}>
                  {item.type === "income" ? "+" : "−"}{money.format(item.amount)}
                </div>
              </div>
            )) : (
              <div className="text-center py-6">
                <div className="text-2xl mb-1.5">🔁</div>
                <div className="text-xs text-[#9A9B94]">Add your recurring bills, schedules, or salary milestones.</div>
              </div>
            )}
          </div>
        </Card>

      </section>
    </div>
  );
}


