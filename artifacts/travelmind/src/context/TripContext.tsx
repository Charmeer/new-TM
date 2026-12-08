import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { getTrip } from "@/services/api";

export interface TripForm {
  city: string;
  country: string;
  travel_start_date: string;
  travel_end_date: string;
  traveler_type: string;
  family_members: number;
  group_size: number;
  known_allergies: string[];
  known_sensitivities: string[];
  transit_waypoints: string[];
  dietary_restrictions: string[];
  cuisine_preferences: string;
  travel_style: string;
  daily_budget: number;
  currency: string;
  budget_tier: string;
  native_language: string;
  phrases_needed: string[];
}

interface PersistedTripState {
  userId: string | null;
  tripId: string | null;
  tripForm: TripForm | null;
}

const TRIP_STORAGE_KEY = "travelmind.trip.v1";

function readPersistedTrip(): PersistedTripState {
  try {
    const raw = window.sessionStorage.getItem(TRIP_STORAGE_KEY);
    if (!raw) return { userId: null, tripId: null, tripForm: null };
    const parsed = JSON.parse(raw) as Partial<PersistedTripState>;
    return {
      userId: typeof parsed.userId === "string" ? parsed.userId : null,
      tripId: typeof parsed.tripId === "string" ? parsed.tripId : null,
      tripForm: parsed.tripForm ?? null,
    };
  } catch {
    return { userId: null, tripId: null, tripForm: null };
  }
}

function writePersistedTrip(state: PersistedTripState): void {
  try {
    if (!state.tripId) {
      window.sessionStorage.removeItem(TRIP_STORAGE_KEY);
      return;
    }
    window.sessionStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

interface TripContextType {
  userId: string | null;
  tripId: string | null;
  tripForm: TripForm | null;
  setSession: (userId: string, tripId: string, form: TripForm) => void;
  clearSession: () => void;
}

const TripContext = createContext<TripContextType | undefined>(undefined);

export function TripProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => readPersistedTrip(), []);
  const [userId, setUserId] = useState<string | null>(initial.userId);
  const [tripId, setTripId] = useState<string | null>(initial.tripId);
  const [tripForm, setTripForm] = useState<TripForm | null>(initial.tripForm);

  useEffect(() => {
    if (!tripId || tripForm) return;
    let active = true;
    getTrip(tripId)
      .then((row) => {
        if (!active || !row) return;
        const hydratedForm: TripForm = {
          city: row.city ?? "",
          country: row.country ?? "",
          travel_start_date: row.date_from ?? "",
          travel_end_date: row.date_to ?? "",
          traveler_type: row.traveler_type ?? "solo",
          family_members: row.family_members ?? 0,
          group_size: row.group_size ?? 1,
          known_allergies: row.known_allergies ?? [],
          known_sensitivities: row.known_sensitivities ?? [],
          transit_waypoints: row.transit_waypoints ?? [],
          dietary_restrictions: row.dietary_restrictions ?? [],
          cuisine_preferences: row.cuisine_preferences ?? "all",
          travel_style: row.travel_style ?? "general",
          daily_budget: row.daily_budget ?? 3000,
          currency: row.currency ?? "INR",
          budget_tier: row.budget_tier ?? "mid_range",
          native_language: row.native_language ?? "English",
          phrases_needed: row.phrases_needed ?? [],
        };
        setTripForm(hydratedForm);
        writePersistedTrip({ userId: row.user_id ?? userId, tripId, tripForm: hydratedForm });
      })
      .catch(() => {
        // Ignore rehydration errors; dashboard empty state handles missing trips
      });
    return () => {
      active = false;
    };
  }, [tripId, tripForm, userId]);

  const setSession = useCallback((uId: string, tId: string, form: TripForm) => {
    setUserId(uId);
    setTripId(tId);
    setTripForm(form);
    writePersistedTrip({ userId: uId, tripId: tId, tripForm: form });
  }, []);

  const clearSession = useCallback(() => {
    setUserId(null);
    setTripId(null);
    setTripForm(null);
    writePersistedTrip({ userId: null, tripId: null, tripForm: null });
  }, []);

  const value = useMemo(
    () => ({ userId, tripId, tripForm, setSession, clearSession }),
    [userId, tripId, tripForm, setSession, clearSession],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip() {
  const context = useContext(TripContext);
  if (!context) throw new Error("useTrip must be used within a TripProvider");
  return context;
}
