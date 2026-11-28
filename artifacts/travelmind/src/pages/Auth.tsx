import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { FlowButton } from "@/components/ui/flow-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageFloatingStickers } from "@/components/PageFloatingStickers";
import { AlertCircle, Eye, EyeOff, Lock, Mail, PlaneTakeoff, User, type LucideIcon } from "lucide-react";

type AuthMode = "login" | "signup";

const inputCls =
  "h-10 pl-10 bg-[#FFF8E0] border-[1.5px] border-[#4C9DB0] focus-visible:border-[#1F4F5B] focus-visible:ring-[#4C9DB0]/35 rounded-xl placeholder:text-[#2A5C69]/60";

/** Label + icon + input (+ show/hide toggle for passwords). */
function Field({
  id,
  label,
  icon: Icon,
  secret = false,
  enter = false,
  ...input
}: Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  icon: LucideIcon;
  secret?: boolean;
  /** play the small "slides in" animation (used for fields that appear when switching to Sign up) */
  enter?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className={`space-y-1 ${enter ? "animate-step-enter" : ""}`}>
      <Label htmlFor={id} className="text-xs sm:text-sm font-semibold text-[#163E48]">
        {label}
      </Label>
      <div className="relative">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4C9DB0]"
        />
        <Input
          id={id}
          {...input}
          type={secret ? (show ? "text" : "password") : input.type}
          className={`${inputCls} ${secret ? "pr-10" : ""}`}
        />
        {secret && (
          <button
            type="button"
            aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            onClick={() => setShow((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#2A5C69] hover:text-[#163E48] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4C9DB0]"
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

/** Ink postmark with wavy cancellation lines, pasted over the corner of the photo. */
function PostmarkStamp({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 250 160"
      fill="none"
      stroke="#1F4F5B"
      strokeWidth="2.5"
      strokeLinecap="round"
      className={`pointer-events-none select-none mix-blend-multiply opacity-85 ${className}`}
    >
      <defs>
        <path id="pm-arc" d="M 170 80 m -53 0 a 53 53 0 1 1 106 0 a 53 53 0 1 1 -106 0" />
      </defs>
      <path d="M4 52q12-9 24 0t24 0t24 0t24 0" />
      <path d="M0 76q12-9 24 0t24 0t24 0t24 0t24 0" />
      <path d="M4 100q12-9 24 0t24 0t24 0t24 0" />
      <circle cx="170" cy="80" r="70" />
      <circle cx="170" cy="80" r="62" strokeWidth="1.2" />
      <text fill="#1F4F5B" stroke="none" fontSize="14" letterSpacing="2.5" style={{ fontFamily: "var(--app-font-display)" }}>
        <textPath href="#pm-arc">TRAVELMIND • TRIP LOG • TRAVELMIND • TRIP LOG •</textPath>
      </text>
      <PlaneTakeoff x="146" y="56" width="48" height="48" strokeWidth={1.7} />
    </svg>
  );
}

export default function Auth() {
  const [, setLocation] = useLocation();
  const { login, signup } = useAuth();

  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFormError(null);
  };

  const validateClient = (): string | null => {
    const trimmedEmail = email.trim();
    if (mode === "signup") {
      if (name.trim().length < 2) {
        return "Please enter your name (at least 2 characters).";
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      return "Please enter a valid email address.";
    }
    if (password.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    if (mode === "signup" && password !== confirmPassword) {
      return "Passwords do not match.";
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErr = validateClient();
    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      if (mode === "login") {
        await login({ email: email.trim(), password });
      } else {
        await signup({
          name: name.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        });
      }
      setLocation("/plan");
    } catch (err: any) {
      setFormError(err?.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen lg:h-dvh lg:overflow-hidden grid lg:grid-cols-12 paper-texture text-[#163E48] overflow-x-clip">
      {/* LEFT: the photo, pasted into the scrapbook */}
      <aside className="lg:col-span-7 relative z-10 flex px-5 pt-6 pb-3 sm:px-9 lg:h-full lg:min-h-0 lg:p-8 lg:pr-6">
        <figure className="auth-print relative w-full lg:h-full flex flex-col rounded-sm p-3 pb-0 sm:p-4 sm:pb-0">
          <span aria-hidden="true" className="auth-tape auth-tape--teal left-8 -top-3 -rotate-6" />
          <span aria-hidden="true" className="auth-tape auth-tape--yellow left-[38%] sm:left-1/2 -top-3 rotate-3" />

          <div className="relative flex-1 min-h-[210px] sm:min-h-[300px] lg:min-h-0 overflow-hidden bg-[#1F4F5B]">
            <img
              src="/assets/aistudio/IMG_20250226_071355_bd94df76.jpg"
              alt="Snow-dusted mountain ridge trail with cabins"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </div>

          <figcaption className="flex items-end justify-between gap-6 px-1 py-2.5 sm:py-3.5 shrink-0">
            <p className="font-note text-base sm:text-2xl leading-snug text-[#1F4F5B]">
              Cold wind, hot tea, zero signal.
            </p>
            <p className="hidden sm:block font-note text-sm text-[#2A5C69] text-right leading-snug">
              Your next one starts here.
            </p>
          </figcaption>

          <PostmarkStamp className="absolute -top-4 -right-2 w-36 sm:-top-8 sm:-right-5 sm:w-56 rotate-[8deg]" />
        </figure>
      </aside>

      {/* RIGHT: the ticket */}
      <main className="lg:col-span-5 relative z-0 overflow-hidden flex flex-col justify-center px-5 py-6 sm:px-10 lg:h-full lg:min-h-0 lg:py-4 lg:pl-6 lg:pr-10">
        <PageFloatingStickers variant="auth" />
        <div className="relative z-10 w-full max-w-[30rem] mx-auto space-y-3.5">
          <Link href="/" className="inline-flex items-center gap-2.5 font-display text-2xl tracking-wide text-[#163E48]">
            <span className="w-8 h-8 rounded-full bg-[#4C9DB0] border-[1.5px] border-[#1F4F5B] flex items-center justify-center">
              <PlaneTakeoff className="w-4 h-4 text-[#163E48]" />
            </span>
            <span>TRAVELMIND</span>
          </Link>

          <div className="auth-ticket flex flex-col">
            {/* Tabs live on the ticket's header strip */}
            <div className="rounded-t-[1.35rem] bg-[#1F4F5B] p-2.5">
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#163E48]/60"
              >
                {(["login", "signup"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => switchMode(m)}
                    className={`py-1.5 rounded-lg text-sm font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEBAF] ${
                      mode === m
                        ? "bg-[#FFEBAF] text-[#163E48] shadow-[0_2px_0_rgba(0,0,0,0.2)]"
                        : "text-[#FFEBAF]/80 hover:text-[#FFEBAF]"
                    }`}
                  >
                    {m === "login" ? "Log in" : "Sign up"}
                  </button>
                ))}
              </div>
            </div>

            <div className="auth-perf" aria-hidden="true"><i /></div>

            <div className="px-5 sm:px-6 pt-1 pb-4 flex flex-col gap-3.5">
              <div>
                <h2 className="font-display uppercase text-2xl tracking-wide text-[#163E48]">
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </h2>
                <p className="font-note text-sm text-[#2A5C69] mt-1">
                  {mode === "login"
                    ? "Sign in with your email and password."
                    : "Set up an email and password to get started."}
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
                {/* Fixed minimum height on desktop keeps the button, footer, and stub completely stationary */}
                <div className="lg:min-h-[214px] flex flex-col justify-start gap-2.5">
                  {mode === "signup" && (
                    <Field
                      id="auth-name"
                      name="name"
                      label="Name"
                      icon={User}
                      enter
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Alex Rivera"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  )}
                  <Field
                    id="auth-email"
                    name="email"
                    label="Email"
                    icon={Mail}
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <div className={mode === "signup" ? "grid grid-cols-1 sm:grid-cols-2 gap-2.5" : ""}>
                    <Field
                      id="auth-password"
                      name="password"
                      label="Password"
                      icon={Lock}
                      secret
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      required
                      minLength={8}
                      placeholder={mode === "signup" ? "Min. 8 chars" : "At least 8 characters"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    {mode === "signup" && (
                      <Field
                        id="auth-confirm-password"
                        name="confirmPassword"
                        label="Confirm password"
                        icon={Lock}
                        secret
                        enter
                        autoComplete="new-password"
                        required
                        minLength={8}
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    )}
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="animate-step-enter flex items-start gap-2 px-3 py-2 rounded-xl border-[1.5px] border-[#1F4F5B] bg-[#FFEBAF] shadow-[2px_2px_0_#4C9DB0] text-[#163E48] text-xs font-medium"
                    >
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{formError}</span>
                    </div>
                  )}
                </div>

                <FlowButton
                  type="submit"
                  size="md"
                  variant="primary"
                  loading={submitting}
                  disabled={submitting}
                  text={
                    submitting
                      ? mode === "login"
                        ? "Signing in..."
                        : "Creating account..."
                      : mode === "login"
                        ? "Log in"
                        : "Create account"
                  }
                  className="w-full"
                />
              </form>

              <p className="text-center font-note text-sm text-[#2A5C69]">
                {mode === "login" ? "New to TravelMind? " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => switchMode(mode === "login" ? "signup" : "login")}
                  className="font-bold text-[#163E48] underline decoration-[#4C9DB0] decoration-2 underline-offset-4 hover:decoration-[#1F4F5B] cursor-pointer"
                >
                  {mode === "login" ? "Create an account" : "Log in"}
                </button>
              </p>
            </div>

            {/* Tear-off stub */}
            <div className="auth-perf" aria-hidden="true"><i /></div>
            <div className="flex items-center justify-between gap-4 px-5 sm:px-6 pb-4">
              <p className="font-note text-xs sm:text-sm leading-snug text-[#2A5C69] max-w-[13rem]">
                Trips you plan are saved to your account.
              </p>
              <span className="auth-barcode" aria-hidden="true" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
