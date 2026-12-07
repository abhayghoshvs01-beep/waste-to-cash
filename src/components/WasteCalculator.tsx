import React from 'react';
import { ArrowRight, Info, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { formatINR } from '../data/demoData';
import { useWasteStore } from '../store/WasteStoreContext';

interface WasteCalculatorProps {
  onProceedToBooking?: () => void;
  compact?: boolean;
}

export function WasteCalculator({ onProceedToBooking, compact = false }: WasteCalculatorProps) {
  const { state, draftCalculatorItems, setDraftCalculatorItems } = useWasteStore();

  const updateRowMaterial = (index: number, materialId: string) => {
    setDraftCalculatorItems((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, materialId } : row))
    );
  };

  const updateRowKg = (index: number, kgInput: string) => {
    setDraftCalculatorItems((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, kgInput } : row))
    );
  };

  const addRow = () => {
    const usedIds = new Set(draftCalculatorItems.map((r) => r.materialId));
    const nextMat = state.materials.find((m) => !usedIds.has(m.id)) ?? state.materials[0];
    setDraftCalculatorItems((prev) => [...prev, { materialId: nextMat.id, kgInput: '1' }]);
  };

  const removeRow = (index: number) => {
    setDraftCalculatorItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const clearAll = () => {
    setDraftCalculatorItems([]);
  };

  const resetExample = () => {
    setDraftCalculatorItems([
      { materialId: 'pet-plastic-bottles', kgInput: '10' },
      { materialId: 'newspaper', kgInput: '5' },
    ]);
  };

  const evaluatedRows = draftCalculatorItems.map((row, index) => {
    const material = state.materials.find((m) => m.id === row.materialId) ?? state.materials[0];
    const trimmed = row.kgInput.trim();
    const parsed = Number(trimmed);
    let error: string | null = null;

    if (trimmed === '') {
      error = 'Enter weight in kg.';
    } else if (Number.isNaN(parsed)) {
      error = 'Enter a valid number.';
    } else if (parsed <= 0) {
      error = 'Weight must be greater than 0 kg.';
    } else if (parsed > 5000) {
      error = 'Max 5,000 kg per demo item.';
    }

    const subtotal = error ? 0 : Math.round(parsed * material.ratePerKg * 100) / 100;
    return { index, row, material, parsed, error, subtotal };
  });

  const totalReward = evaluatedRows.reduce((sum, item) => sum + item.subtotal, 0);
  const totalKg = evaluatedRows.reduce(
    (sum, item) => sum + (item.error ? 0 : item.parsed),
    0
  );
  const hasErrors = evaluatedRows.some((item) => item.error !== null);

  return (
    <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#E8EFEA]">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#111C15]">
            Waste-to-Cash Calculator
          </h2>
          <p className="text-sm text-[#4F6357] mt-1">
            Select recyclable materials and enter weights in kilograms to estimate your demo reward.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={resetExample}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#374B3E] bg-[#F4F8F5] hover:bg-[#E7F0EA] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Load Example</span>
          </button>
          {draftCalculatorItems.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Rows */}
      <div className="py-6 space-y-4">
        {evaluatedRows.length === 0 ? (
          <div className="text-center py-10 px-4 bg-[#F8FAF8] border border-dashed border-[#CBD9CF] rounded-xl">
            <p className="text-sm font-medium text-[#2A3F32]">No materials added yet.</p>
            <p className="text-xs text-[#5A6E61] mt-1 mb-4">
              Add a recyclable material below to compute an estimated Indian rupee payout.
            </p>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add First Material</span>
            </button>
          </div>
        ) : (
          <>
            <div className="hidden md:grid md:grid-cols-12 gap-4 text-xs font-semibold text-[#5A6E61] px-1">
              <div className="col-span-5">Recyclable Material</div>
              <div className="col-span-2">Demo Rate</div>
              <div className="col-span-2">Weight (kg)</div>
              <div className="col-span-2 text-right">Item Reward</div>
              <div className="col-span-1 text-right">Action</div>
            </div>

            <div className="space-y-3">
              {evaluatedRows.map(({ index, row, material, error, subtotal }) => (
                <div
                  key={`${index}-${row.materialId}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-3.5"
                >
                  <div className="md:col-span-5">
                    <label className="block md:hidden text-xs font-medium text-[#5A6E61] mb-1">
                      Material
                    </label>
                    <select
                      aria-label={`Select material for item ${index + 1}`}
                      value={row.materialId}
                      onChange={(e) => updateRowMaterial(index, e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] bg-white text-sm text-[#111C15] focus:outline-none focus:ring-2 focus:ring-[#059669]"
                    >
                      {state.materials.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.category}) — ₹{m.ratePerKg}/kg
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2 flex md:block items-center justify-between pt-1 md:pt-2">
                    <span className="md:hidden text-xs text-[#5A6E61]">Demo Rate:</span>
                    <span className="text-sm font-medium text-[#14532D] font-mono-tabular">
                      ₹{material.ratePerKg}/kg
                    </span>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block md:hidden text-xs font-medium text-[#5A6E61] mb-1">
                      Quantity (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      inputMode="decimal"
                      aria-label={`Quantity in kilograms for ${material.name}`}
                      value={row.kgInput}
                      onChange={(e) => updateRowKg(index, e.target.value)}
                      placeholder="e.g. 5"
                      className={`w-full h-10 px-3 rounded-lg border bg-white text-sm font-mono-tabular focus:outline-none focus:ring-2 ${
                        error
                          ? 'border-[#DC2626] text-[#991B1B] focus:ring-[#DC2626]'
                          : 'border-[#D4E2D8] text-[#111C15] focus:ring-[#059669]'
                      }`}
                    />
                    {error && <p className="text-xs text-[#DC2626] mt-1 font-medium">{error}</p>}
                  </div>

                  <div className="md:col-span-2 flex md:block items-center justify-between md:text-right pt-1 md:pt-2">
                    <span className="md:hidden text-xs text-[#5A6E61]">Item Reward:</span>
                    <span className="text-sm font-bold text-[#111C15] font-mono-tabular">
                      {formatINR(subtotal)}
                    </span>
                  </div>

                  <div className="md:col-span-1 flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => removeRow(index)}
                      aria-label={`Remove ${material.name}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#647A6C] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#14532D] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Another Material</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Summary & Action */}
      <div className="pt-6 border-t border-[#E8EFEA] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex items-start gap-2.5 text-xs text-[#4F6357] max-w-xl">
          <Info className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Estimated Reward Disclaimer:</strong> All weights are entered manually for this
            demonstration; no physical weighing scale is connected. Rates reflect configurable demo
            values in Indian Rupees.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0">
          <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl px-5 py-3 flex items-center justify-between sm:justify-start gap-6">
            <div>
              <p className="text-xs font-medium text-[#713F12]">Total Weight</p>
              <p className="text-base font-semibold text-[#422006] font-mono-tabular">
                {Number(totalKg.toFixed(2))} kg
              </p>
            </div>
            <div className="h-8 w-px bg-[#FDE047]" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-[#713F12]">Estimated Reward</p>
              <p className="text-xl font-bold text-[#14532D] font-mono-tabular">
                {formatINR(totalReward)}
              </p>
            </div>
          </div>

          {onProceedToBooking && (
            <button
              type="button"
              disabled={evaluatedRows.length === 0 || hasErrors}
              onClick={onProceedToBooking}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                evaluatedRows.length === 0 || hasErrors
                  ? 'bg-[#CBD9CF] text-[#5A6E61] cursor-not-allowed'
                  : 'bg-[#14532D] hover:bg-[#166534] text-white cursor-pointer'
              }`}
            >
              <span>{compact ? 'Schedule Pickup' : 'Use in Pickup Booking'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
