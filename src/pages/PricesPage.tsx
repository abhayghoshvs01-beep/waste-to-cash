import React, { useMemo, useState } from 'react';
import { Check, Edit3, Info, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { MaterialIllustration } from '../components/MaterialIllustration';
import { formatINR } from '../data/demoData';
import { useWasteStore } from '../store/WasteStoreContext';
import { MaterialCategory, MaterialItem } from '../types/waste';

type SortOption = 'rate-desc' | 'rate-asc' | 'name-asc';
const CATEGORIES: ('All' | MaterialCategory)[] = ['All', 'Plastics', 'Paper', 'Metals', 'Glass'];

export function PricesPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const {
    state,
    updateMaterialRate,
    resetMaterialRatesToDefault,
    setDraftCalculatorItems,
  } = useWasteStore();

  const [category, setCategory] = useState<'All' | MaterialCategory>('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('rate-desc');
  const [adminEditMode, setAdminEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rateDraft, setRateDraft] = useState('');
  const [rateError, setRateError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.materials
      .filter((m) => (category === 'All' ? true : m.category === category))
      .filter(
        (m) =>
          q === '' ||
          m.name.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          m.acceptedCondition.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (sortBy === 'rate-desc') return b.ratePerKg - a.ratePerKg;
        if (sortBy === 'rate-asc') return a.ratePerKg - b.ratePerKg;
        return a.name.localeCompare(b.name);
      });
  }, [state.materials, category, search, sortBy]);

  const startEdit = (mat: MaterialItem) => {
    setEditingId(mat.id);
    setRateDraft(String(mat.ratePerKg));
    setRateError(null);
  };

  const saveEdit = (mat: MaterialItem) => {
    const val = Number(rateDraft);
    if (!Number.isFinite(val) || val <= 0 || val > 10000) {
      setRateError('Enter a valid rate between ₹1 and ₹10,000.');
      return;
    }
    updateMaterialRate(mat.id, val);
    setEditingId(null);
    setRateError(null);
    setToast(`Updated ${mat.name} demo rate to ${formatINR(val)}/kg.`);
    window.setTimeout(() => setToast(null), 3500);
  };

  const handleResetDefaults = () => {
    resetMaterialRatesToDefault();
    setEditingId(null);
    setToast('All 14 demonstration material rates restored to seed defaults.');
    window.setTimeout(() => setToast(null), 3500);
  };

  const handleSellMaterial = (materialId: string) => {
    setDraftCalculatorItems([{ materialId, kgInput: '5' }]);
    onNavigate(`/sell?material=${materialId}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-8 border-b border-[#E3ECE5]">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#111C15]">
            Recyclable Material Prices
          </h1>
          <p className="text-sm sm:text-base text-[#4F6357]">
            Explore configurable Indian rupee (₹/kg) demonstration rates across Plastics, Paper,
            Metals, and Glass.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setAdminEditMode((prev) => !prev);
              setEditingId(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              adminEditMode
                ? 'bg-[#14532D] text-white border-[#14532D]'
                : 'bg-white text-[#14532D] border-[#CBD9CF] hover:bg-[#F4F8F5]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{adminEditMode ? 'Exit Admin Rate Edit' : 'Admin Edit Demo Rates'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#374B3E] bg-[#F4F8F5] hover:bg-[#E7F0EA] border border-[#DCE7DF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset to Default</span>
          </button>
        </div>
      </div>

      {/* Disclaimer & Toast */}
      <div className="mt-6 space-y-3">
        <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs text-[#713F12]">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#CA8A04]" />
          <p>
            <strong>Demo Price Notice:</strong> These rates are demonstration values only, not
            verified live scrap market prices. Any edits you make persist in browser localStorage
            and immediately update the calculator.
          </p>
        </div>

        {toast && (
          <div
            role="status"
            className="bg-[#ECFDF5] border border-[#6EE7B7] text-[#065F46] rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between gap-4"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="text-[#065F46] hover:text-[#047857] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter materials by category"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#EDF3EE] rounded-xl self-start"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white text-[#14532D] shadow-sm'
                    : 'text-[#4F6357] hover:text-[#111C15]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#647A6C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search material or condition..."
              aria-label="Search materials"
              className="w-full sm:w-64 h-10 pl-9 pr-3 rounded-lg border border-[#D4E2D8] bg-white text-sm text-[#111C15] focus:outline-none focus:ring-2 focus:ring-[#059669]"
            />
          </div>

          <select
            aria-label="Sort materials by price or name"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-10 px-3 rounded-lg border border-[#D4E2D8] bg-white text-sm text-[#111C15] focus:outline-none focus:ring-2 focus:ring-[#059669]"
          >
            <option value="rate-desc">Sort: Highest Rate First</option>
            <option value="rate-asc">Sort: Lowest Rate First</option>
            <option value="name-asc">Sort: Name (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {filteredMaterials.length === 0 ? (
        <div className="mt-10 bg-white border border-[#DCE7DF] rounded-2xl p-12 text-center">
          <p className="font-display font-semibold text-lg text-[#111C15]">
            No matching recyclable materials found
          </p>
          <p className="text-sm text-[#4F6357] mt-1 mb-5">
            Try clearing your search query or switching back to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setSearch('');
            }}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
          >
            Show All Materials
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMaterials.map((mat) => {
            const isEditing = editingId === mat.id;
            const isModified = mat.ratePerKg !== mat.defaultRatePerKg;

            return (
              <article
                key={mat.id}
                className="bg-white border border-[#DCE7DF] rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-[#059669] transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <MaterialIllustration iconKey={mat.iconKey} category={mat.category} />
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#5A6E61]">
                          <span>{mat.category}</span>
                          {isModified && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#059669] font-medium">Custom rate</span>
                            </>
                          )}
                        </div>
                        <h2 className="font-display font-bold text-lg text-[#111C15] mt-0.5">
                          {mat.name}
                        </h2>
                      </div>
                    </div>

                    <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl px-3 py-1.5 text-right shrink-0">
                      <span className="text-lg font-bold text-[#14532D] font-mono-tabular">
                        ₹{mat.ratePerKg}
                      </span>
                      <span className="text-[11px] text-[#713F12] block leading-none">/kg</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#EEF3EF]">
                    <p className="text-xs font-semibold text-[#14532D]">Accepted Condition</p>
                    <p className="text-sm text-[#415749] leading-relaxed">
                      {mat.acceptedCondition}
                    </p>
                    <p className="text-xs text-[#5A6E61]">{mat.prepTip}</p>
                  </div>
                </div>

                {/* Admin Inline Edit Controls */}
                {adminEditMode && (
                  <div className="pt-3 border-t border-[#EEF3EF]">
                    {isEditing ? (
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-[#14532D]">
                          New Demo Rate (₹/kg)
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            step="0.5"
                            min="1"
                            value={rateDraft}
                            onChange={(e) => setRateDraft(e.target.value)}
                            className="w-full h-9 px-3 rounded-lg border border-[#059669] text-sm font-mono-tabular focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => saveEdit(mat)}
                            aria-label={`Save rate for ${mat.name}`}
                            className="h-9 px-3 rounded-lg bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setRateError(null);
                            }}
                            aria-label="Cancel rate edit"
                            className="h-9 px-2.5 rounded-lg border border-[#DCE7DF] text-[#4F6357] hover:bg-[#F4F8F5] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {rateError && <p className="text-xs text-[#DC2626]">{rateError}</p>}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEdit(mat)}
                        className="w-full py-2 px-3 rounded-lg border border-[#D4E2D8] bg-[#F8FAF8] hover:bg-[#EDF3EE] text-xs font-semibold text-[#14532D] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Rate (Default ₹{mat.defaultRatePerKg}/kg)</span>
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleSellMaterial(mat.id)}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl transition-colors cursor-pointer"
                >
                  Sell This Material
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
