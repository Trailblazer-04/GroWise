export function Brand({ email, large = false }) {
  if (large) {
    return (
      <div className="flex flex-col items-center text-center font-sans">
        <img src="/logo.png" alt="" />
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
        <img src="/logo.png" alt="" className="h-8 w-8"/>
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