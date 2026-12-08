import { AgentPage } from "@/components/AgentPage";
import { fetchBudget } from "@/services/api";
import { Wallet, TrendingDown, Star, CreditCard, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const feasibilityColors: Record<string, string> = {
  comfortable: "bg-[#4C9DB0]/20 text-[#163E48] border-[#4C9DB0]",
  tight: "bg-[#FFEBAF] text-[#163E48] border-[#1F4F5B]/50",
  over_budget: "bg-[#1F4F5B] text-[#FFEBAF] border-[#163E48]",
};

function BudgetDisplay({ data }: { data: any }) {
  const d = data?.budget_analysis ?? data ?? {};
  const summary = d.trip_summary ?? {};
  const adequacy = d.minimum_budget_assessment ?? null;
  const daily = d.daily_breakdown ?? {};
  const total = d.total_trip_estimate ?? {};
  const activities = d.recommended_activities ?? d.suggested_activities ?? d._metadata?.suggested_activities ?? [];
  const accommodation = d.accommodation_recommendations ?? [];
  const moneySaving = d.money_saving_hacks ?? d.money_saving_tips ?? d.budget_hacks ?? [];
  const hiddenCosts = d.hidden_costs_warning ?? d.hidden_costs ?? [];
  const paymentTips = d.atm_and_payment_tips ?? d.payment_tips;
  const freeThings = d.free_things_to_do ?? [];
  const studentDiscounts = d.student_discounts ?? [];
  const currency = d.currency_symbol ?? d.currency ?? d._metadata?.currency ?? "";

  return (
    <div className="space-y-5">
      {d.destination && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-display font-bold text-lg text-[#163E48] dashboard-subheading">{d.destination}</span>
          {currency && <Badge variant="outline" className="text-xs border-[#1F4F5B]/45 bg-[#FFF8E0]">{currency}</Badge>}
        </div>
      )}

      {adequacy && (
        <Card className={`border-[1.5px] rounded-2xl ${adequacy.is_adequate === false ? "border-[#163E48] bg-[#1F4F5B] text-[#FFEBAF]" : "border-[#1F4F5B] bg-[#4C9DB0]/20 text-[#163E48]"}`}>
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-display font-bold text-base">
                {adequacy.is_adequate === false
                  ? "Budget Not Adequate for This Destination"
                  : `Budget Adequacy: ${String(adequacy.adequacy_status ?? "adequate").replace(/_/g, " ").toUpperCase()}`}
              </span>
              <Badge className={adequacy.is_adequate === false ? "bg-[#FFEBAF] text-[#163E48]" : "bg-[#1F4F5B] text-[#FFEBAF]"}>
                Min {adequacy.minimum_daily_budget_local}/day (~${adequacy.minimum_daily_budget_usd})
              </Badge>
            </div>
            {adequacy.adequacy_message && (
              <p className={`text-sm leading-relaxed ${adequacy.is_adequate === false ? "text-[#FFF8E0]" : "text-[#163E48]"}`}>
                {adequacy.adequacy_message}
              </p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs pt-1">
              <div className="p-2.5 rounded-xl bg-[#FFF8E0] text-[#163E48] border border-[#1F4F5B]/30">
                <div className="font-note text-[#2A5C69]">Your Daily</div>
                <div className="font-bold text-sm tabular-nums">{adequacy.user_daily_budget_local}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FFF8E0] text-[#163E48] border border-[#1F4F5B]/30">
                <div className="font-note text-[#2A5C69]">Destination Min/Day</div>
                <div className="font-bold text-sm tabular-nums">{adequacy.minimum_daily_budget_local}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FFF8E0] text-[#163E48] border border-[#1F4F5B]/30">
                <div className="font-note text-[#2A5C69]">Min Total Trip</div>
                <div className="font-bold text-sm tabular-nums">{adequacy.minimum_total_budget_local}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FFF8E0] text-[#163E48] border border-[#1F4F5B]/30">
                <div className="font-note text-[#2A5C69]">Daily Shortfall</div>
                <div className="font-bold text-sm tabular-nums">{adequacy.shortfall_per_day_local}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {Object.keys(summary).length > 0 && (
        <Card className="bg-[#4C9DB0]/20 border-[1.5px] border-[#1F4F5B] shadow-[3px_3px_0_#1F4F5B] rounded-2xl">
          <CardContent className="p-5">
            <div className="flex flex-wrap gap-2.5 items-center mb-4">
              {summary.budget_feasibility && (
                <span className={`px-3 py-1 rounded-full border text-xs font-bold capitalize ${feasibilityColors[summary.budget_feasibility] ?? "bg-[#FFF3CC] text-[#163E48] border-[#4C9DB0]/55"}`}>
                  {summary.budget_feasibility.replace("_", " ")}
                </span>
              )}
              {summary.budget_tier && (
                <Badge variant="outline" className="capitalize border-[#1F4F5B]/45 bg-[#FFF8E0]">
                  {summary.budget_tier.replace("_", " ")}
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              {summary.total_days && (
                <div className="text-center p-3 bg-[#FFF8E0] border border-[#1F4F5B]/30 rounded-xl">
                  <div className="font-display text-2xl font-extrabold text-[#163E48] tabular-nums">{summary.total_days}</div>
                  <div className="font-note text-xs text-[#2A5C69]">Days</div>
                </div>
              )}
              {summary.daily_budget_local && (
                <div className="text-center p-3 bg-[#FFF8E0] border border-[#1F4F5B]/30 rounded-xl">
                  <div className="font-display text-lg font-extrabold text-[#1F4F5B] tabular-nums">{summary.daily_budget_local}</div>
                  <div className="font-note text-xs text-[#2A5C69]">Per Day</div>
                </div>
              )}
              {summary.total_budget_local && (
                <div className="text-center p-3 bg-[#FFF8E0] border border-[#1F4F5B]/30 rounded-xl col-span-2">
                  <div className="font-display text-lg font-extrabold text-[#163E48] tabular-nums">{summary.total_budget_local}</div>
                  <div className="font-note text-xs text-[#2A5C69]">Total Budget</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {Object.keys(daily).length > 0 && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-2 flex-row items-center gap-2">
            <Wallet className="w-4 h-4 text-[#4C9DB0]" />
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Daily Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {Object.entries(daily).map(([key, val]) => {
                const label = key.replace(/_local|_usd/, "").replace(/_/g, " ");
                const isTotal = key.includes("total");
                return (
                  <div key={key} className={`flex justify-between items-center py-2 ${isTotal ? "border-t-2 border-[#1F4F5B]/35 font-bold" : "border-b border-[#4C9DB0]/35"} text-sm`}>
                    <span className={`capitalize ${isTotal ? "text-[#163E48]" : "text-[#2A5C69]"}`}>{label}</span>
                    <span className={`tabular-nums ${isTotal ? "text-[#1F4F5B] font-extrabold" : "text-[#163E48] font-medium"}`}>{String(val)}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {Object.keys(total).length > 0 && (
        <Card className="paper-card-soft rounded-2xl bg-[#FFF3CC]">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Total Trip Estimate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5 text-sm">
              {Object.entries(total).map(([key, val]) => (
                <div key={key} className="flex justify-between border-b border-[#4C9DB0]/55 py-1.5 last:border-0">
                  <span className="text-[#2A5C69] capitalize">{key.replace(/_total|_local/, "").replace(/_/g, " ")}</span>
                  <span className="font-semibold text-[#163E48] tabular-nums">{String(val)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {accommodation.length > 0 && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-2 flex-row items-center gap-2">
            <Star className="w-4 h-4 text-[#4C9DB0]" />
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Accommodation Picks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {accommodation.slice(0, 4).map((a: any, i: number) => (
              <div key={i} className="border-b border-[#4C9DB0]/35 pb-3 last:border-0 last:pb-0 text-sm">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="font-bold text-[#163E48]">{a.name ?? a.hotel_name ?? a.property}</p>
                    {a.area && <p className="font-note text-xs text-[#2A5C69]">{a.area}</p>}
                  </div>
                  {(a.price_per_night ?? a.nightly_rate ?? a.price) && (
                    <span className="font-note text-xs font-bold bg-[#FFEBAF]/65 border border-[#4C9DB0]/55 px-2.5 py-0.5 rounded-full tabular-nums">
                      {a.price_per_night ?? a.nightly_rate ?? a.price}/night
                    </span>
                  )}
                </div>
                {a.why_recommended && <p className="text-[#2A5C69] text-xs mt-1">{a.why_recommended}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {activities.length > 0 && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-2 flex-row items-center gap-2">
            <Star className="w-4 h-4 text-[#4C9DB0]" />
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Recommended Activities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {activities.slice(0, 6).map((a: any, i: number) => (
              <div key={i} className="flex items-start justify-between gap-2 border-b border-[#4C9DB0]/35 pb-2.5 last:border-0 last:pb-0 text-sm">
                <div className="flex-1">
                  <p className="font-semibold text-[#163E48]">{a.name ?? a.activity ?? String(a)}</p>
                  {a.description && <p className="text-xs text-[#2A5C69] mt-0.5">{a.description}</p>}
                </div>
                {(a.cost ?? a.estimated_cost) && (
                  <span className="font-note text-xs font-bold bg-[#FFEBAF]/65 border border-[#4C9DB0]/55 px-2.5 py-0.5 rounded-full shrink-0 tabular-nums">
                    {a.cost ?? a.estimated_cost}
                  </span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {moneySaving.length > 0 && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-2 flex-row items-center gap-2">
            <TrendingDown className="w-4 h-4 text-[#1F4F5B]" />
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Money-Saving Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {moneySaving.map((tip: any, i: number) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#163E48]">
                  <span className="text-[#1F4F5B] font-bold mt-0.5">✓</span>
                  <span>{typeof tip === "string" ? tip : tip.tip ?? JSON.stringify(tip)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {hiddenCosts.length > 0 && (
        <Card className="border-[1.5px] border-[#1F4F5B] bg-[#4C9DB0]/15 rounded-2xl">
          <CardHeader className="pb-2 flex-row items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#1F4F5B]" />
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Hidden Costs</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {hiddenCosts.map((cost: any, i: number) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#163E48]">
                  <span className="text-[#1F4F5B] font-bold mt-0.5">•</span>
                  <span>{typeof cost === "string" ? cost : cost.cost ?? cost.item ?? JSON.stringify(cost)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {freeThings.length > 0 && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Free Things To Do</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            {freeThings.map((item: any, i: number) => (
              <div key={i} className="border-b border-[#4C9DB0]/35 pb-2 last:border-0 last:pb-0">
                <p className="font-semibold text-[#163E48]">{item.activity ?? item.name ?? String(item)}</p>
                {item.location && <p className="font-note text-xs text-[#2A5C69]">{item.location}{item.best_time ? ` · ${item.best_time}` : ""}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {studentDiscounts.length > 0 && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Student Discounts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {studentDiscounts.map((s: any, i: number) => (
              <div key={i} className="border-b border-[#4C9DB0]/35 pb-2 last:border-0 last:pb-0">
                <p className="font-semibold text-[#163E48]">{s.place} — <span className="text-[#1F4F5B]">{s.discount}</span></p>
                {s.how_to_get && <p className="text-xs text-[#2A5C69]">{s.how_to_get}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {(paymentTips || d.emergency_fund_recommendation_local || d.currency_advice) && (
        <Card className="paper-card-soft rounded-2xl">
          <CardHeader className="pb-2 flex-row items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#4C9DB0]" />
            <CardTitle className="font-display text-base font-bold text-[#163E48] dashboard-subheading">Payment & Currency Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[#2A5C69]">
            {paymentTips && <p>{typeof paymentTips === "string" ? paymentTips : JSON.stringify(paymentTips)}</p>}
            {d.emergency_fund_recommendation_local && (
              <p><span className="font-semibold text-[#163E48]">Emergency fund:</span> {d.emergency_fund_recommendation_local}</p>
            )}
            {d.currency_advice && (
              <p><span className="font-semibold text-[#163E48]">Exchange note:</span> {d.currency_advice}</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function AgentBudget() {
  return (
    <AgentPage
      title="Budget Planner"
      description="Daily cost breakdown, accommodation picks, hidden costs, and money-saving tips in local currency."
      icon={Wallet}
      fetchData={fetchBudget}
      formatData={(data) => <BudgetDisplay data={data} />}
    />
  );
}
