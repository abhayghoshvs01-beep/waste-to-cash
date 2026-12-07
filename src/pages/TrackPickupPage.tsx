import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Info,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Truck,
} from 'lucide-react';
import { formatDateTime, formatINR } from '../data/demoData';
import { useWasteStore } from '../store/WasteStoreContext';
import { BOOKING_STAGES, BookingStage } from '../types/waste';

export function TrackPickupPage({
  initialBookingId,
  onNavigate,
}: {
  initialBookingId?: string | null;
  onNavigate: (to: string) => void;
}) {
  const { state, advanceBookingStage, simulateDemoPayout, resetBookingToRequested } = useWasteStore();

  const [queryId, setQueryId] = useState(
    initialBookingId || state.bookings[0]?.id || 'WTC-2026-101'
  );
  const [selectedId, setSelectedId] = useState(
    initialBookingId || state.bookings[0]?.id || 'WTC-2026-101'
  );
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  useEffect(() => {
    if (initialBookingId) {
      setQueryId(initialBookingId);
      setSelectedId(initialBookingId);
    }
  }, [initialBookingId]);

  const booking = state.bookings.find(
    (b) => b.id.toLowerCase() === selectedId.trim().toLowerCase()
  );

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackBanner(null);
    setSelectedId(queryId.trim());
  };

  const handleAdvance = () => {
    if (!booking) return;
    if (booking.status === 'Reward Calculated') {
      const res = simulateDemoPayout(booking.id);
      setFeedbackBanner(res.message);
      return;
    }
    const res = advanceBookingStage(booking.id);
    if (res.payoutMessage) {
      setFeedbackBanner(res.payoutMessage);
    } else if (res.updatedBooking) {
      setFeedbackBanner(`Simulated stage advanced to: ${res.updatedBooking.status}`);
    }
  };

  const handleResetTimeline = () => {
    if (!booking) return;
    resetBookingToRequested(booking.id);
    setFeedbackBanner(
      `Booking ${booking.id} reset to Stage 1 (Booking Requested) for demonstration replay.`
    );
  };

  const currentStageIndex = booking
    ? BOOKING_STAGES.indexOf(booking.status as BookingStage)
    : -1;

  const isCompleted = booking?.status === 'Demo Payout Completed';
  const isCancelled = booking?.status === 'Cancelled';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E3ECE5]">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#111C15]">
            Track Demo Pickup
          </h1>
          <p className="text-sm sm:text-base text-[#4F6357]">
            Enter a demonstration booking ID to inspect its 7-stage simulated timeline and step
            through collection, weighing, and wallet payout.
          </p>
        </div>

        <form onSubmit={handleLookup} className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-[#647A6C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="e.g. WTC-2026-102"
              aria-label="Enter booking ID"
              className="w-52 sm:w-64 h-10 pl-9 pr-3 rounded-lg border border-[#D4E2D8] bg-white text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#059669]"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Track ID
          </button>
        </form>
      </div>

      {/* Quick Select Existing Demo IDs */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-[#5A6E61] mr-1">Demo Bookings:</span>
        {state.bookings.map((b) => {
          const active = booking?.id === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setQueryId(b.id);
                setSelectedId(b.id);
                setFeedbackBanner(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-tabular font-medium border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#14532D] text-white border-[#14532D]'
                  : 'bg-white text-[#374B3E] border-[#DCE7DF] hover:border-[#059669]'
              }`}
            >
              {b.id} ({b.status === 'Demo Payout Completed' ? 'Paid' : b.status})
            </button>
          );
        })}
      </div>

      {/* Disclaimer */}
      <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs text-[#713F12]">
        <Info className="w-4 h-4 text-[#CA8A04] shrink-0 mt-0.5" />
        <p>
          <strong>Simulation Notice:</strong> This tracking view demonstrates status transitions
          stored in localStorage. No real employee is travelling to the address and no physical
          waste is being collected.
        </p>
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className="bg-[#ECFDF5] border border-[#6EE7B7] text-[#065F46] rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {!booking ? (
        <div className="bg-white border border-[#DCE7DF] rounded-2xl p-12 text-center">
          <p className="font-display font-bold text-xl text-[#111C15]">
            No Demo Booking Found for &ldquo;{selectedId}&rdquo;
          </p>
          <p className="text-sm text-[#4F6357] mt-2 mb-6">
            Select one of the demo booking IDs above or schedule a new simulated pickup.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/sell')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl cursor-pointer"
          >
            <span>Schedule Demo Pickup</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 7-Stage Progress Timeline */}
          <div className="lg:col-span-7 bg-white border border-[#DCE7DF] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E8EFEA]">
              <div>
                <p className="text-xs font-mono-tabular text-[#5A6E61]">{booking.id}</p>
                <h2 className="font-display font-bold text-xl text-[#111C15] mt-0.5">
                  Current Status: {booking.status}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!isCancelled && !isCompleted && (
                  <button
                    type="button"
                    onClick={handleAdvance}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 text-[#FACC15]" />
                    <span>
                      {booking.status === 'Reward Calculated'
                        ? 'Simulate Demo Payout'
                        : 'Advance to Next Stage'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleResetTimeline}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#374B3E] bg-[#F4F8F5] hover:bg-[#E7F0EA] border border-[#DCE7DF] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Demo</span>
                </button>
              </div>
            </div>

            {isCancelled ? (
              <div className="p-5 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-sm text-[#991B1B]">
                This demo booking was cancelled by the customer. Click &ldquo;Reset Demo&rdquo; to
                restart the simulation timeline from Stage 1.
              </div>
            ) : (
              <ol className="space-y-0">
                {BOOKING_STAGES.map((stage, idx) => {
                  const isDone = currentStageIndex >= idx;
                  const isCurrent = currentStageIndex === idx;
                  const logEntry = [...booking.stageHistory]
                    .reverse()
                    .find((h) => h.status === stage);

                  return (
                    <li key={stage} className="relative pl-9 pb-6 last:pb-0">
                      {idx < BOOKING_STAGES.length - 1 && (
                        <span
                          aria-hidden="true"
                          className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${
                            currentStageIndex > idx ? 'bg-[#059669]' : 'bg-[#DCE7DF]'
                          }`}
                        />
                      )}

                      <span className="absolute left-0 top-0.5">
                        {isDone ? (
                          <CheckCircle2
                            className={`w-6 h-6 ${
                              isCurrent ? 'text-[#14532D]' : 'text-[#059669]'
                            } bg-white`}
                          />
                        ) : (
                          <Circle className="w-6 h-6 text-[#CBD9CF] bg-white" />
                        )}
                      </span>

                      <div
                        className={`rounded-xl p-3.5 border ${
                          isCurrent
                            ? 'bg-[#ECFDF5] border-[#6EE7B7]'
                            : isDone
                              ? 'bg-[#F8FAF8] border-[#E3ECE5]'
                              : 'bg-white border-transparent'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              isDone ? 'text-[#111C15]' : 'text-[#7A8D81]'
                            }`}
                          >
                            {idx + 1}. {stage}
                          </span>
                          {logEntry && (
                            <span className="text-[11px] font-mono-tabular text-[#5A6E61]">
                              {formatDateTime(logEntry.timestamp)}
                            </span>
                          )}
                        </div>
                        {logEntry && (
                          <p className="text-xs text-[#415749] mt-1">{logEntry.note}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {/* Right: Booking Details & Materials */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-5">
              <h3 className="font-display font-bold text-lg text-[#111C15]">
                Booking Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2.5 text-[#415749]">
                  <Clock className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#111C15]">{booking.preferredDate}</p>
                    <p className="text-xs text-[#5A6E61]">{booking.preferredTimeSlot}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-[#415749]">
                  <MapPin className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#111C15]">{booking.customerName}</p>
                    <p className="text-xs text-[#5A6E61]">
                      {booking.pickupAddress}, {booking.locality} — {booking.postalCode}
                    </p>
                  </div>
                </div>

                {booking.assignedAgentName && (
                  <div className="flex items-start gap-2.5 text-[#415749]">
                    <Truck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-[#111C15]">
                        Demo Agent: {booking.assignedAgentName}
                      </p>
                      <p className="text-xs text-[#5A6E61]">Simulated assignment</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#E8EFEA] space-y-2.5">
                <h4 className="text-xs font-semibold text-[#14532D]">Recyclable Materials</h4>
                <ul className="divide-y divide-[#EEF3EF]">
                  {booking.items.map((item) => (
                    <li
                      key={item.materialId}
                      className="py-2 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#111C15]">{item.materialName}</p>
                        <p className="text-[#5A6E61] font-mono-tabular">
                          Est: {item.estimatedKg} kg × ₹{item.rateAtBooking}
                          {item.verifiedKg !== undefined &&
                            ` · Verified: ${item.verifiedKg} kg × ₹${item.verifiedRatePerKg ?? item.rateAtBooking}`}
                        </p>
                      </div>
                      <span className="font-semibold text-[#14532D] font-mono-tabular">
                        {formatINR(
                          (item.verifiedKg ?? item.estimatedKg) *
                            (item.verifiedRatePerKg ?? item.rateAtBooking)
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-3.5">
                  <p className="text-[11px] text-[#5A6E61]">Estimated Reward</p>
                  <p className="text-base font-bold text-[#111C15] font-mono-tabular mt-0.5">
                    {formatINR(booking.estimatedReward)}
                  </p>
                </div>
                <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-3.5">
                  <p className="text-[11px] text-[#713F12]">
                    {booking.verifiedReward !== undefined ? 'Verified Reward' : 'Projected Payout'}
                  </p>
                  <p className="text-base font-bold text-[#14532D] font-mono-tabular mt-0.5">
                    {formatINR(booking.verifiedReward ?? booking.estimatedReward)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#F8FAF8] border border-[#DCE7DF] rounded-2xl p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#111C15]">Need to adjust sample weights?</p>
                <p className="text-xs text-[#4F6357]">
                  Switch to the Agent view to enter verified weights.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/agent')}
                className="px-3.5 py-2 text-xs font-semibold text-[#14532D] bg-white border border-[#CBD9CF] hover:border-[#059669] rounded-lg whitespace-nowrap cursor-pointer"
              >
                Agent View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
