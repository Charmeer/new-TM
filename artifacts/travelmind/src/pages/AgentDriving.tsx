import { AgentPage } from "@/components/AgentPage";
import { fetchDriving } from "@/services/api";
import { Car, AlertTriangle, Phone, Wrench, CheckSquare, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const riskColors: Record<string, string> = {
  low: "bg-[#4C9DB0]/20 text-[#163E48] border-[#4C9DB0]",
  moderate: "bg-[#FFEBAF] text-[#163E48] border-[#1F4F5B]/50",
  high: "bg-[#1F4F5B] text-[#FFEBAF] border-[#163E48]",
  extreme: "bg-[#1F4F5B] text-[#FFEBAF] border-[#163E48]",
  critical: "bg-[#1F4F5B] text-[#FFEBAF] border-[#163E48]",
  medium: "bg-[#FFEBAF] text-[#163E48] border-[#1F4F5B]/50",
  excellent: "bg-[#4C9DB0]/20 text-[#163E48] border-[#4C9DB0]",
  good: "bg-[#4C9DB0]/25 text-[#163E48] border-[#1F4F5B]/50",
  poor: "bg-[#1F4F5B] text-[#FFEBAF] border-[#163E48]",
  dangerous: "bg-[#1F4F5B] text-[#FFEBAF] border-[#163E48]",
};

const colorDot: Record<string, string> = {
  green: "bg-[#4C9DB0]",
  yellow: "bg-[#FFEBAF]",
  orange: "bg-[#3F8C9E]",
  red: "bg-[#1F4F5B]",
};

function StatusBadge({ value }: { value: string }) {
  const color = riskColors[value?.toLowerCase?.()] ?? "bg-[#FFF3CC] text-[#163E48] border-[#4C9DB0]/55";
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full border text-xs font-bold capitalize ${color}`}>
      {value}
    </span>
  );
}

function DrivingDisplay({ data }: { data: any }) {
  const d = data?.driving_analysis ?? data ?? {};
  const dailyGuide =
    d.daily_driving_guide?.length > 0
      ? d.daily_driving_guide
      : (d.daily_scores_available ?? []).map((item: any) => {
          const scoreVal = item?.driving_score?.driving_score ?? 50;
          return {
            date: item.date,
            driving_score: scoreVal,
            condition: scoreVal < 20 ? "dangerous" : scoreVal < 40 ? "poor" : scoreVal < 65 ? "moderate" : "good",
            color_code: scoreVal < 25 ? "red" : scoreVal < 50 ? "orange" : scoreVal < 75 ? "yellow" : "green",
            recommendation:
              item?.driving_score?.summary ??
              `Rain ${item?.weather?.rain_mm ?? 0}mm, wind ${item?.weather?.wind_kmh ?? 0} km/h, max ${item?.weather?.temp_max ?? 0}°C.`,
            best_departure_time: item?.weather?.sunrise || undefined,
            active_hazards: [],
          };
        });

  const hasContent = Boolean(
    d.error ||
    d.trip_driving_summary ||
    dailyGuide.length > 0 ||
    d.dangerous_stretches?.length > 0 ||
    d.vehicle_specific_advice ||
    d.driver_checklist?.length > 0 ||
    d.emergency_kit_for_conditions?.length > 0 ||
    d.emergency_contacts?.length > 0 ||
    d.fuel_advisory ||
    d.parking_advisory ||
    d.night_driving_assessment
  );

  return (
    <div className="space-y-5">
      {d.error && (
        <Card className="border-[1.5px] border-[#1F4F5B] bg-[#FFEBAF] rounded-2xl">
          <CardContent className="p-4 text-sm text-[#163E48] space-y-1">
            <p className="font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {d.error}
            </p>
            {d.error_detail && <p className="font-note text-xs text-[#2A5C69]">{String(d.error_detail)}</p>}
          </CardContent>
        </Card>
      )}

      {!hasContent && (
        <Card className="paper-card-soft rounded-2xl">
          <CardContent className="p-5 text-sm text-[#2A5C69]">
            No driving intelligence details were returned for this trip. Try refreshing or check that the destination city and travel dates are valid.
          </CardContent>
        </Card>
      )}

      {(d.trip_driving_summary || d.overall_driving_risk || d._elevation_m !== undefined) && (
        <Card className="bg-[#4C9DB0]/20 border-[1.5px] border-[#1F4F5B] shadow-[3px_3px_0_#1F4F5B] rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-2.5 flex-wrap">
              {d.destination && <span className="font-display font-bold text-[#163E48]">{d.destination}</span>}
              {d.overall_driving_risk && <StatusBadge value={d.overall_driving_risk + " risk"} />}
              {d._terrain_type && (
                <Badge variant="outline" className="text-xs capitalize border-[#1F4F5B]/45 bg-[#FFF8E0]">
                  {d._terrain_type} {d._elevation_m !== undefined ? `(${d._elevation_m}m)` : ""}
                </Badge>
              )}
              {d.should_avoid_self_drive && (
                <Badge className="bg-[#1F4F5B] text-[#FFEBAF] border-[#163E48]">Avoid Self-Drive</Badge>
              )}
            </div>
            {d.trip_driving_summary && (
              <p className="text-sm sm:text-base leading-relaxed text-[#163E48]">{d.trip_driving_summary}</p>
            )}
            {d.avoid_reason && <p className="font-note text-xs text-[#2A5C69] mt-2">{d.avoid_reason}</p>}
          </CardContent>
        </Card>
      )}

      {dailyGuide.length > 0 && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-3 flex-row items-center gap-2">
            <Car className="w-4 h-4 text-[#4C9DB0]" />
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Daily Driving Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:border-l-2 before:border-dashed before:border-[#4C9DB0]/65">
              {dailyGuide.map((day: any, i: number) => (
                <div key={i} className="relative bg-[#FFEBAF]/50 border border-[#4C9DB0]/55 rounded-xl p-4">
                  <div
                    aria-hidden="true"
                    className={`absolute -left-[22px] top-4 w-4 h-4 rounded-full border-[1.5px] border-[#1F4F5B] ${colorDot[day.color_code] ?? "bg-[#FFF3CC]"}`}
                  />
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 font-note text-xs font-bold text-[#1F4F5B]">
                        <Calendar className="w-3.5 h-3.5" />
                        {day.date}
                      </span>
                      {day.condition && <StatusBadge value={day.condition} />}
                    </div>
                    {day.driving_score !== undefined && (
                      <span className="font-note text-xs font-bold text-[#163E48] bg-[#FFF8E0] border border-[#4C9DB0]/55 px-2.5 py-0.5 rounded-full tabular-nums">
                        Score {day.driving_score}
                      </span>
                    )}
                  </div>
                  {(day.best_departure_time || day.max_speed_advisory) && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 font-note text-xs text-[#2A5C69] mb-1">
                      {day.best_departure_time && <span>Best depart: {day.best_departure_time}</span>}
                      {day.max_speed_advisory && <span>Speed: {day.max_speed_advisory}</span>}
                    </div>
                  )}
                  {day.recommendation && <p className="text-sm text-[#2A5C69]">{day.recommendation}</p>}
                  {day.active_hazards?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {day.active_hazards.map((h: string) => (
                        <Badge key={h} variant="outline" className="text-xs border-[#1F4F5B]/45 bg-[#FFF8E0]">{h}</Badge>
                      ))}
                    </div>
                  )}
                  {day.route_specific_warnings?.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs text-[#1F4F5B]">
                      {day.route_specific_warnings.map((w: string, idx: number) => (
                        <li key={idx}>• {w}</li>
                      ))}
                    </ul>
                  )}
                  {day.emergency_stops?.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-[#4C9DB0]/35 text-xs text-[#2A5C69] space-y-1">
                      <span className="font-semibold text-[#163E48]">Emergency stops:</span>
                      {day.emergency_stops.map((stop: any, idx: number) => (
                        <p key={idx}>
                          {stop.location}{stop.distance_from_start_km !== undefined ? ` (${stop.distance_from_start_km} km)` : ""} — {stop.reason}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {d.dangerous_stretches?.length > 0 && (
        <Card className="border-[1.5px] border-[#1F4F5B] bg-[#4C9DB0]/15 rounded-2xl">
          <CardHeader className="pb-2 flex-row items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#1F4F5B]" />
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Dangerous Stretches</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {d.dangerous_stretches.map((s: any, i: number) => (
              <div key={i} className="bg-[#FFF8E0] border border-[#4C9DB0]/55 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-[#163E48]">{s.stretch ?? s.route_name}</span>
                  <StatusBadge value={s.risk_level} />
                  {s.risk_type && (
                    <Badge variant="outline" className="text-xs capitalize border-[#1F4F5B]/45">
                      {s.risk_type.replace(/_/g, " ")}
                    </Badge>
                  )}
                </div>
                {s.advisory && <p className="text-sm text-[#2A5C69]">{s.advisory}</p>}
                {s.alternative_route && (
                  <p className="font-note text-xs text-[#1F4F5B] font-bold">Alternative: {s.alternative_route}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {d.vehicle_specific_advice && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-2 flex-row items-center gap-2">
            <Wrench className="w-4 h-4 text-[#4C9DB0]" />
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Vehicle Advice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#163E48]">{d.vehicle_specific_advice.vehicle_type}</span>
              {d.vehicle_specific_advice.suitability_rating && <StatusBadge value={d.vehicle_specific_advice.suitability_rating} />}
            </div>
            {d.vehicle_specific_advice.specific_tips?.length > 0 && (
              <ul className="space-y-1.5 text-[#2A5C69]">
                {d.vehicle_specific_advice.specific_tips.map((t: string, i: number) => (
                  <li key={i} className="flex items-start gap-2"><span className="text-[#4C9DB0] font-bold mt-0.5">•</span>{t}</li>
                ))}
              </ul>
            )}
            {d.vehicle_specific_advice.modification_suggestions?.length > 0 && (
              <div className="pt-2 border-t border-[#4C9DB0]/35">
                <p className="font-note text-xs font-bold text-[#163E48] mb-1">Recommended prep / modifications:</p>
                <ul className="space-y-1 text-[#2A5C69]">
                  {d.vehicle_specific_advice.modification_suggestions.map((m: string, i: number) => (
                    <li key={i} className="flex items-start gap-2"><span className="text-[#4C9DB0] font-bold mt-0.5">•</span>{m}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {d.driver_checklist?.length > 0 && (
          <Card className="paper-card-soft rounded-2xl">
            <CardHeader className="pb-2 flex-row items-center gap-2">
              <CheckSquare className="w-4 h-4 text-[#4C9DB0]" />
              <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Driver Checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {d.driver_checklist.map((item: string, i: number) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#163E48]">
                    <span className="text-[#4C9DB0] font-bold mt-0.5">☐</span><span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {d.emergency_contacts?.length > 0 && (
          <Card className="paper-card-soft rounded-2xl">
            <CardHeader className="pb-2 flex-row items-center gap-2">
              <Phone className="w-4 h-4 text-[#1F4F5B]" />
              <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Emergency Contacts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {d.emergency_contacts.map((c: any, i: number) => (
                <div key={i} className="text-sm border-b border-[#4C9DB0]/35 pb-2 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#163E48]">{c.service}</span>
                    <span className="font-note font-bold text-[#1F4F5B] tabular-nums">{c.number}</span>
                  </div>
                  {c.when_to_call && <p className="text-xs text-[#2A5C69] mt-0.5">{c.when_to_call}</p>}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {d.emergency_kit_for_conditions?.length > 0 && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Emergency Kit for Conditions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {d.emergency_kit_for_conditions.map((item: string, i: number) => (
                <Badge key={i} variant="outline" className="text-xs border-[#1F4F5B]/45 bg-[#FFF8E0]">{item}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {(d.fuel_advisory || d.parking_advisory || d.night_driving_assessment) && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Additional Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[#2A5C69]">
            {d.fuel_advisory && <p><span className="font-semibold text-[#163E48]">Fuel:</span> {d.fuel_advisory}</p>}
            {d.parking_advisory && <p><span className="font-semibold text-[#163E48]">Parking:</span> {d.parking_advisory}</p>}
            {d.night_driving_assessment && <p><span className="font-semibold text-[#163E48]">Night Driving:</span> {d.night_driving_assessment}</p>}
            {d.best_driving_day && <p><span className="font-semibold text-[#163E48]">Best Day:</span> <span className="font-note">{d.best_driving_day}</span></p>}
            {d.worst_driving_day && <p><span className="font-semibold text-[#163E48]">Worst Day:</span> <span className="font-note">{d.worst_driving_day}</span></p>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function AgentDriving() {
  return (
    <AgentPage
      title="Driving Intelligence"
      description="Daily driving conditions, dangerous stretches, emergency contacts, and road safety for your route."
      icon={Car}
      fetchData={fetchDriving}
      formatData={(data) => <DrivingDisplay data={data} />}
    />
  );
}
