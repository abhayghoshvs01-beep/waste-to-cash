import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Info,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { WasteCalculator } from '../components/WasteCalculator';
import { formatINR } from '../data/demoData';
import { useWasteStore } from '../store/WasteStoreContext';
import { DemoBooking } from '../types/waste';

const TIME_SLOTS = [
  'Morning (9 AM – 12 PM)',
  'Afternoon (12 PM – 3 PM)',
  'Evening (3 PM – 6 PM)',
];

interface FormItemRow {
  materialId: string;
  kgInput: string;
}

export function SellWastePage({
  preselectedMaterialId,
  onNavigate,
}: {
  preselectedMaterialId?: string | null;
  onNavigate: (to: string) => void;
}) {
  const { state, draftCalculatorItems, setDraftCalculatorItems, createBooking } = useWasteStore();

  const [customerName, setCustomerName] = useState(state.customerProfile.name);
  const [contactNumber, setContactNumber] = useState(state.customerProfile.phone);
  const [pickupAddress, setPickupAddress] = useState(state.customerProfile.defaultAddress);
  const [locality, setLocality] = useState(state.customerProfile.locality);
  const [postalCode, setPostalCode] = useState(state.customerProfile.postalCode);
  const [preferredDate, setPreferredDate] = useState('2026-12-10');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0]);
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [bookingItems, setBookingItems] = useState<FormItemRow[]>(() =>
    draftCalculatorItems.length > 0
      ? draftCalculatorItems
      : [{ materialId: 'pet-plastic-bottles', kgInput: '5' }]
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<DemoBooking | null>(null);

  useEffect(() => {
    if (preselectedMaterialId && state.materials.some((m) => m.id === preselectedMaterialId)) {
      const preItem = [{ materialId: preselectedMaterialId, kgInput: '5' }];
      setBookingItems(preItem);
      setDraftCalculatorItems(preItem);
    }
  }, [preselectedMaterialId, setDraftCalculatorItems, state.materials]);

  const syncFromCalculator = () => {
    const valid = draftCalculatorItems.filter((item) => {
      const n = Number(item.kgInput);
      return Number.isFinite(n) && n > 0;
    });
    if (valid.length > 0) {
      setBookingItems(valid.map((v) => ({ ...v })));
    }
    const el = document.getElementById('booking-form');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const addBookingRow = () => {
    const used = new Set(bookingItems.map((b) => b.materialId));
    const nextMat = state.materials.find((m) => !used.has(m.id)) ?? state.materials[0];
    setBookingItems((prev) => [...prev, { materialId: nextMat.id, kgInput: '2' }]);
  };

  const removeBookingRow = (idx: number) => {
    setBookingItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateBookingRow = (idx: number, patch: Partial<FormItemRow>) => {
    setBookingItems((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const calculatedLines = bookingItems.map((row) => {
    const mat = state.materials.find((m) => m.id === row.materialId) ?? state.materials[0];
    const kg = Number(row.kgInput);
    const isValidKg = row.kgInput.trim() !== '' && Number.isFinite(kg) && kg > 0;
    const reward = isValidKg ? Math.round(kg * mat.ratePerKg * 100) / 100 : 0;
    return { mat, kg, isValidKg, reward };
  });

  const totalEstimatedReward = calculatedLines.reduce((sum, l) => sum + l.reward, 0);
  const totalEstimatedKg = calculatedLines.reduce(
    (sum, l) => sum + (l.isValidKg ? l.kg : 0),
    0
  );

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (customerName.trim().length < 2) nextErrors.customerName = 'Enter customer full name.';
    if (!/^[6-9]\d{9}$/.test(contactNumber.trim())) {
      nextErrors.contactNumber = 'Enter a valid 10-digit demo mobile number.';
    }
    if (pickupAddress.trim().length < 5) nextErrors.pickupAddress = 'Enter full street address.';
    if (locality.trim().length < 2) nextErrors.locality = 'Enter locality or neighborhood.';
    if (!/^\d{6}$/.test(postalCode.trim())) {
      nextErrors.postalCode = 'Enter a valid 6-digit postal code.';
    }
    if (!preferredDate) nextErrors.preferredDate = 'Select a preferred pickup date.';
    if (bookingItems.length === 0) {
      nextErrors.items = 'Add at least one recyclable material.';
    } else if (calculatedLines.some((l) => !l.isValidKg)) {
      nextErrors.items = 'All selected materials must have a weight greater than 0 kg.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      const created = createBooking({
        customerName,
        contactNumber,
        pickupAddress,
        locality,
        postalCode,
        preferredDate,
        preferredTimeSlot,
        additionalInstructions,
        items: calculatedLines.map((l) => ({
          materialId: l.mat.id,
          estimatedKg: l.kg,
        })),
      });
      setIsSubmitting(false);
      setConfirmedBooking(created);
    }, 350);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#111C15]">
          Sell Waste &amp; Schedule Demo Pickup
        </h1>
        <p className="text-sm sm:text-base text-[#4F6357]">
          Calculate your estimated INR reward below, then submit a simulated doorstep collection
          booking stored locally in your browser.
        </p>
      </div>

      {/* Step 1: Interactive Calculator */}
      <WasteCalculator onProceedToBooking={syncFromCalculator} />

      {/* Step 2: Pickup Booking Simulation or Confirmation */}
      <section id="booking-form" className="scroll-mt-20">
        {confirmedBooking ? (
          <div className="bg-white border border-[#6EE7B7] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8EFEA]">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#059669]">
                    Demo Booking Saved Locally
                  </p>
                  <h2 className="font-display font-bold text-2xl text-[#111C15]">
                    Pickup Scheduled: {confirmedBooking.id}
                  </h2>
                  <p className="text-sm text-[#4F6357] mt-1">
                    Demonstration notice: No SMS message or real agent dispatch was triggered.
                  </p>
                </div>
              </div>

              <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl px-5 py-3 shrink-0">
                <p className="text-xs text-[#713F12] font-medium">Estimated Demo Payout</p>
                <p className="text-2xl font-bold text-[#14532D] font-mono-tabular">
                  {formatINR(confirmedBooking.estimatedReward)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-5 space-y-2">
                <h3 className="font-semibold text-[#14532D]">Pickup Details</h3>
                <p className="text-[#111C15] font-medium">{confirmedBooking.customerName}</p>
                <p className="text-[#4F6357]">
                  {confirmedBooking.pickupAddress}, {confirmedBooking.locality} —{' '}
                  {confirmedBooking.postalCode}
                </p>
                <p className="text-[#4F6357]">
                  Schedule: {confirmedBooking.preferredDate} · {confirmedBooking.preferredTimeSlot}
                </p>
                {confirmedBooking.additionalInstructions && (
                  <p className="text-xs text-[#5A6E61] pt-1">
                    Note: {confirmedBooking.additionalInstructions}
                  </p>
                )}
              </div>

              <div className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-5 space-y-2.5">
                <h3 className="font-semibold text-[#14532D]">Selected Materials</h3>
                <ul className="divide-y divide-[#E3ECE5]">
                  {confirmedBooking.items.map((item) => (
                    <li
                      key={item.materialId}
                      className="py-2 flex items-center justify-between text-xs sm:text-sm"
                    >
                      <span className="text-[#111C15]">
                        {item.materialName} ({item.estimatedKg} kg × ₹{item.rateAtBooking})
                      </span>
                      <span className="font-semibold text-[#14532D] font-mono-tabular">
                        {formatINR(item.estimatedKg * item.rateAtBooking)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate(`/track?id=${confirmedBooking.id}`)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl transition-colors cursor-pointer"
              >
                <span>Open Tracking Timeline</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/dashboard')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#14532D] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-xl transition-colors cursor-pointer"
              >
                <span>View in Customer Dashboard</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#4F6357] hover:text-[#111C15] cursor-pointer"
              >
                <span>Book Another Demo Pickup</span>
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white border border-[#DCE7DF] rounded-2xl p-6 sm:p-8 shadow-sm space-y-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#E8EFEA]">
              <div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#111C15]">
                  Pickup Booking Simulation Form
                </h2>
                <p className="text-sm text-[#4F6357] mt-1">
                  Enter sample contact and address details to create a local demo booking record.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#713F12] bg-[#FEFCE8] border border-[#FDE047] rounded-lg px-3 py-2 shrink-0">
                <CalendarCheck2 className="w-4 h-4 text-[#CA8A04]" />
                <span>Demo Booking Workflow</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Customer & Address Fields */}
              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#17281D] mb-1.5">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]"
                    />
                    {errors.customerName && (
                      <p className="text-xs text-[#DC2626] mt-1">{errors.customerName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#17281D] mb-1.5">
                      Contact Number (10 digits) *
                    </label>
                    <input
                      type="tel"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="9876543210"
                      className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#059669]"
                    />
                    {errors.contactNumber && (
                      <p className="text-xs text-[#DC2626] mt-1">{errors.contactNumber}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17281D] mb-1.5">
                    Pickup Address *
                  </label>
                  <input
                    type="text"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder="House / Flat No., Street Name"
                    className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]"
                  />
                  {errors.pickupAddress && (
                    <p className="text-xs text-[#DC2626] mt-1">{errors.pickupAddress}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#17281D] mb-1.5">
                      Locality *
                    </label>
                    <input
                      type="text"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="e.g. Indiranagar"
                      className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]"
                    />
                    {errors.locality && (
                      <p className="text-xs text-[#DC2626] mt-1">{errors.locality}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#17281D] mb-1.5">
                      Postal Code (6 digits) *
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="560038"
                      className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#059669]"
                    />
                    {errors.postalCode && (
                      <p className="text-xs text-[#DC2626] mt-1">{errors.postalCode}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#17281D] mb-1.5">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#059669]"
                    />
                    {errors.preferredDate && (
                      <p className="text-xs text-[#DC2626] mt-1">{errors.preferredDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#17281D] mb-1.5">
                      Preferred Time Slot *
                    </label>
                    <select
                      value={preferredTimeSlot}
                      onChange={(e) => setPreferredTimeSlot(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17281D] mb-1.5">
                    Additional Instructions (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={additionalInstructions}
                    onChange={(e) => setAdditionalInstructions(e.target.value)}
                    placeholder="Gate code, floor number, or sorting notes..."
                    className="w-full p-3 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]"
                  />
                </div>
              </div>

              {/* Selected Materials & Estimate Summary */}
              <div className="lg:col-span-5 bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-5 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-semibold text-base text-[#111C15]">
                      Materials for Pickup
                    </h3>
                    <button
                      type="button"
                      onClick={addBookingRow}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:text-[#059669] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Material</span>
                    </button>
                  </div>

                  {errors.items && (
                    <p className="text-xs text-[#DC2626] font-medium">{errors.items}</p>
                  )}

                  <div className="space-y-2.5">
                    {bookingItems.map((row, idx) => {
                      const mat =
                        state.materials.find((m) => m.id === row.materialId) ?? state.materials[0];
                      const kg = Number(row.kgInput);
                      const valid = row.kgInput.trim() !== '' && Number.isFinite(kg) && kg > 0;
                      return (
                        <div
                          key={`${idx}-${row.materialId}`}
                          className="bg-white border border-[#DCE7DF] rounded-lg p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <select
                              value={row.materialId}
                              onChange={(e) =>
                                updateBookingRow(idx, { materialId: e.target.value })
                              }
                              className="flex-1 h-9 px-2.5 rounded-md border border-[#D4E2D8] text-xs font-medium bg-white"
                            >
                              {state.materials.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name} (₹{m.ratePerKg}/kg)
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => removeBookingRow(idx)}
                              aria-label="Remove material row"
                              className="p-1.5 text-[#647A6C] hover:text-[#DC2626] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                step="0.1"
                                min="0.1"
                                value={row.kgInput}
                                onChange={(e) =>
                                  updateBookingRow(idx, { kgInput: e.target.value })
                                }
                                className="w-24 h-8 px-2.5 rounded-md border border-[#D4E2D8] text-xs font-mono-tabular"
                              />
                              <span className="text-xs text-[#5A6E61]">kg</span>
                            </div>
                            <span className="text-xs font-bold text-[#14532D] font-mono-tabular">
                              {valid ? formatINR(kg * mat.ratePerKg) : '₹0.00'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#DCE7DF] space-y-4">
                  <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#713F12]">
                        Estimated Total ({Number(totalEstimatedKg.toFixed(2))} kg)
                      </p>
                      <p className="text-xs text-[#713F12]/80 mt-0.5">
                        Subject to verified weight simulation
                      </p>
                    </div>
                    <p className="text-xl font-bold text-[#14532D] font-mono-tabular">
                      {formatINR(totalEstimatedReward)}
                    </p>
                  </div>

                  <div className="flex items-start gap-2 text-xs text-[#5A6E61]">
                    <Info className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <p>
                      Demo simulation only. Does not send SMS messages, contact real drivers, or
                      initiate physical pickup.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Demo Booking...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirm Demo Pickup Booking</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
