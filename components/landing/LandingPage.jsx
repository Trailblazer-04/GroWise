import { useEffect, useRef, useState, useCallback } from "react";
import {
  ArrowRight, Sparkles, Bot, BarChart3, WalletCards,
  Target, TrendingUp, Zap, ChevronRight, Search, Send,
  Receipt, PiggyBank, RefreshCw, Menu, X, Moon, Sun,
  Download
} from "lucide-react";

const APK_DOWNLOAD_URL = process.env.NEXT_PUBLIC_APK_URL || "/app-release.apk";

const SLIDES = [
  { id: "dashboard",    navLabel: "Dashboard",    navIcon: BarChart3,       label: "Dashboard" },
  { id: "ai",           navLabel: "AI Chat",      navIcon: Bot,             label: "AI assistant" },
  { id: "transactions", navLabel: "Transactions", navIcon: Receipt,         label: "Transactions" },
  { id: "budgets",      navLabel: "Budgets",      navIcon: Target,          label: "Budgets" },
  { id: "savings",      navLabel: "Savings",      navIcon: PiggyBank,       label: "Savings goals" },
  { id: "recurring",    navLabel: "Recurring",    navIcon: RefreshCw,       label: "Auto payments" },
];

const FEATURES = [
  { slide: 0, icon: BarChart3,    title: "Live dashboard",    text: "Cashflow, budget health, savings progress, top spending, and upcoming payments — all at a glance." },
  { slide: 1, icon: Bot,          title: "AI assistant",      text: "Type naturally — add expenses, create budgets, set goals, and get financial advice in plain English." },
  { slide: 2, icon: WalletCards, title: "Transactions",      text: "Record income and expenses with categories, dates, notes, search, and PDF analysis." },
  { slide: 3, icon: Target,       title: "Smart budgets",     text: "Set monthly limits per category. Get colour-coded health indicators and overspend alerts." },
  { slide: 4, icon: PiggyBank,    title: "Savings goals",     text: "Named goals with target amounts, monthly contributions, and animated progress bars." },
  { slide: 5, icon: RefreshCw,    title: "Recurring payments", text: "Track subscriptions and bills. See what's due this week and never miss a payment." },
];

function DashboardSlide({ active }) {
  const [filled, setFilled]  = useState(false);
  const [count, setCount]    = useState(0);

  useEffect(() => {
    if (!active) { setFilled(false); setCount(0); return; }
    const t1 = setTimeout(() => setFilled(true), 200);
    let v = 0;
    const target = 24380;
    const tick = () => { v = Math.min(v + 610, target); setCount(v); if (v < target) requestAnimationFrame(tick); };
    const t2 = setTimeout(tick, 100);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [active]);

  const bars = [
    { label: "Food",       w: 72, color: "bg-growise-green", amt: "₹5,400" },
    { label: "Transport", w: 45, color: "bg-[#BA7517]", amt: "₹2,340" },
    { label: "Shopping",  w: 88, color: "bg-[#A32D2D]", amt: "₹8,800" },
    { label: "Health",    w: 33, color: "bg-[#185FA5]", amt: "₹1,650" },
  ];

  return (
    <div className="absolute inset-0 p-[14px_14px_10px] font-sans">
      <div className="absolute top-2 right-2 text-[9px] font-medium uppercase tracking-[0.06em] bg-black/5 color-[#9A9B94] px-[7px] py-[2px] rounded-[10px]">Dashboard</div>
      <div className="mb-3">
        <div className="text-[10px] text-[#9A9B94] mb-0.5">Available balance</div>
        <div className="text-2xl font-semibold text-growise-green tracking-[-0.5px]">
          ₹{count.toLocaleString("en-IN")}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1.5 mb-3">
        {[
          { label: "Income",       val: "₹45,000", col: "text-growise-green" },
          { label: "Spent",        val: "₹20,620", col: "text-[#BA7517]" },
          { label: "Savings rate", val: "28%",     col: "text-growise-green" },
          { label: "Bills due",    val: "₹3,400",  col: "text-[#A32D2D]" },
        ].map(c => (
          <div key={c.label} className="bg-[#F7F8F4] rounded-e p-[7px_9px]">
            <div className="text-[9px] text-[#9A9B94] mb-0.5">{c.label}</div>
            <div className={`text-D font-semibold ${c.col}`}>{c.val}</div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        {bars.map(b => (
          <div key={b.label} className="flex items-center gap-1.5">
            <span className="text-[9px] text-[#9A9B94] w-[52px] text-right shrink-0">{b.label}</span>
            <div className="flex-1 h-1.5 bg-[#F0F1EC] rounded-sm overflow-hidden">
              <div 
                className={`h-full rounded-sm ${b.color} transition-[width] duration-[1100ms] ease-[cubic-bezier(.25,.8,.25,1)]`}
                style={{ width: filled ? `${b.w}%` : "0%" }}
              />
            </div>
            <span className="text-[9px] text-[#9A9B94] w-[34px] shrink-0">{b.amt}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AISlide({ active }) {
  const [visible, setVisible] = useState([]);

  const msgs = [
    { side: "user", text: "Add expense ₹900 food lunch today" },
    { side: "ai",   text: "Done! ₹900 added under Food. Budget is now 62% used." },
    { side: "user", text: "Set a savings goal ₹50k for a laptop" },
    { side: "ai",   text: "Laptop goal created! Save ₹4,167/month for 12 months 🎯" },
  ];

  useEffect(() => {
    if (!active) { setVisible([]); return; }
    msgs.forEach((_, i) => setTimeout(() => setVisible(v => [...v, i]), i * 380 + 80));
  }, [active]);

  return (
    <div className="absolute inset-0 p-[14px_14px_10px] font-sans">
      <div className="absolute top-2 right-2 text-[9px] font-medium uppercase tracking-[0.06em] bg-black/5 color-[#9A9B94] px-[7px] py-[2px] rounded-[10px]">AI assistant</div>
      <div className="flex flex-col gap-1 h-[205px] overflow-hidden">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.side === "user" ? "justify-end" : "justify-start"} transition-all duration-350 ease-out`}
            style={{
              opacity: visible.includes(i) ? 1 : 0,
              transform: visible.includes(i) ? "translateY(0)" : "translateY(6px)"
            }}>
            <div className={`text-[10px] leading-normal p-[5px_9px] mt-3 max-w-[85%] ${
              m.side === "user" 
                ? "rounded-[10px_10px_2px_10px] bg-growise-green text-white" 
                : "rounded-[10px_10px_10px_2px] bg-white text-[#18191A] border border-black/10"
            }`}>{m.text}</div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1.5 bg-white border border-black/10 rounded-full p-[5px_10px] mt-2">
        <span className="text-[10px] text-[#9A9B94] flex-1">Ask anything about your money…</span>
        <div className="w-4 h-4 rounded-full bg-growise-green flex items-center justify-center">
          <Send size={9} className="text-white" />
        </div>
      </div>
    </div>
  );
}

function TransactionsSlide({ active }) {
  const [visible, setVisible] = useState([]);

  const txns = [
    { emoji: "🍜", name: "Lunch — Zomato",    cat: "Food · Today",       amt: "−₹340",    pos: false },
    { emoji: "🚇", name: "Metro card recharge", cat: "Transport · Yesterday", amt: "−₹200", pos: false },
    { emoji: "💰", name: "Salary credit",        cat: "Income · May 1",   amt: "+₹45,000",  pos: true  },
    { emoji: "🛍️", name: "Amazon order",        cat: "Shopping · Apr 30", amt: "−₹1,250",  pos: false },
  ];

  useEffect(() => {
    if (!active) { setVisible([]); return; }
    txns.forEach((_, i) => setTimeout(() => setVisible(v => [...v, i]), i * 110 + 80));
  }, [active]);

  return (
    <div className="absolute inset-0 p-[14px_14px_10px] font-sans">
      <div className="absolute top-2 right-2 text-[9px] font-medium uppercase tracking-[0.06em] bg-black/5 color-[#9A9B94] px-[7px] py-[2px] rounded-[10px]">Transactions</div>
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-[11px] font-medium mt-4">Recent</span>
        <div className="flex items-center gap-1 mt-4 bg-white border border-black/10 rounded-full p-[2px_8px] text-[9px] text-[#9A9B94]">
          <Search size={9} /> Search
        </div>
      </div>
      {txns.map((t, i) => (
        <div key={i} className="flex items-center py-1.5 border-b border-black/[0.06] transition-all duration-300 ease-out"
          style={{
            opacity: visible.includes(i) ? 1 : 0,
            transform: visible.includes(i) ? "translateX(0)" : "translateX(-8px)"
          }}>
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] mr-2 shrink-0 ${t.pos ? "bg-[#EAF3DE]" : "bg-[#F7F8F4]"}`}>{t.emoji}</div>
          <div className="flex-1">
            <div className="text-[10px] font-medium">{t.name}</div>
            <div className="text-[9px] text-[#9A9B94]">{t.cat}</div>
          </div>
          <div className={`text-[10px] font-semibold ${t.pos ? "text-growise-green" : "text-[#A32D2D]"}`}>{t.amt}</div>
        </div>
      ))}
    </div>
  );
}

function BudgetsSlide({ active }) {
  const [filled, setFilled] = useState(false);

  const items = [
    { emoji: "🍜", name: "Food & dining",      used: 3720, total: 6000, pct: 62, color: "bg-growise-green" },
    { emoji: "🚇", name: "Transport",      used: 1800, total: 3000, pct: 60, color: "bg-[#BA7517]" },
    { emoji: "🛍️", name: "Shopping",       used: 4500, total: 5000, pct: 90, color: "bg-[#A32D2D]" },
    { emoji: "💊", name: "Health",          used: 800,  total: 2000, pct: 40, color: "bg-[#185FA5]" },
  ];

  useEffect(() => {
    if (!active) { setFilled(false); return; }
    const t = setTimeout(() => setFilled(true), 160);
    return () => clearTimeout(t);
  }, [active]);

  return (
    <div className="absolute inset-0 p-[14px_14px_10px] font-sans">
      <div className="absolute top-2 right-2 text-[9px] font-medium uppercase tracking-[0.06em] bg-black/5 color-[#9A9B94] px-[7px] py-[2px] rounded-[10px]">Budgets</div>
      <div className="text-[11px] font-medium mb-2.5">May 2026 — budget health</div>
      {items.map(b => (
        <div key={b.name} className="mb-2">
          <div className="flex justify-between mb-1">
            <span className="text-[10px]">{b.emoji} {b.name}</span>
            <span className="text-[9px] text-[#9A9B94]">₹{b.used.toLocaleString()} / ₹{b.total.toLocaleString()}</span>
          </div>
          <div className="h-1 bg-[#F0F1EC] rounded-sm overflow-hidden">
            <div 
              className={`h-full rounded-sm ${b.color} transition-[width] duration-1000 ease-[cubic-bezier(.25,.8,.25,1)]`}
              style={{ width: filled ? `${b.pct}%` : "0%" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function SavingsSlide({ active }) {
  const [visible, setVisible] = useState([]);

  const goals = [
    { emoji: "💻", name: "Laptop",         saved: 34000, target: 50000, pct: 68, color: "bg-growise-green", textCol: "text-growise-green" },
    { emoji: "✈️", name: "Goa trip",        saved: 7000,  target: 20000, pct: 35, color: "bg-[#185FA5]", textCol: "text-[#185FA5]" },
    { emoji: "🚨", name: "Emergency fund", saved: 26000, target: 50000, pct: 52, color: "bg-[#BA7517]", textCol: "text-[#BA7517]" },
  ];

  useEffect(() => {
    if (!active) { setVisible([]); return; }
    goals.forEach((_, i) => setTimeout(() => setVisible(v => [...v, i]), i * 220 + 60));
  }, [active]);

  return (
    <div className="absolute inset-0 p-[14px_14px_10px] font-sans">
      <div className="absolute top-2 right-2 text-[9px] font-medium uppercase tracking-[0.06em] bg-black/5 color-[#9A9B94] px-[7px] py-[2px] rounded-[10px]">Savings goals</div>
      <div className="text-[11px] font-medium mb-2.5">Your savings goals</div>
      {goals.map((g, i) => (
        <div key={g.name} className="bg-white border border-black/[0.08] rounded-xl p-2 mb-1.5 transition-all duration-400 ease-out"
          style={{
            opacity: visible.includes(i) ? 1 : 0,
            transform: visible.includes(i) ? "translateY(0)" : "translateY(8px)"
          }}>
          <div className="flex justify-between items-center mb-1">
            <div className="text-[11px] font-medium">{g.emoji} {g.name}</div>
            <div className={`text-[10px] font-semibold ${g.textCol}`}>{g.pct}%</div>
          </div>
          <div className="h-1 bg-[#F0F1EC] rounded-sm overflow-hidden mb-1">
            <div 
              className={`h-full rounded-sm ${g.color} transition-[width] duration-[1100ms] cubic-bezier(.25,.8,.25,1) delay-100`}
              style={{ width: visible.includes(i) ? `${g.pct}%` : "0%" }}
            />
          </div>
          <div className="flex justify-between text-[9px] text-[#9A9B94]">
            <span>₹{g.saved.toLocaleString("en-IN")} saved</span>
            <span>Goal: ₹{g.target.toLocaleString("en-IN")}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function RecurringSlide({ active }) {
  const [visible, setVisible] = useState([]);

  const items = [
    { emoji: "📺", name: "Netflix",           amt: "₹649",    due: "Due in 2 days",  text: "text-[#BA7517]", bg: "bg-[#FAEEDA]" },
    { emoji: "🎵", name: "Spotify",           amt: "₹119",    due: "Due in 5 days",  text: "text-growise-green", bg: "bg-[#EAF3DE]" },
    { emoji: "🏠", name: "Rent",              amt: "₹12,000", due: "Due in 12 days", text: "text-growise-green", bg: "bg-[#EAF3DE]" },
    { emoji: "⚡", name: "Electricity",  amt: "₹800",    due: "Overdue!",       text: "text-[#A32D2D]", bg: "bg-[#FCEBEB]" },
  ];

  useEffect(() => {
    if (!active) { setVisible([]); return; }
    items.forEach((_, i) => setTimeout(() => setVisible(v => [...v, i]), i * 120 + 80));
  }, [active]);

  return (
    <div className="absolute inset-0 p-[14px_14px_10px] font-sans">
      <div className="absolute top-2 right-2 text-[9px] font-medium uppercase tracking-[0.06em] bg-black/5 color-[#9A9B94] px-[7px] py-[2px] rounded-[10px]">Recurring</div>
      <div className="text-[11px] font-medium mb-2.5">Upcoming payments</div>
      {items.map((r, i) => (
        <div key={r.name} className="flex items-center py-1.5 border-b border-black/[0.06] transition-all duration-300 ease-out"
          style={{
            opacity: visible.includes(i) ? 1 : 0,
            transform: visible.includes(i) ? "translateX(0)" : "translateX(-8px)"
          }}>
          <div className="w-6 h-6 rounded-lg bg-[#F7F8F4] flex items-center justify-center text-xs mr-2 shrink-0">{r.emoji}</div>
          <div className="flex-1">
            <div className="text-[10px] font-medium">{r.name}</div>
            <div className={`text-[9px] ${r.text}`}>{r.due}</div>
          </div>
          <div className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${r.bg} ${r.text}`}>{r.amt}</div>
        </div>
      ))}
    </div>
  );
}

const SlideComponents = [
  DashboardSlide,
  AISlide,
  TransactionsSlide,
  BudgetsSlide,
  SavingsSlide,
  RecurringSlide,
];

function AnimatedPreview({ activeSlide, onDotClick }) {
  return (
    <div className="bg-white border-[4px] border-[#18191A] rounded-[24px] overflow-hidden shadow-xl font-sans w-full max-w-[340px] mx-auto">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-black/[0.07] bg-[#FAFAF8]">
        <div className="flex gap-1.5">
          {["bg-[#E24B4A]", "bg-[#EF9F27]", "bg-[#639922]"].map(c => (
            <span key={c} className={`w-1.5 h-1.5 rounded-full ${c} inline-block`} />
          ))}
        </div>
        <span className="text-[9px] text-[#9A9B94] font-medium">app.growise.in</span>
        <div className="w-5" />
      </div>

      <div className="relative h-[275px] overflow-hidden bg-[#F7F8F4]">
        {SlideComponents.map((Slide, i) => (
          <div key={i} className={`absolute inset-0 transition-all duration-550 cubic-bezier(0.16, 1, 0.3, 1) ${
            activeSlide === i ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-2.5 pointer-events-none"
          }`}>
            <Slide active={activeSlide === i} />
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-1.5 p-[10px_8px] border-t border-black/[0.07] bg-[#FAFAF8]">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => onDotClick(i)} className={`h-1.5 rounded-full p-0 border-none cursor-pointer transition-all duration-300 ${
            activeSlide === i ? "w-4 bg-growise-green" : "w-1.5 bg-black/15"
          }`} />
        ))}
      </div>
    </div>
  );
}

function Navbar({ onLogin, onRegister, activeSlide, onNavFeature, darkMode, toggleDarkMode }) {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <nav className={`sticky top-0 z-50 flex items-center justify-between px-5 md:px-10 h-16 transition-all duration-300 font-sans ${
      scrolled ? "bg-[#F7F8F4]/92 backdrop-blur-md border-b border-black/[0.08]" : "bg-[#F7F8F4] border-b border-transparent"
    }`}>
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-8 h-8 flex items-center justify-center overflow-hidden">
          <img src='/logo.png' />
        </div>
        <span className="text-base font-bold tracking-tight text-[#18191A]">
          Gro<span className="text-growise-green">Wise</span>
        </span>
      </div>

      <div className="hidden lg:flex items-center gap-0.5 mx-auto">
        {SLIDES.map((s, i) => {
          const Icon = s.navIcon;
          const on = activeSlide === i;
          return (
            <button key={s.id} onClick={() => onNavFeature(i)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border-none text-sm cursor-pointer whitespace-nowrap transition-all ${
              on ? "bg-[#EAF3DE] text-growise-green font-medium" : "bg-transparent text-[#52534E] font-normal hover:text-[#18191A]"
            }`}>
              <Icon size={13} />
              {s.navLabel}
            </button>
          );
        })}
      </div>

      <div className="hidden lg:flex items-center gap-2 shrink-0">
        <button onClick={toggleDarkMode} title={darkMode ? "Switch to light mode" : "Switch to dark mode"} className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-[#F7F8F4] text-[#18191A] transition hover:bg-[#EAF3DE]">
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button onClick={onLogin} className="text-sm font-medium px-4 py-2 rounded-full border border-black/12 bg-transparent text-[#18191A] cursor-pointer hover:bg-black/5 transition">
          Sign in
        </button>
        <button onClick={onRegister} className="text-sm font-medium px-4 py-2 rounded-full border-none bg-growise-green text-white cursor-pointer flex items-center gap-1 hover:bg-[#2F570E] transition">
          Get started <ChevronRight size={13} />
        </button>
      </div>

      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="block lg:hidden bg-transparent border-none cursor-pointer text-[#18191A] p-1"
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {isOpen && (
        <div className="absolute top-16 left-0 right-0 bg-[#F7F8F4] border-b border-black/10 p-5 flex flex-col gap-4 shadow-lg lg:hidden z-50">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#9A9B94] uppercase pl-2 mb-1">Explore Workspaces</span>
            {SLIDES.map((s, i) => {
              const Icon = s.navIcon;
              const on = activeSlide === i;
              return (
                <button key={s.id} onClick={() => { onNavFeature(i); setIsOpen(false); }} className={`flex items-center gap-2.5 p-2.5 rounded-xl border-none text-sm text-left cursor-pointer ${
                  on ? "bg-[#EAF3DE] text-growise-green font-medium" : "bg-transparent text-[#18191A]"
                }`}>
                  <Icon size={16} /> {s.navLabel}
                </button>
              );
            })}
          </div>
          <hr className="border-none border-t border-black/[0.08] my-1" />
          <div className="flex gap-2.5">
            <button onClick={toggleDarkMode} className="flex h-11 w-11 items-center justify-center rounded-xl border border-black/10 bg-[#F7F8F4] text-[#18191A] transition hover:bg-[#EAF3DE]">
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={() => { onLogin(); setIsOpen(false); }} className="flex-1 text-sm font-medium p-3 rounded-xl border border-black/12 bg-white cursor-pointer">
              Sign In
            </button>
            <button onClick={() => { onRegister(); setIsOpen(false); }} className="flex-1 text-sm font-medium p-3 rounded-xl border-none bg-growise-green text-white cursor-pointer text-center">
              Get Started
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

export default function LandingPage({ onLogin, onRegister, showAuthModal }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("growise.dark") === "1";
  });
  const [isAndroidBrowser, setIsAndroidBrowser] = useState(false);
  const timerRef = useRef(null);

  const startTimer = useCallback(() => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(
      () => setActiveSlide(s => (s + 1) % SLIDES.length),
      4200
    );
  }, []);

  useEffect(() => {
    const savedDark = typeof window !== "undefined" ? window.localStorage.getItem("growise.dark") === "1" : false;
    setDarkMode(savedDark);
    if (typeof document !== "undefined") {
      if (savedDark) document.documentElement.classList.add("dark-theme");
      else document.documentElement.classList.remove("dark-theme");
    }
    if (typeof navigator !== "undefined") {
      const ua = navigator.userAgent || navigator.vendor || "";
      setIsAndroidBrowser(/android/i.test(ua));
    }
    startTimer();
    return () => clearInterval(timerRef.current);
  }, [startTimer]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("growise.dark", next ? "1" : "0");
      }
      if (typeof document !== "undefined") {
        if (next) document.documentElement.classList.add("dark-theme");
        else document.documentElement.classList.remove("dark-theme");
      }
      return next;
    });
  }, []);

  const goTo = useCallback((n) => {
    setActiveSlide(n);
    startTimer();
  }, [startTimer]);

  return (
    <main className="font-sans bg-[#F7F8F4] min-h-screen text-[#18191A] antialiased">
      
      <Navbar
        onLogin={onLogin}
        onRegister={onRegister}
        activeSlide={activeSlide}
        onNavFeature={goTo}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />

      <section className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-9 lg:gap-12 px-5 sm:px-8 md:px-10 py-8 lg:py-16 items-center max-w-[1140px] mx-auto">
        <div className="text-center lg:text-left max-w-[580px] lg:max-w-none mx-auto">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-growise-green bg-[#EAF3DE] px-3.5 py-1.5 rounded-full mb-5">
            <Sparkles size={12} /> AI-powered finance workspace
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-normal leading-tight tracking-tight mb-4 text-[#18191A]">
            Take control of everyday money with one calm dashboard.
          </h1>

          <p className="text-sm sm:text-base text-[#52534E] leading-relaxed mb-8 max-w-none lg:max-w-[460px]">
            GroWise helps you track spending, plan budgets, build savings goals, manage recurring payments, and get practical AI guidance — no complex spreadsheets needed.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 items-center justify-center lg:justify-start mb-4">
            <button onClick={onRegister} className="flex items-center justify-center gap-1.5 text-sm font-medium h-12 px-6 rounded-full border-none w-full sm:w-auto bg-growise-green text-white cursor-pointer shadow-md shadow-growise-green/15 hover:bg-[#2F570E] transition">
              Start tracking <ArrowRight size={15} />
            </button>
            <a href="#features" className="flex items-center justify-center text-sm font-medium h-12 px-6 rounded-full border border-black/12 w-full sm:w-auto color-[#18191A] no-underline bg-white hover:bg-neutral-50 transition">
              View features
            </a>
            <a href={APK_DOWNLOAD_URL} download target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-sm font-medium h-12 px-6 rounded-full border-none w-full sm:w-auto bg-[#18191A] text-white hover:bg-[#0f1416] transition">
              <Download size={15} /> {isAndroidBrowser ? "Install on Android" : "Download APK"}
            </a>
          </div>
          <div className="text-sm text-[#52534E] max-w-[520px] mx-auto lg:mx-0">
            {isAndroidBrowser ? (
              <span>
                Tap the button to download and install the APK directly on your Android device.
              </span>
            ) : (
              <span>
                If you are on Android, open this page on your phone and tap the button to install the app.
              </span>
            )}
          </div>
        </div>

        <div className="w-full py-2.5">
          <AnimatedPreview activeSlide={activeSlide} onDotClick={goTo} />
        </div>
      </section>

      <div className="block lg:hidden bg-white border-t border-black/[0.08] p-3 sticky bottom-0 z-40 shadow-xl">
        <div className="flex justify-around gap-1 overflow-x-auto no-scrollbar">
          {SLIDES.map((s, i) => {
            const Icon = s.navIcon;
            const on = activeSlide === i;
            return (
              <button key={s.id} onClick={() => goTo(i)} className={`flex flex-col items-center gap-1 bg-transparent border-none text-[10px] min-w-[55px] cursor-pointer transition ${
                on ? "text-growise-green" : "text-[#9A9B94]"
              }`}>
                <div className={`px-3 py-1 rounded-xl transition ${on ? "bg-[#EAF3DE]" : "bg-transparent"}`}>
                  <Icon size={16} />
                </div>
                <span className={on ? "font-semibold" : "font-normal"}>{s.navLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section id="features" className="px-5 sm:px-8 py-10 lg:py-16 max-w-[1140px] mx-auto">
        <div className="text-center mb-9">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-growise-green bg-[#EAF3DE] px-3.5 py-1.5 rounded-full mb-3">
            <Zap size={12} /> Feature set
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-32 font-normal mb-2">
            Everything for a personal finance MVP.
          </h2>
          <p className="text-sm text-[#52534E]">
            Click a card to instantly shift the interactive device showcase above to that feature.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(f => {
            const Icon = f.icon;
            const on = activeSlide === f.slide;
            return (
              <article key={f.title} onClick={() => goTo(f.slide)} className={`rounded-2xl p-5 cursor-pointer transition-all duration-250 ease-out border ${
                on 
                  ? "bg-[#EAF3DE] border-[#C0DD97] -translate-y-0.5 shadow-md shadow-growise-green/5" 
                  : "bg-white border-black/[0.08] translate-y-0 hover:border-black/20"
              }`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 transition ${
                  on ? "bg-growise-green" : "bg-[#F7F8F4]"
                }`}>
                  <Icon size={18} className={on ? "text-white" : "text-[#52534E]"} />
                </div>
                <h3 className={`text-sm font-semibold mb-1.5 ${on ? "text-[#27500A]" : "text-[#18191A]"}`}>{f.title}</h3>
                <p className={`text-[13px] leading-relaxed ${on ? "text-growise-green" : "text-[#52534E]"}`}>{f.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="px-5 sm:px-8 pb-10 lg:pb-16 max-w-[1140px] mx-auto">
        <div className="bg-growise-green rounded-3xl p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl lg:text-28 font-normal text-white mb-2">
              Ready to track smarter?
            </h2>
            <p className="text-sm text-[#C0DD97] leading-relaxed max-w-2xl">
              Sign up and start adding transactions effortlessly — either manually or dynamically by simply chatting with your new AI finance peer.
            </p>
          </div>
          <button onClick={onRegister} className="flex items-center justify-center gap-1.5 text-sm font-semibold h-12 px-7 rounded-full border-none w-full lg:w-auto bg-white text-growise-green cursor-pointer shrink-0 shadow-lg hover:bg-neutral-50 transition">
            Create an account <ArrowRight size={15} />
          </button>
        </div>
      </section>
      
      {showAuthModal}
    </main>
  );
}