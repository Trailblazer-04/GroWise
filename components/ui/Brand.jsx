export function Brand({ email, large = false }) {
  if (large) {
    return (
      <div className="flex flex-col items-center text-center font-sans">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#3B6D11] text-xl font-bold tracking-tight text-white shadow-sm">
          GW
        </div>
        
        <div className="mt-3 flex flex-col">
          <strong className="text-xl font-black tracking-tight text-[#18191A]">
            GroWise
          </strong>
          <span className="mt-0.5 text-xs text-[#52534E]">
            {email || "Money command center"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 font-sans min-w-0">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#3B6D11] text-sm font-bold tracking-tight text-white">
        GW
      </div>

      <div className="flex flex-col min-w-0 leading-tight">
        <strong className="text-sm font-bold tracking-tight text-[#18191A]">
          GroWise
        </strong>
        <span className="truncate text-[11px] text-[#52534E]">
          {email || "Money command center"}
        </span>
      </div>
    </div>
  );
}