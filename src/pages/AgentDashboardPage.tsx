import React, { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, Scale, Sparkles, Truck } from 'lucide-react';
import { RoleSwitcherBar } from '../components/RoleSwitcherBar';
import { formatINR } from '../data/demoData';
import { useWasteStore } from '../store/WasteStoreContext';
import { DemoBooking } from '../types/waste';

export function AgentDashboardPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const {
    state,
    advanceBookingStage,
    updateVerifiedWeights,
    simulateDemoPayout,
  } = useWasteStore();

  const [selectedAgentId, setSelectedAgentId] = useState<string>('all');
  const [weightInputs, setWeightInputs] = useState<Record<string, Record<string, string>>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const visibleBookings = state.bookings.filter((b) => {
    if (b.status === 'Cancelled') return false;
    if (selectedAgentId === 'all') return true;
    return b.assignedAgentId === selectedAgentId;
  });

  useEffect(() => {
    setWeightInputs((prev) => {
      const next = { ...prev };
      for (const b of state.bookings) {
        if (!next[b.id]) {
          const map: Record<string, string> = {};
          for (const item of b.items) {
            map[item.materialId] = String(item.verifiedKg ?? item.estimatedKg);
          }
          next[b.id] = map;
        }
      }
      return next;
    });
  }, [state.bookings]);

  const handleWeightChange = (bookingId: string, materialId: string, value: string) => {
    setWeightInputs((prev) => ({
      ...prev,
      [bookingId]: {
        ...(prev[bookingId] ?? {}),
        [materialId]: value,
      },
    }));
  };

  const handleSaveVerified = (booking: DemoBooking) => {
    const inputs = weightInputs[booking.id] ?? {};
    const parsed: Record<string, number> = {};
    for (const item of booking.items) {
      const num = Number(inputs[item.materialId]);
      if (!Number.isFinite(num) || num <= 0) {
        setNotice(`Please enter a valid positive weight (> 0 kg) for ${item.materialName}.`);
        return;
      }
      parsed[item.materialId] = num;
    }

    const updated = updateVerifiedWeights(booking.id, parsed);
    if (updated) {
      setNotice(
        `Verified weights saved for ${booking.id}. Final demo reward recalculated to ${formatINR(
          updated.verifiedReward ?? updated.estimatedReward
        )}.`
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <RoleSwitcherBar currentRouteRole="agent" onNavigate={onNavigate} />

      <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#111C15]">
            Collection Agent Simulation
          </h1>
          <p className="text-sm text-[#4F6357] mt-1">
            Inspect assigned demo pickups, update simulated progress, enter verified sample weights,
            and compare estimated vs. recalculated payouts.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="agent-filter" className="text-xs font-semibold text-[#4F6357]">
            Filter Agent:
          </label>
          <select
            id="agent-filter"
            value={selectedAgentId}
            onChange={(e) => setSelectedAgentId(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#D4E2D8] bg-white text-sm"
          >
            <option value="all">All Demo Agents</option>
            {state.agents.map((ag) => (
              <option key={ag.id} value={ag.id}>
                {ag.name} ({ag.zone})
              </option>
            ))}
          </select>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="bg-[#ECFDF5] border border-[#6EE7B7] text-[#065F46] rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {visibleBookings.length === 0 ? (
        <div className="bg-white border border-[#DCE7DF] rounded-2xl p-10 text-center">
          <p className="font-semibold text-[#111C15]">No demo bookings match this agent filter.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleBookings.map((booking) => {
            const inputs = weightInputs[booking.id] ?? {};
            const liveVerifiedReward = booking.items.reduce((sum, item) => {
              const mat = state.materials.find((m) => m.id === item.materialId);
              const approvedRate = mat ? mat.ratePerKg : item.rateAtBooking;
              const val = Number(inputs[item.materialId] ?? item.verifiedKg ?? item.estimatedKg);
              const safeKg = Number.isFinite(val) && val > 0 ? val : 0;
              return sum + safeKg * approvedRate;
            }, 0);

            const roundedVerified = Math.round(liveVerifiedReward * 100) / 100;
            const difference = Math.round((roundedVerified - booking.estimatedReward) * 100) / 100;
            const isPaid = booking.status === 'Demo Payout Completed';

            return (
              <article
                key={booking.id}
                className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E8EFEA]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6E61]">
                      <span className="font-mono-tabular font-bold text-[#14532D]">
                        {booking.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#059669]">{booking.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Assigned: {booking.assignedAgentName ?? 'Unassigned (Demo Queue)'}
                      </span>
                    </div>
                    <h2 className="font-display font-bold text-xl text-[#111C15]">
                      {booking.customerName} — {booking.locality}
                    </h2>
                    <p className="text-xs text-[#4F6357] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#059669]" />
                      <span>
                        {booking.pickupAddress}, {booking.locality} {booking.postalCode} · Phone:{' '}
                        {booking.contactNumber}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {!isPaid && (
                      <button
                        type="button"
                        onClick={() => {
                          if (booking.status === 'Reward Calculated') {
                            const res = simulateDemoPayout(booking.id);
                            setNotice(res.message);
                          } else {
                            const res = advanceBookingStage(booking.id);
                            if (res.payoutMessage) setNotice(res.payoutMessage);
                            else if (res.updatedBooking) {
                              setNotice(
                                `${booking.id} moved to ${res.updatedBooking.status}.`
                              );
                            }
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>
                          {booking.status === 'Reward Calculated'
                            ? 'Simulate Demo Payout'
                            : 'Advance Stage'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onNavigate(`/track?id=${booking.id}`)}
                      className="px-3.5 py-2 text-xs font-semibold text-[#14532D] bg-[#F4F8F5] hover:bg-[#E7F0EA] border border-[#DCE7DF] rounded-lg cursor-pointer"
                    >
                      Open Timeline
                    </button>
                  </div>
                </div>

                {/* Weight Verification Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E3ECE5] text-xs text-[#5A6E61]">
                        <th className="py-2 pr-4 font-semibold">Material &amp; Category</th>
                        <th className="py-2 pr-4 font-semibold">Current Approved Rate</th>
                        <th className="py-2 pr-4 font-semibold">Est. Qty</th>
                        <th className="py-2 pr-4 font-semibold">Verified Sample Weight (kg)</th>
                        <th className="py-2 font-semibold text-right">Calculation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3EF]">
                      {booking.items.map((item) => {
                        const mat = state.materials.find((m) => m.id === item.materialId);
                        const activeRate = mat ? mat.ratePerKg : item.rateAtBooking;
                        const weightStr =
                          inputs[item.materialId] ?? String(item.verifiedKg ?? item.estimatedKg);
                        const weightNum = Number(weightStr);
                        const lineTotal =
                          Number.isFinite(weightNum) && weightNum > 0
                            ? weightNum * activeRate
                            : 0;

                        return (
                          <tr key={item.materialId}>
                            <td className="py-3 pr-4">
                              <p className="font-semibold text-[#111C15]">{item.materialName}</p>
                              <p className="text-xs text-[#5A6E61]">{item.category}</p>
                            </td>
                            <td className="py-3 pr-4 font-mono-tabular text-xs font-semibold text-[#14532D]">
                              ₹{activeRate}/kg
                            </td>
                            <td className="py-3 pr-4 font-mono-tabular text-xs text-[#4F6357]">
                              {item.estimatedKg} kg
                            </td>
                            <td className="py-3 pr-4">
                              <input
                                type="number"
                                step="0.1"
                                min="0.1"
                                disabled={isPaid}
                                value={weightStr}
                                onChange={(e) =>
                                  handleWeightChange(booking.id, item.materialId, e.target.value)
                                }
                                aria-label={`Verified weight for ${item.materialName}`}
                                className="w-28 h-9 px-2.5 rounded-lg border border-[#D4E2D8] font-mono-tabular text-sm disabled:bg-[#F4F8F5]"
                              />
                            </td>
                            <td className="py-3 text-right font-mono-tabular text-xs">
                              <span className="text-[#5A6E61]">
                                {Number.isFinite(weightNum) ? weightNum : 0} kg × ₹{activeRate} ={' '}
                              </span>
                              <strong className="text-[#14532D] text-sm">
                                {formatINR(lineTotal)}
                              </strong>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Comparison Summary & Explanation */}
                <div className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
                    <div>
                      <p className="text-[11px] text-[#5A6E61]">Customer Estimated</p>
                      <p className="text-base font-bold text-[#111C15] font-mono-tabular">
                        {formatINR(booking.estimatedReward)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5A6E61]">Verified Demo Reward</p>
                      <p className="text-base font-bold text-[#14532D] font-mono-tabular">
                        {formatINR(roundedVerified)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5A6E61]">Variance vs. Estimate</p>
                      <p
                        className={`text-base font-bold font-mono-tabular ${
                          difference > 0
                            ? 'text-[#059669]'
                            : difference < 0
                              ? 'text-[#DC2626]'
                              : 'text-[#4F6357]'
                        }`}
                      >
                        {difference > 0 ? `+${formatINR(difference)}` : formatINR(difference)}
                      </p>
                    </div>
                  </div>

                  {!isPaid && (
                    <button
                      type="button"
                      onClick={() => handleSaveVerified(booking)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#14532D] bg-[#FEFCE8] hover:bg-[#FEF08A] border border-[#FDE047] rounded-xl transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <Scale className="w-4 h-4" />
                      <span>Save Verified Weights &amp; Recalculate</span>
                    </button>
                  )}
                </div>

                <p className="text-xs text-[#5A6E61] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>
                    Calculation formula: Verified Sample Weight (kg) × Current Approved Demo Rate
                    (₹/kg). All adjustments persist in localStorage.
                  </span>
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
