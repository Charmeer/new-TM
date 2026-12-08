import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useTrip } from "@/context/TripContext";
import { startSession } from "@/services/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, X, Plus, AlertTriangle, Check } from "lucide-react";

const TRAVELER_TYPES = ["solo", "family", "elderly", "student"];
const CUISINE_PREFS = ["all", "local", "street", "fine_dining"];
const BUDGET_TIERS = ["budget", "mid_range", "luxury"];
const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY", "AUD", "CAD"];
const TRAVEL_STYLES = ["general", "adventure", "cultural", "relaxation", "business"];
const COMMON_ALLERGIES = ["Peanuts", "Shellfish", "Dairy", "Gluten", "Eggs", "Soy"];
const COMMON_DIETS = ["Vegetarian", "Vegan", "Halal", "Kosher", "Gluten-Free"];

const COUNTRY_ALIASES: Record<string, string> = {
  america: "United States",
  burma: "Myanmar",
  england: "United Kingdom",
  india: "India",
  japan: "Japan",
  korea: "South Korea",
  "south korea": "South Korea",
  uae: "United Arab Emirates",
  "u.a.e": "United Arab Emirates",
  "united arab emirates": "United Arab Emirates",
  uk: "United Kingdom",
  "u.k": "United Kingdom",
  "united kingdom": "United Kingdom",
  us: "United States",
  "u.s": "United States",
  usa: "United States",
  "u.s.a": "United States",
  "united states": "United States",
  "united states of america": "United States",
};

const CITY_ALIASES: Record<string, string> = {
  rangoon: "Yangon",
};

type DestinationStatus = "idle" | "checking" | "valid" | "invalid";
type DestinationValidation = {
  key: string;
  status: DestinationStatus;
  warning: string | null;
};

type CSSVars = CSSProperties & Record<`--${string}`, string | number>;

const CLOUD_ONE_SRC = "/assets/aistudio/7063e20ed25b1494ebadd68431ccf164_6ebfad98.png";
const CLOUD_TWO_SRC = "/assets/aistudio/02e9729452fa20aa3b9d5178746ed8e4_25d4c314.png";
const COMPASS_SRC = "/assets/aistudio/compass-rose_1ec9e572.png";

const BIRDS: {
  path: string;
  dur: string;
  dl: string;
  rl: string;
  rt: string;
  row: number;
  scale: number;
  flap: string;
}[] = [
  { path: "plan-r1", dur: "46s", dl: "-6s", rl: "12%", rt: "22%", row: 0, scale: 0.75, flap: "0.8s" },
  { path: "plan-l1", dur: "52s", dl: "-20s", rl: "80%", rt: "18%", row: 1, scale: 0.7, flap: "0.9s" },
  { path: "plan-r2", dur: "58s", dl: "-30s", rl: "30%", rt: "38%", row: 2, scale: 0.6, flap: "0.75s" },
  { path: "plan-r3", dur: "40s", dl: "-12s", rl: "60%", rt: "12%", row: 3, scale: 0.8, flap: "0.85s" },
  { path: "plan-r1", dur: "64s", dl: "-40s", rl: "45%", rt: "28%", row: 4, scale: 0.55, flap: "0.7s" },
  { path: "plan-r2", dur: "50s", dl: "-2s", rl: "70%", rt: "40%", row: 5, scale: 0.6, flap: "0.95s" },
  { path: "plan-r3", dur: "70s", dl: "-48s", rl: "22%", rt: "10%", row: 6, scale: 0.5, flap: "0.8s" },
  { path: "plan-l2", dur: "44s", dl: "-26s", rl: "88%", rt: "34%", row: 7, scale: 0.9, flap: "1.0s" },
  { path: "plan-l1", dur: "60s", dl: "-44s", rl: "36%", rt: "24%", row: 8, scale: 0.65, flap: "0.85s" },
  { path: "plan-rb1", dur: "52s", dl: "-10s", rl: "15%", rt: "76%", row: 0, scale: 0.8, flap: "0.8s" },
  { path: "plan-rb2", dur: "44s", dl: "-28s", rl: "60%", rt: "86%", row: 3, scale: 0.85, flap: "0.9s" },
  { path: "plan-lb1", dur: "56s", dl: "-36s", rl: "82%", rt: "78%", row: 1, scale: 0.75, flap: "0.85s" },
  { path: "plan-rb1", dur: "66s", dl: "-50s", rl: "38%", rt: "82%", row: 5, scale: 0.6, flap: "0.75s" },
];

const DUST_MOTES: { x: string; s: string; t: string; d: string }[] = [
  { x: "6%", s: "6px", t: "22s", d: "0s" },
  { x: "14%", s: "4px", t: "30s", d: "-9s" },
  { x: "23%", s: "7px", t: "26s", d: "-4s" },
  { x: "33%", s: "4px", t: "34s", d: "-20s" },
  { x: "44%", s: "6px", t: "24s", d: "-12s" },
  { x: "55%", s: "5px", t: "32s", d: "-2s" },
  { x: "66%", s: "7px", t: "28s", d: "-16s" },
  { x: "77%", s: "4px", t: "25s", d: "-7s" },
  { x: "87%", s: "6px", t: "31s", d: "-22s" },
  { x: "95%", s: "5px", t: "27s", d: "-11s" },
];

const STEPS = [
  {
    label: "Destination",
    title: "Destination",
    subtitle: "Where are you heading and when?",
    cx: 80,
    left: "10.5%",
  },
  {
    label: "Traveler",
    title: "Traveler",
    subtitle: "Tell us about your travel crew",
    cx: 285,
    left: "37.5%",
  },
  {
    label: "Preferences",
    title: "Preferences",
    subtitle: "Your food cravings, sensitivities, and travel pace",
    cx: 490,
    left: "64.5%",
  },
  {
    label: "Budget · Language",
    title: "Budget & Language",
    subtitle: "Daily spend, currency, and phrases worth knowing",
    cx: 695,
    left: "91.4%",
  },
];

const LOADING_MESSAGES = [
  "Shuffling your travel notes into place...",
  "Pinning destinations, weather, and transit legs...",
  "Preparing your 7 specialized TravelMind briefings...",
];

const formatDateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const normalizeLocationValue = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
const normalizeCountryName = (value: string) => {
  const normalized = normalizeLocationValue(value).replace(/\./g, "");
  return COUNTRY_ALIASES[normalized] || value.trim();
};
const normalizeCityName = (value: string) => {
  const normalized = normalizeLocationValue(value);
  return CITY_ALIASES[normalized] || value.trim();
};

const countriesMatch = (left: string, right: string) =>
  normalizeLocationValue(normalizeCountryName(left)) === normalizeLocationValue(normalizeCountryName(right));

const getDestinationKey = (city: string, country: string) =>
  `${normalizeLocationValue(normalizeCityName(city))}|${normalizeLocationValue(normalizeCountryName(country))}`;

function TagInput({
  id,
  label,
  tags,
  onAdd,
  onRemove,
  onPendingChange,
  placeholder,
  suggestions,
  hint,
}: {
  id: string;
  label: string;
  tags: string[];
  onAdd: (v: string) => void;
  onRemove: (v: string) => void;
  onPendingChange?: (v: string) => void;
  placeholder?: string;
  suggestions?: string[];
  hint?: string;
}) {
  const [val, setVal] = useState("");

  const add = (v: string) => {
    const trimmed = v.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onAdd(trimmed);
    }
    setVal("");
    onPendingChange?.("");
  };

  return (
    <div className="plan-fd plan-fd-full">
      <label htmlFor={id} className="plan-label">
        {label}
      </label>
      {suggestions && (
        <div className="flex flex-wrap gap-2 pb-1">
          {suggestions.map((s) => {
            const active = tags.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => (active ? onRemove(s) : add(s))}
                className={`plan-chip ${active ? "is-active" : ""}`}
              >
                {active ? `✓ ${s}` : `+ ${s}`}
              </button>
            );
          })}
        </div>
      )}
      <div className="flex gap-2.5">
        <input
          id={id}
          type="text"
          value={val}
          onChange={(e) => {
            setVal(e.target.value);
            onPendingChange?.(e.target.value);
          }}
          placeholder={placeholder || "Type and press Enter"}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(val);
            }
          }}
          className="plan-input flex-1"
        />
        <button
          type="button"
          aria-label={`Add ${label}`}
          onClick={() => add(val)}
          className="plan-add-btn"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1.5">
          {tags.map((t) => (
            <span key={t} className="plan-tag-pill">
              <span>{t}</span>
              <button
                type="button"
                aria-label={`Remove ${t}`}
                onClick={() => onRemove(t)}
                className="w-6 h-6 rounded-full inline-flex items-center justify-center hover:bg-[#1F4F5B] hover:text-[#FFEBAF] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
      {hint && <p className="plan-hint">{hint}</p>}
    </div>
  );
}

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { setSession } = useTrip();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingPhrase, setPendingPhrase] = useState("");
  const [destinationValidation, setDestinationValidation] = useState<DestinationValidation>({
    key: "",
    status: "idle",
    warning: null,
  });

  const compassRef = useRef<HTMLDivElement | null>(null);
  const compassImgRef = useRef<HTMLImageElement | null>(null);

  const [form, setForm] = useState({
    city: "",
    country: "",
    travel_start_date: "",
    travel_end_date: "",
    traveler_type: "solo",
    family_members: 0,
    group_size: 1,
    known_allergies: [] as string[],
    known_sensitivities: [] as string[],
    transit_waypoints: [] as string[],
    dietary_restrictions: [] as string[],
    cuisine_preferences: "all",
    travel_style: "general",
    daily_budget: 3000,
    currency: "INR",
    budget_tier: "mid_range",
    native_language: "English",
    phrases_needed: [] as string[],
  });

  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);

  // Interactive spring-physics magnetic compass rose
  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      if (compassImgRef.current) {
        compassImgRef.current.style.transform = "none";
      }
      return undefined;
    }

    let th = 215;
    let om = 0;
    let last = performance.now();
    const ptr = { x: 0, y: 0, t: -1e9 };
    const K = 40;
    const C = 3.2;

    const norm = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

    const onPointerMove = (e: PointerEvent) => {
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.t = performance.now();
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || !target.closest || !target.closest(".plan-compass")) return;
      om += (Math.random() < 0.5 ? -1 : 1) * (560 + Math.random() * 360);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);

    let rafId = 0;
    const frame = (now: number) => {
      const el = compassRef.current;
      const img = compassImgRef.current;
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;

      if (el && img) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const age = (now - ptr.t) / 1000;
          const dist = Math.hypot(ptr.x - cx, ptr.y - cy);
          const pull =
            (age < 1.1 ? 1 : Math.max(0, 1 - (age - 1.1) / 1.6)) * Math.min(1, dist / 70);
          const phi = (Math.atan2(ptr.x - cx, -(ptr.y - cy)) * 180) / Math.PI;
          const t = now / 1000;
          const tremble =
            2.4 * Math.sin(t * 1.7) + 1.3 * Math.sin(t * 3.1 + 1.2) + 0.6 * Math.sin(t * 7.3);
          const target = pull * phi + (1 - pull) * tremble;
          const n = 4;
          const h = dt / n;
          for (let i = 0; i < n; i++) {
            om += (K * norm(target - th) - C * om) * h;
            th = norm(th + om * h);
          }
          img.style.transform = `rotate(${th.toFixed(2)}deg)`;
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      setLoadingMessageIndex(0);
      return undefined;
    }
    const id = window.setInterval(() => {
      setLoadingMessageIndex((idx) => (idx + 1) % LOADING_MESSAGES.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [loading]);

  const set = (key: string, value: unknown) => setForm((f) => ({ ...f, [key]: value }));
  const addTag = (key: string) => (v: string) => set(key, [...(form as any)[key], v]);
  const removeTag = (key: string) => (v: string) =>
    set(key, (form as any)[key].filter((t: string) => t !== v));
  const today = formatDateInputValue(new Date());

  const getDateWarning = () => {
    if (form.travel_start_date && form.travel_start_date < today) {
      return "Start date should be today or later --- unless you've invented time travel";
    }

    if (
      form.travel_start_date &&
      form.travel_end_date &&
      form.travel_start_date >= form.travel_end_date
    ) {
      return "Start date must be before the end date.";
    }

    return null;
  };

  const dateWarning = getDateWarning();
  const currentDestinationKey = getDestinationKey(form.city, form.country);
  const destinationStatus =
    !form.city.trim() || !form.country.trim()
      ? "idle"
      : destinationValidation.key === currentDestinationKey
      ? destinationValidation.status
      : "checking";
  const destinationWarning =
    destinationValidation.key === currentDestinationKey ? destinationValidation.warning : null;

  useEffect(() => {
    const city = normalizeCityName(form.city);
    const country = form.country.trim();
    const validationKey = getDestinationKey(city, country);

    if (!city || !country) {
      setDestinationValidation({ key: validationKey, status: "idle", warning: null });
      return undefined;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setDestinationValidation({ key: validationKey, status: "checking", warning: null });

      try {
        const params = new URLSearchParams({
          name: city,
          count: "10",
          language: "en",
          format: "json",
        });
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, {
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("Destination validation failed");

        const data = await res.json();
        const results = Array.isArray(data?.results) ? data.results : [];
        if (!results.length) {
          setDestinationValidation({
            key: validationKey,
            status: "invalid",
            warning: `We could not find a city named ${city}. Please enter a valid destination city.`,
          });
          return;
        }

        const matchingResult = results.find((result: any) =>
          countriesMatch(result?.country || "", country),
        );
        if (matchingResult) {
          setDestinationValidation({ key: validationKey, status: "valid", warning: null });
          return;
        }

        setDestinationValidation({
          key: validationKey,
          status: "invalid",
          warning: "Invalid input. Please enter a valid matching city and country.",
        });
      } catch (err: any) {
        if (err.name === "AbortError") return;
        setDestinationValidation({
          key: validationKey,
          status: "invalid",
          warning: "Could not validate this destination right now. Please check the city and country.",
        });
      }
    }, 500);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [form.city, form.country]);

  const handleSubmit = async () => {
    const warning = getDateWarning() || destinationWarning;
    if (warning) {
      setError(warning);
      return;
    }
    if (destinationStatus !== "valid") {
      setError("Please enter a valid matching city and country before creating the trip.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const trimmedPendingPhrase = pendingPhrase.trim();
      const phrasesNeeded =
        trimmedPendingPhrase && !form.phrases_needed.includes(trimmedPendingPhrase)
          ? [...form.phrases_needed, trimmedPendingPhrase]
          : form.phrases_needed;
      const payload = {
        ...form,
        phrases_needed: phrasesNeeded.length ? phrasesNeeded : null,
      };
      const { user_id, trip_id } = await startSession(payload);
      setSession(user_id, trip_id, { ...form, phrases_needed: phrasesNeeded });
      setLocation("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to create trip session");
    } finally {
      setLoading(false);
    }
  };

  const canNext = () => {
    if (step === 0) {
      return Boolean(
        form.city &&
          form.country &&
          form.travel_start_date &&
          form.travel_end_date &&
          !dateWarning &&
          destinationStatus === "valid",
      );
    }
    if (step === 1) return Boolean(form.traveler_type);
    return true;
  };

  const currentStep = STEPS[step];
  const nextStep = STEPS[step + 1];

  return (
    <div className="plan-pg">
      {/* Enchanted scrapbook atmosphere: painted clouds, flying sprite birds, firefly dust, paper lanterns */}
      <div className="plan-fx" aria-hidden="true">
        <img className="plan-cld plan-cA" src={CLOUD_ONE_SRC} alt="" />
        <img className="plan-cld plan-cB" src={CLOUD_TWO_SRC} alt="" />
        <img className="plan-cld plan-cC" src={CLOUD_ONE_SRC} alt="" />
        <img className="plan-cld plan-cD" src={CLOUD_TWO_SRC} alt="" />
        <img className="plan-cld plan-cE" src={CLOUD_ONE_SRC} alt="" />

        {BIRDS.map((b, idx) => (
          <div
            key={idx}
            className={`plan-bw ${b.path}`}
            style={{ "--dur": b.dur, "--dl": b.dl, "--rl": b.rl, "--rt": b.rt } as CSSVars}
          >
            <div
              className="plan-bd"
              style={{ "--r": b.row, "--k": b.scale, "--fl": b.flap } as CSSVars}
            />
          </div>
        ))}

        <div className="plan-dust">
          {DUST_MOTES.map((m, idx) => (
            <i
              key={idx}
              style={{ "--x": m.x, "--s": m.s, "--t": m.t, "--d": m.d } as CSSVars}
            />
          ))}
        </div>

        <div
          className="plan-ln"
          style={{ "--x": "9%", "--t": "70s", "--d": "-10s" } as CSSVars}
        />
        <div
          className="plan-ln"
          style={
            {
              "--x": "90%",
              "--t": "84s",
              "--d": "-48s",
              width: "26px",
              height: "34px",
            } as CSSVars
          }
        />
      </div>

      {/* Frosted Header */}
      <header className="plan-top">
        <Link href="/" className="plan-logo plan-disp">
          <i>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#163E48"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 22h20M3.7 14.4l-.9-.4 1.4-4.2 4.6 1.2 5.4-6.2 2.8.8-2.3 7 5 1.4c1 .3 1.6 1.3 1.3 2.3-.3 1-1.3 1.6-2.3 1.3z" />
            </svg>
          </i>
          TravelMind
        </Link>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <span className="text-[22px] font-bold text-[#2A5C69] max-w-[180px] truncate">
                {user.name}
              </span>
              <button
                type="button"
                className="plan-login"
                onClick={() => void logout()}
              >
                Log out →
              </button>
            </>
          ) : (
            <button
              type="button"
              className="plan-login"
              onClick={() => setLocation("/auth")}
            >
              Log in →
            </button>
          )}
        </div>
      </header>

      {/* Main Wizard */}
      <main id="main-content" className="plan-main">
        {/* Hero */}
        <section className="plan-hero">
          <div className="plan-eye">Your trip, thought through</div>
          <h1 className="plan-disp">
            Four stops to a
            <br />
            <em>thought-through</em> trip.
          </h1>
          <svg className="plan-ul" viewBox="0 0 640 18" aria-hidden="true">
            <path
              d="M4 12C90 2 160 16 250 8S420 4 500 12 600 6 636 9"
              fill="none"
              stroke="#E2602B"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          <p className="plan-sub">
            Takes ~60 seconds. Every field shapes your 7 AI travel briefings.
          </p>
        </section>

        {/* 4-Stop Wavy Flight-Path Stepper */}
        <div className="plan-st" aria-label="Wizard progress">
          <svg
            viewBox="0 0 760 100"
            role="img"
            aria-label={`Step ${step + 1} of ${STEPS.length}: ${currentStep.title}`}
          >
            <path
              className="plan-march"
              d="M10 45 L80 45 C140 5 220 85 285 45 C345 5 425 85 490 45 C555 5 635 85 695 45 L750 45"
              fill="none"
              stroke="#4C9DB0"
              strokeWidth="2.5"
              strokeDasharray="8 8"
            />

            {STEPS.map((s, i) => {
              const isCurrent = i === step;
              const isDone = i < step;
              const canJump = isDone && !loading;

              return (
                <g
                  key={s.label}
                  onClick={canJump ? () => setStep(i) : undefined}
                  style={{ cursor: canJump ? "pointer" : "default" }}
                >
                  {isCurrent ? (
                    <>
                      <circle className="plan-pulse" cx={s.cx} cy="45" r="26" fill="#4C9DB0" />
                      <circle
                        cx={s.cx}
                        cy="45"
                        r="27"
                        fill="#4C9DB0"
                        stroke="#1F4F5B"
                        strokeWidth="2.5"
                      />
                      <g transform={`translate(${s.cx},45)`}>
                        <path
                          d="M0-14a9 9 0 0 1 9 9c0 7-9 16-9 16s-9-9-9-16a9 9 0 0 1 9-9z"
                          fill="#FFF8E0"
                          stroke="#163E48"
                          strokeWidth="2"
                        />
                        <circle cy="-5" r="3.2" fill="#163E48" />
                      </g>
                    </>
                  ) : isDone ? (
                    <>
                      <circle
                        cx={s.cx}
                        cy="45"
                        r="24"
                        fill="#1F4F5B"
                        stroke="#163E48"
                        strokeWidth="2"
                      />
                      <path
                        d={`M${s.cx - 8} 45 L${s.cx - 2} 51 L${s.cx + 9} 39`}
                        fill="none"
                        stroke="#FFEBAF"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </>
                  ) : (
                    <>
                      <circle
                        cx={s.cx}
                        cy="45"
                        r="24"
                        fill="#FFF8E0"
                        stroke="#4C9DB0"
                        strokeWidth="2"
                      />
                      <text
                        x={s.cx}
                        y="45"
                        dy=".35em"
                        textAnchor="middle"
                        fontFamily="Oswald, sans-serif"
                        fontSize="18"
                        fill="#2A5C69"
                      >
                        {i + 1}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            <g className="plan-plane">
              <path
                d="M-12-7L14 0-12 7-6 0z"
                fill="#FFF8E0"
                stroke="#163E48"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </g>
          </svg>

          <div className="plan-st-labels">
            {STEPS.map((s, i) => {
              const isCurrent = i === step;
              const isDone = i < step;
              const canJump = isDone && !loading;
              return (
                <button
                  key={s.label}
                  type="button"
                  disabled={!canJump}
                  onClick={canJump ? () => setStep(i) : undefined}
                  className={`plan-lb ${isCurrent || isDone ? "on" : ""} ${
                    canJump ? "clickable" : ""
                  }`}
                  style={{ left: s.left }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrapbook Form Card */}
        <div className="plan-wrap">
          <section className="paper-card plan-card" aria-labelledby="plan-step-title">
            {loading ? (
              <div className="py-16 px-8 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-28 h-28 animate-spin [animation-duration:6s]">
                  <img
                    src={COMPASS_SRC}
                    alt=""
                    draggable={false}
                    className="w-full h-full object-contain drop-shadow-[0_5px_5px_rgba(22,62,72,0.28)]"
                  />
                </div>
                <div className="space-y-2 max-w-md">
                  <h2 id="plan-step-title" className="plan-disp text-4xl font-bold text-[#163E48]">
                    Sorting your scrapbook...
                  </h2>
                  <p className="text-[26px] font-bold text-[#1F4F5B]">
                    {LOADING_MESSAGES[loadingMessageIndex]}
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="plan-ch">
                  <small>
                    Step {step + 1} of {STEPS.length}
                  </small>
                  <h2 className="plan-disp" id="plan-step-title">
                    {currentStep.title}
                  </h2>
                  <p>{currentStep.subtitle}</p>
                  <div
                    ref={compassRef}
                    className="plan-compass"
                    aria-hidden="true"
                    title="Click to spin the compass"
                  >
                    <img ref={compassImgRef} src={COMPASS_SRC} alt="" draggable={false} />
                  </div>
                </div>

                <div key={step} className="plan-fg animate-step-enter">
                  {step === 0 && (
                    <>
                      <div className="plan-fd plan-fd--tilt">
                        <label htmlFor="city">City *</label>
                        <input
                          id="city"
                          type="text"
                          placeholder="e.g. Tokyo"
                          value={form.city}
                          onChange={(e) => set("city", e.target.value)}
                          className="plan-input"
                        />
                      </div>

                      <div className="plan-fd plan-fd--tilt">
                        <label htmlFor="country">Country *</label>
                        <input
                          id="country"
                          type="text"
                          placeholder="e.g. Japan"
                          value={form.country}
                          onChange={(e) => set("country", e.target.value)}
                          className="plan-input"
                        />
                      </div>

                      {destinationWarning && (
                        <div role="alert" className="plan-alert plan-fd-full">
                          <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-[#1F4F5B]" />
                          <span>{destinationWarning}</span>
                        </div>
                      )}

                      {destinationStatus === "checking" && (
                        <div className="plan-status plan-fd-full">
                          <Loader2 className="h-5 w-5 animate-spin text-[#4C9DB0]" />
                          <span>Checking city and country on the atlas...</span>
                        </div>
                      )}

                      {destinationStatus === "valid" && (
                        <div className="plan-status is-valid plan-fd-full">
                          <Check className="h-5 w-5 text-[#1F4F5B] stroke-[2.5]" />
                          <span>Destination pinned cleanly.</span>
                        </div>
                      )}

                      <div className="plan-fd plan-fd--tilt">
                        <label htmlFor="sd">Start Date *</label>
                        <input
                          id="sd"
                          type="date"
                          min={today}
                          value={form.travel_start_date}
                          onChange={(e) => set("travel_start_date", e.target.value)}
                          className="plan-input"
                        />
                      </div>

                      <div className="plan-fd plan-fd--tilt">
                        <label htmlFor="ed">End Date *</label>
                        <input
                          id="ed"
                          type="date"
                          min={form.travel_start_date || today}
                          value={form.travel_end_date}
                          onChange={(e) => set("travel_end_date", e.target.value)}
                          className="plan-input"
                        />
                      </div>

                      {dateWarning && (
                        <div role="alert" className="plan-alert plan-fd-full">
                          <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-[#1F4F5B]" />
                          <span>{dateWarning}</span>
                        </div>
                      )}

                      <TagInput
                        id="waypoints"
                        label="Transit Waypoints (optional)"
                        tags={form.transit_waypoints}
                        onAdd={addTag("transit_waypoints")}
                        onRemove={removeTag("transit_waypoints")}
                        placeholder="e.g. Dubai, Singapore"
                        hint="Layovers or road stops you want checked for weather & disruptions."
                      />
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <div className="plan-fd plan-fd-full">
                        <span className="plan-label">Traveler Type *</span>
                        <div className="grid grid-cols-2 gap-3.5 pt-1">
                          {TRAVELER_TYPES.map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => set("traveler_type", t)}
                              className={`plan-choice ${
                                form.traveler_type === t ? "is-active" : ""
                              }`}
                            >
                              {t === "solo" && "Solo"}
                              {t === "family" && "Family"}
                              {t === "elderly" && "Senior"}
                              {t === "student" && "Student"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="plan-fd plan-fd--tilt">
                        <label htmlFor="group_size">Group Size</label>
                        <input
                          id="group_size"
                          type="number"
                          min={1}
                          value={form.group_size}
                          onChange={(e) => set("group_size", parseInt(e.target.value, 10) || 1)}
                          className="plan-input"
                        />
                      </div>

                      {form.traveler_type === "family" && (
                        <div className="plan-fd plan-fd--tilt">
                          <label htmlFor="family_members">Family Members</label>
                          <input
                            id="family_members"
                            type="number"
                            min={0}
                            value={form.family_members}
                            onChange={(e) =>
                              set("family_members", parseInt(e.target.value, 10) || 0)
                            }
                            className="plan-input"
                          />
                        </div>
                      )}
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <div className="plan-fd plan-fd-full">
                        <span className="plan-label">Cuisine Preference</span>
                        <div className="grid grid-cols-2 gap-3.5 pt-1">
                          {CUISINE_PREFS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => set("cuisine_preferences", c)}
                              className={`plan-choice ${
                                form.cuisine_preferences === c ? "is-active" : ""
                              }`}
                            >
                              {c === "fine_dining"
                                ? "Fine Dining"
                                : c.charAt(0).toUpperCase() + c.slice(1)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="plan-fd plan-fd-full">
                        <span className="plan-label">Travel Style</span>
                        <Select
                          value={form.travel_style}
                          onValueChange={(v) => set("travel_style", v)}
                        >
                          <SelectTrigger className="!h-[54px] !rounded-[16px] !border-[1.5px] !border-[#4C9DB0] !bg-[rgba(255,248,225,0.7)] !px-[18px] !text-[24px] !text-[#163E48] font-['Caveat',cursive] focus:!border-[#1F4F5B] focus:!ring-[5px] focus:!ring-[#4C9DB0]/30">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#FFFDF5] border-[1.5px] border-[#1F4F5B] rounded-2xl font-['Caveat',cursive] text-[22px] text-[#163E48]">
                            {TRAVEL_STYLES.map((s) => (
                              <SelectItem
                                key={s}
                                value={s}
                                className="text-[22px] text-[#163E48] focus:bg-[#FFEFC2] focus:text-[#163E48]"
                              >
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <TagInput
                        id="dietary_restrictions"
                        label="Dietary Restrictions"
                        tags={form.dietary_restrictions}
                        onAdd={addTag("dietary_restrictions")}
                        onRemove={removeTag("dietary_restrictions")}
                        placeholder="Add restriction"
                        suggestions={COMMON_DIETS}
                      />

                      <TagInput
                        id="known_allergies"
                        label="Known Allergies"
                        tags={form.known_allergies}
                        onAdd={addTag("known_allergies")}
                        onRemove={removeTag("known_allergies")}
                        placeholder="Add allergy"
                        suggestions={COMMON_ALLERGIES}
                      />

                      <TagInput
                        id="known_sensitivities"
                        label="Known Sensitivities"
                        tags={form.known_sensitivities}
                        onAdd={addTag("known_sensitivities")}
                        onRemove={removeTag("known_sensitivities")}
                        placeholder="e.g. strong spices, loud environments"
                      />
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <div className="plan-fd plan-fd--tilt">
                        <label htmlFor="budget">Daily Budget</label>
                        <input
                          id="budget"
                          type="number"
                          min={0}
                          value={form.daily_budget}
                          onChange={(e) => set("daily_budget", parseFloat(e.target.value) || 0)}
                          className="plan-input tabular-nums"
                        />
                      </div>

                      <div className="plan-fd">
                        <span className="plan-label">Currency</span>
                        <Select
                          value={form.currency}
                          onValueChange={(v) => set("currency", v)}
                        >
                          <SelectTrigger className="!h-[54px] !rounded-[16px] !border-[1.5px] !border-[#4C9DB0] !bg-[rgba(255,248,225,0.7)] !px-[18px] !text-[24px] !text-[#163E48] font-['Caveat',cursive] focus:!border-[#1F4F5B] focus:!ring-[5px] focus:!ring-[#4C9DB0]/30">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#FFFDF5] border-[1.5px] border-[#1F4F5B] rounded-2xl font-['Caveat',cursive] text-[22px] text-[#163E48]">
                            {CURRENCIES.map((c) => (
                              <SelectItem
                                key={c}
                                value={c}
                                className="text-[22px] text-[#163E48] focus:bg-[#FFEFC2] focus:text-[#163E48]"
                              >
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="plan-fd plan-fd-full">
                        <span className="plan-label">Budget Tier</span>
                        <div className="grid grid-cols-3 gap-3.5 pt-1">
                          {BUDGET_TIERS.map((b) => (
                            <button
                              key={b}
                              type="button"
                              onClick={() => set("budget_tier", b)}
                              className={`plan-choice ${form.budget_tier === b ? "is-active" : ""}`}
                            >
                              {b === "mid_range"
                                ? "Mid-Range"
                                : b.charAt(0).toUpperCase() + b.slice(1)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="plan-fd plan-fd--tilt plan-fd-full">
                        <label htmlFor="lang">Native Language</label>
                        <input
                          id="lang"
                          type="text"
                          placeholder="e.g. English, Hindi, Spanish"
                          value={form.native_language}
                          onChange={(e) => set("native_language", e.target.value)}
                          className="plan-input"
                        />
                      </div>

                      <TagInput
                        id="phrases_needed"
                        label="Phrases You Need Help With (optional)"
                        tags={form.phrases_needed}
                        onAdd={addTag("phrases_needed")}
                        onRemove={removeTag("phrases_needed")}
                        onPendingChange={setPendingPhrase}
                        placeholder="e.g. Where is the hospital?"
                        hint="We’ll translate these phonetically so you can actually say them on the street."
                      />
                    </>
                  )}

                  {error && (
                    <div role="alert" className="plan-alert plan-fd-full">
                      <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-[#1F4F5B]" />
                      <span>{error}</span>
                    </div>
                  )}
                </div>

                <div className="plan-cf">
                  <div className="flex items-center gap-4 flex-wrap">
                    {step > 0 && (
                      <button
                        type="button"
                        className="plan-back"
                        onClick={() => {
                          setError(null);
                          setStep((s) => s - 1);
                        }}
                      >
                        ← Back
                      </button>
                    )}
                    <span className="plan-cf-note">
                      {nextStep ? `Next stop: ${nextStep.label}` : "Final stop · 7 AI briefings"}
                    </span>
                  </div>

                  {step < STEPS.length - 1 ? (
                    <button
                      type="button"
                      className="plan-go"
                      disabled={!canNext()}
                      onClick={() => {
                        setError(null);
                        setStep((s) => s + 1);
                      }}
                    >
                      Next stop
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FFEBAF"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
                      </svg>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="plan-go"
                      disabled={loading}
                      onClick={handleSubmit}
                    >
                      Create my trip
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FFEBAF"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
                      </svg>
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
