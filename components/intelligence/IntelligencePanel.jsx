import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  Sparkles,
  TrendingUp
} from "lucide-react";
import { money } from "../../constants/finance";

function Card({ children, className = "" }) {
  return (
    <div className={`bg-white border border-black/[0.08] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06),0_4px_16px_rgba(0,0,0,0.04)] overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

function CardHeader({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-2 px-4 py-3 border-b border-black/[0.08] text-xs font-bold text-[#18191A]">
      {Icon && <Icon size={14} className="text-growise-green" />}
      {title}
    </div>
  );
}

function Stat({ label, value, tone = "green", icon: Icon }) {
  const toneMap = {
    green: { bg: "bg-[#EAF3DE]", text: "text-growise-green" },
    amber: { bg: "bg-[#FAEEDA]", text: "text-[#BA7517]" },
    red: { bg: "bg-[#FCEBEB]", text: "text-[#A32D2D]" },
  };
  const meta = toneMap[tone] || toneMap.green;
  
  return (
    <Card className="p-4 flex items-center gap-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${meta.bg} ${meta.text}`}>
        {Icon && <Icon size={16} />}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] text-[#9A9B94] font-semibold mb-0.5 uppercase tracking-wider truncate">{label}</div>
        <div className={`text-base font-extrabold tracking-tight truncate ${meta.text}`}>{value}</div>
      </div>
    </Card>
  );
}

function priorityColor(priority) {
  if (priority === "high") return { text: "text-[#A32D2D]", bg: "bg-[#FCEBEB]" };
  if (priority === "medium") return { text: "text-[#BA7517]", bg: "bg-[#FAEEDA]" };
  return { text: "text-growise-green", bg: "bg-[#EAF3DE]" };
}

export function InsightsPanel({ intelligence, loading, onRefresh }) {
  const forecast = intelligence?.forecasts?.summary || {};
  const insights = intelligence?.insights || [];
  
  const hasShortage = (forecast.cashflowShortage || 0) > 0;
  const isConfidenceLow = (forecast.confidence || 0) < 50;

  return (
    <div className="flex flex-col gap-4 p-4 max-w-xl mx-auto bg-[#F7F8F4] text-[#18191A] font-sans antialiased">
      
      <div className="flex items-center justify-between gap-4 px-1">
        <span className="text-xs font-bold text-[#52534E] tracking-tight">AI Financial Status</span>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="p-1.5 text-growise-green hover:bg-black/[0.04] rounded-full transition-colors disabled:opacity-50"
          title="Scan activity"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat 
          label="Next Month Forecast" 
          value={money.format(forecast.nextMonthExpense || 0)} 
          icon={TrendingUp} 
          tone={forecast.riskLevel === "high" ? "red" : "green"} 
        />
        <Stat 
          label="Cashflow Shortage" 
          value={money.format(forecast.cashflowShortage || 0)} 
          icon={hasShortage ? AlertTriangle : CheckCircle2} 
          tone={hasShortage ? "red" : "green"} 
        />
      </div>

      {isConfidenceLow && (
        <div className="bg-[#FAEEDA] border border-[#BA7517]/20 rounded-xl p-3.5 flex gap-2.5 items-start text-xs text-[#BA7517]">
          <HelpCircle size={16} className="shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="font-bold">Tentative Projections:</strong> Forecast is influenced by atypical spending spikes and may fluctuate until standard billing histories stabilize.
          </p>
        </div>
      )}
      <Card>
        <CardHeader icon={Sparkles} title="Smart Observations" />
        <div className="flex flex-col divide-y divide-black/[0.06]">
          {insights.length ? (
            insights.map((item, index) => {
              const tone = priorityColor(item.priority);
              return (
                <div key={item.id || index} className="p-4 flex gap-3 items-start hover:bg-black/[0.01] transition-colors">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-current ${tone.text}`} />
                  <div className="flex-1 space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-[#18191A] truncate">{item.title}</span>
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${tone.bg} ${tone.text}`}>
                        {item.priority || "low"}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#52534E]">{item.message}</p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-8 px-4 text-center space-y-1.5">
              <CheckCircle2 size={22} className="text-growise-green mx-auto opacity-80" />
              <h4 className="text-xs font-bold text-[#18191A]">No Action Required</h4>
              <p className="text-[11px] text-[#9A9B94] max-w-xs mx-auto">Your basic outgoings line up closely with your baseline spending pattern.</p>
            </div>
          )}
        </div>
      </Card>
      
    </div>
  );
}
