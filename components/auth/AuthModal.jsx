import { Eye, EyeOff, X, TrendingUp } from "lucide-react";

const modeLabel = {
  register: "Create account",
  forgot:   "Send OTP",
  reset:    "Reset password",
  login:    "Sign in",
};

export function AuthModal({ mode, setMode, form, setForm, message, showPassword, setShowPassword, onClose, onSubmit, loading = false }) {
  const title = modeLabel[mode] || "Sign in";

  return (
    <section className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-md flex items-center justify-center font-sans">
      <form
        onSubmit={onSubmit}
        className="relative w-[380px] max-w-[calc(100vw-2rem)] bg-white rounded-[20px] shadow-[0_20px_60px_rgba(0,0,0,0.14),0_4px_16px_rgba(0,0,0,0.08)] p-7 flex flex-col gap-3.5"
      >
        <button
          type="button" 
          onClick={onClose}
          className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full border border-black/[0.08] bg-[#F7F8F4] cursor-pointer flex items-center justify-center hover:bg-neutral-100 transition-colors focus:outline-none"
        >
          <X size={13} className="text-[#52534E]" />
        </button>

        <div className="flex items-center gap-2 mb-0.5">
          <div className="w-7 h-7 rounded-lg bg-[#3B6D11] flex items-center justify-center">
            <TrendingUp size={13} className="text-white" />
          </div>
          <span className="text-sm font-semibold text-[#18191A]">
            Gro<span className="text-[#3B6D11]">Wise</span>
          </span>
        </div>

        <div>
          <h2 className="text-base font-semibold text-[#18191A] mb-0.5">{title}</h2>
          <p className="text-xs text-[#9A9B94]">
            {mode === "register" ? "Start your finance journey." : mode === "forgot" ? "We'll email you a one-time code." : mode === "reset" ? "Enter the OTP and your new password." : "Welcome back to your dashboard."}
          </p>
        </div>

        <div className="flex flex-col gap-3.5">
          {mode === "register" && (
            <label className="text-[11px] font-medium text-[#52534E] flex flex-col gap-1.5">
              Name
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
                className="w-full text-xs p-[9px_12px] rounded-xl border border-black/15 bg-[#F7F8F4] text-[#18191A] outline-none transition-colors focus:border-[#3B6D11] focus:bg-white font-sans"
              />
            </label>
          )}

          <label className="text-[11px] font-medium text-[#52534E] flex flex-col gap-1.5">
            Email
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full text-xs p-[9px_12px] rounded-xl border border-black/15 bg-[#F7F8F4] text-[#18191A] outline-none transition-colors focus:border-[#3B6D11] focus:bg-white font-sans"
            />
          </label>

          {(mode === "login" || mode === "register") && (
            <label className="text-[11px] font-medium text-[#52534E] flex flex-col gap-1.5">
              Password
              <span className="relative w-full">
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full text-xs p-[9px_12px] pr-9 rounded-xl border border-black/15 bg-[#F7F8F4] text-[#18191A] outline-none transition-colors focus:border-[#3B6D11] focus:bg-white font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 border-none bg-transparent cursor-pointer text-[#9A9B94] hover:text-[#52534E] flex focus:outline-none"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </span>
            </label>
          )}

          {mode === "reset" && (
            <>
              <label className="text-[11px] font-medium text-[#52534E] flex flex-col gap-1.5">
                OTP
                <input 
                  value={form.otp} 
                  onChange={e => setForm({ ...form, otp: e.target.value })} 
                  placeholder="6-digit code" 
                  className="w-full text-xs p-[9px_12px] rounded-xl border border-black/15 bg-[#F7F8F4] text-[#18191A] outline-none transition-colors focus:border-[#3B6D11] focus:bg-white font-sans" 
                />
              </label>
              <label className="text-[11px] font-medium text-[#52534E] flex flex-col gap-1.5">
                New password
                <input 
                  type="password" 
                  value={form.newPassword} 
                  onChange={e => setForm({ ...form, newPassword: e.target.value })} 
                  placeholder="••••••••" 
                  className="w-full text-xs p-[9px_12px] rounded-xl border border-black/15 bg-[#F7F8F4] text-[#18191A] outline-none transition-colors focus:border-[#3B6D11] focus:bg-white font-sans" 
                />
              </label>
            </>
          )}
        </div>

        {message && (
          <div className="text-xs text-[#3B6D11] bg-[#EAF3DE] border border-[#C0DD97] rounded-lg p-[8px_12px] mt-1">
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full p-2.5 rounded-xl border-none bg-[#3B6D11] text-white text-xs font-medium cursor-pointer mt-1 hover:bg-[#2f570e] transition-colors focus:outline-none active:scale-[0.99] duration-100"
        >
          {loading ? "Please wait..." : mode === "forgot" ? "Send OTP" : mode === "reset" ? "Update password" : title}
        </button>

        <div className="flex justify-center gap-1 flex-wrap mt-1">
          {[["login", "Sign in"], ["register", "Register"], ["forgot", "Forgot password"]].map(([m, label]) => {
            const isActive = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`text-[11px] p-[2px_6px] rounded-md bg-transparent border-none cursor-pointer transition-all focus:outline-none font-sans ${
                  isActive 
                    ? "font-semibold text-[#3B6D11] bg-[#EAF3DE]" 
                    : "font-normal text-[#9A9B94] hover:text-[#18191A]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </form>
    </section>
  );
}
