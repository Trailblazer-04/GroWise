import { Bot, Send, X, Sparkles } from "lucide-react";

const examples = [
  "Add expense 900 food for lunch",
  "Where am I overspending?",
  "Predict next month expenses",
  "Check unusual transactions",
  "Set shopping budget 12000",
];

export function Agent({ open, setOpen, log, loading, text, setText, submit }) {
  return (
    <section className="fixed bottom-6 right-6 z-[200] font-sans">
      {open && (
        <div className="absolute bottom-16 right-0 w-[360px] max-w-[calc(100vw-2rem)] bg-white border border-black/10 rounded-[18px] shadow-[0_8px_32px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.06)] flex flex-col overflow-hidden animate-[agentIn_0.22s_cubic-bezier(0.25,0.8,0.25,1)]">
          <style>{`
            @keyframes agentIn { 
              from { opacity: 0; transform: translateY(10px) scale(0.97); } 
              to { opacity: 1; transform: none; } 
            }
          `}</style>

          <div className="flex items-center justify-between p-4 border-b border-black/10 bg-[#3B6D11]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Sparkles size={15} className="text-white" />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-white tracking-wide">
                  GroWise Agent
                </div>
                <div className="text-[10px] text-[#C0DD97] mt-0.5">
                  Tracks, predicts, and explains money
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-7 h-7 rounded-full border-none bg-white/15 text-white cursor-pointer flex items-center justify-center hover:bg-white/25 transition-colors focus:outline-none"
              title="Close Panel"
            >
              <X size={14} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-[190px] max-h-[280px] bg-[#F7F8F4]">
            {log.length === 0 && (
              <div className="text-center py-6">
                <div className="text-3xl mb-2">🤖</div>
                <div className="text-xs text-[#9A9B94]">
                  Say something or tap an example below.
                </div>
              </div>
            )}

            {log.map((item, i) => (
              <div
                key={`${item.role}-${i}`}
                className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`text-xs leading-relaxed p-[8px_14px] max-w-[82%] shadow-sm ${
                    item.role === "user"
                      ? "rounded-[12px_12px_2px_12px] bg-[#3B6D11] text-white"
                      : "rounded-[12px_12px_12px_2px] bg-white text-[#18191A] border border-black/5"
                  }`}
                >
                  {item.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="text-xs p-[8px_14px] rounded-[12px_12px_12px_2px] bg-white border border-black/10 text-[#9A9B94] italic animate-pulse">
                  Thinking…
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 p-4 border-t border-black/5 bg-white w-full">
            {examples.map((ex) => (
              <button
                key={ex}
                onClick={() => setText(ex)}
                className="text-[11px] p-[4px_8px] rounded-lg border border-[#C0DD97] bg-[#EAF3DE] text-[#3B6D11] font-medium cursor-pointer transition-all duration-150 ease-out hover:bg-[#dcedca] hover:border-[#b2d484] focus:outline-none select-none active:scale-[0.98] whitespace-normal text-center flex items-center justify-center last:col-span-2"
              >
                {ex}
              </button>
            ))}
          </div>

          <form
            onSubmit={submit}
            className="flex items-center gap-2 p-3 border-t border-black/10 bg-white"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask or add something…"
              className="flex-1 text-xs p-[10px_14px] rounded-full border border-black/10 bg-[#F7F8F4] text-[#18191A] outline-none transition-all duration-150 focus:border-[#3B6D11] focus:bg-white"
            />
            <button
              type="submit"
              className="w-9 h-9 rounded-full border-none bg-[#3B6D11] text-white cursor-pointer flex items-center justify-center shrink-0 transition-colors duration-150 hover:bg-[#2f570e] focus:outline-none active:scale-95"
            >
              <Send size={14} className="ml-0.5" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="w-14 h-14 rounded-full border-none bg-[#3B6D11] text-white cursor-pointer flex items-center justify-center shadow-[0_4px_20px_rgba(59,109,17,0.4)] transition-all duration-200 ease-out hover:scale-[1.06] hover:shadow-[0_8px_24px_rgba(59,109,17,0.5)] focus:outline-none"
      >
        <Bot size={24} />
      </button>
    </section>
  );
}
