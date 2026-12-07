import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Coins,
  Edit3,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { MaterialCategoryChart, RewardTrendSvgChart } from '../components/DemoCharts';
import { RoleSwitcherBar } from '../components/RoleSwitcherBar';
import { formatDateTime, formatINR, formatKg } from '../data/demoData';
import { useWasteStore } from '../store/WasteStoreContext';
import { MaterialItem } from '../types/waste';

type AdminTab = 'overview' | 'prices' | 'bookings' | 'customers' | 'transactions';

export function AdminDashboardPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const {
    state,
    metrics,
    updateMaterialRate,
    resetMaterialRatesToDefault,
    assignAgentToBooking,
    advanceBookingStage,
    simulateDemoPayout,
    resetAllDemoData,
  } = useWasteStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);
  const [rateInput, setRateInput] = useState('');
  const [conditionInput, setConditionInput] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const startEditMaterial = (mat: MaterialItem) => {
    setEditingMaterialId(mat.id);
    setRateInput(String(mat.ratePerKg));
    setConditionInput(mat.acceptedCondition);
  };

  const saveEditMaterial = (mat: MaterialItem) => {
    const parsed = Number(rateInput);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 10000) {
      showToast('Enter a valid positive rate between ₹1 and ₹10,000/kg.');
      return;
    }
    updateMaterialRate(mat.id, parsed, conditionInput.trim() || mat.acceptedCondition);
    setEditingMaterialId(null);
    showToast(
      `Saved ${mat.name} rate at ${formatINR(parsed)}/kg. Calculator & Price Catalogue updated.`
    );
  };

  // Aggregate customer records from bookings
  const customerMap = new Map<
    string,
    {
      name: string;
      phone: string;
      locality: string;
      bookingsCount: number;
      estimatedSum: number;
      paidSum: number;
    }
  >();

  for (const b of state.bookings) {
    const key = b.customerName.toLowerCase();
    const prev = customerMap.get(key) ?? {
      name: b.customerName,
      phone: b.contactNumber,
      locality: b.locality,
      bookingsCount: 0,
      estimatedSum: 0,
      paidSum: 0,
    };
    prev.bookingsCount += 1;
    if (b.status !== 'Cancelled') {
      prev.estimatedSum += b.estimatedReward;
    }
    if (b.status === 'Demo Payout Completed') {
      prev.paidSum += b.verifiedReward ?? b.estimatedReward;
    }
    customerMap.set(key, prev);
  }
  const customerRecords = Array.from(customerMap.values());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <RoleSwitcherBar currentRouteRole="admin" onNavigate={onNavigate} />

      {/* Admin Header */}
      <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-tabular font-semibold text-[#059669]">
            DEMO MODE · /admin
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#111C15] mt-0.5">
            Waste to Cash Admin Console
          </h1>
          <p className="text-sm text-[#4F6357] mt-1">
            Manage demo INR/kg rates, assign simulated agents, advance pickup statuses, and inspect
            localStorage reward ledgers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowResetConfirm(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-xl cursor-pointer self-start lg:self-auto shrink-0 whitespace-nowrap"
        >
          <Trash2 className="w-4 h-4" />
          <span>Reset All Demo Data</span>
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="bg-[#ECFDF5] border border-[#6EE7B7] text-[#065F46] rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Close message"
            className="cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Admin Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Admin console sections"
        className="flex flex-wrap items-center gap-1 p-1 bg-[#EDF3EE] rounded-xl self-start"
      >
        {(
          [
            { id: 'overview', label: 'Overview Metrics' },
            { id: 'prices', label: 'Material Rates' },
            { id: 'bookings', label: 'Bookings & Agents' },
            { id: 'customers', label: 'Customer Records' },
            { id: 'transactions', label: 'Demo Transactions' },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-[#14532D] shadow-sm'
                : 'text-[#4F6357] hover:text-[#111C15]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#DCE7DF] rounded-xl p-5">
              <p className="text-xs text-[#5A6E61] font-medium">Total Demo Waste Weighed</p>
              <p className="text-2xl font-bold text-[#14532D] font-mono-tabular mt-1.5">
                {formatKg(metrics.totalWasteCollectedKg)}
              </p>
            </div>
            <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-5">
              <p className="text-xs text-[#713F12] font-medium">Simulated Payouts Completed</p>
              <p className="text-2xl font-bold text-[#14532D] font-mono-tabular mt-1.5">
                {formatINR(metrics.moneyRewardsDistributed)}
              </p>
            </div>
            <div className="bg-white border border-[#DCE7DF] rounded-xl p-5">
              <p className="text-xs text-[#5A6E61] font-medium">Pending Rewards Pool</p>
              <p className="text-2xl font-bold text-[#CA8A04] font-mono-tabular mt-1.5">
                {formatINR(metrics.pendingRewardsValue)}
              </p>
            </div>
            <div className="bg-white border border-[#DCE7DF] rounded-xl p-5">
              <p className="text-xs text-[#5A6E61] font-medium">Active Material Categories</p>
              <p className="text-2xl font-bold text-[#111C15] font-mono-tabular mt-1.5">
                {state.materials.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#111C15]">
                Collection Breakdown by Category
              </h2>
              <MaterialCategoryChart data={metrics.categoryBreakdown} />
            </div>
            <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#111C15]">
                Booking Value Comparison
              </h2>
              <RewardTrendSvgChart bookings={state.bookings} />
            </div>
          </div>
        </div>
      )}

      {/* Tab: Demo Material Price Management */}
      {activeTab === 'prices' && (
        <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-xl text-[#111C15]">
                Demo Material Price Management
              </h2>
              <p className="text-xs text-[#4F6357] mt-0.5">
                Editing any rate immediately updates the calculator, price cards, and agent
                recalculation engine.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetMaterialRatesToDefault();
                setEditingMaterialId(null);
                showToast('Material rates restored to seeded Indian rupee defaults.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#14532D] bg-[#F4F8F5] hover:bg-[#E7F0EA] border border-[#DCE7DF] rounded-lg cursor-pointer self-start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Rates to Default</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E3ECE5] text-xs text-[#5A6E61]">
                  <th className="py-2.5 pr-4 font-semibold">Material</th>
                  <th className="py-2.5 pr-4 font-semibold">Category</th>
                  <th className="py-2.5 pr-4 font-semibold">Default</th>
                  <th className="py-2.5 pr-4 font-semibold">Current Demo Rate</th>
                  <th className="py-2.5 pr-4 font-semibold">Accepted Condition</th>
                  <th className="py-2.5 font-semibold text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3EF]">
                {state.materials.map((mat) => {
                  const isEditing = editingMaterialId === mat.id;
                  return (
                    <tr key={mat.id} className="hover:bg-[#F8FAF8]">
                      <td className="py-3 pr-4 font-semibold text-[#111C15]">{mat.name}</td>
                      <td className="py-3 pr-4 text-xs text-[#4F6357]">{mat.category}</td>
                      <td className="py-3 pr-4 font-mono-tabular text-xs text-[#5A6E61]">
                        ₹{mat.defaultRatePerKg}/kg
                      </td>
                      <td className="py-3 pr-4 font-mono-tabular font-bold text-[#14532D]">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.5"
                            min="1"
                            value={rateInput}
                            onChange={(e) => setRateInput(e.target.value)}
                            className="w-24 h-8 px-2 rounded border border-[#059669] text-sm"
                          />
                        ) : (
                          `₹${mat.ratePerKg}/kg`
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs text-[#4F6357] max-w-xs">
                        {isEditing ? (
                          <input
                            type="text"
                            value={conditionInput}
                            onChange={(e) => setConditionInput(e.target.value)}
                            className="w-full h-8 px-2 rounded border border-[#059669] text-xs"
                          />
                        ) : (
                          mat.acceptedCondition
                        )}
                      </td>
                      <td className="py-3 text-right">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => saveEditMaterial(mat)}
                              className="p-1.5 rounded bg-[#14532D] text-white cursor-pointer"
                              aria-label="Save material rate"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingMaterialId(null)}
                              className="p-1.5 rounded border border-[#DCE7DF] text-[#4F6357] cursor-pointer"
                              aria-label="Cancel edit"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEditMaterial(mat)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:text-[#059669] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Bookings & Agent Assignment */}
      {activeTab === 'bookings' && (
        <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-display font-bold text-xl text-[#111C15]">
              Booking Management &amp; Agent Assignment
            </h2>
            <p className="text-xs text-[#4F6357] mt-0.5">
              Assign simulated collection agents, advance booking milestones, and trigger simulated
              payouts.
            </p>
          </div>

          <div className="space-y-4">
            {state.bookings.map((b) => {
              const isPaid = b.status === 'Demo Payout Completed';
              const isCancelled = b.status === 'Cancelled';
              return (
                <div
                  key={b.id}
                  className="border border-[#E3ECE5] rounded-xl p-5 bg-[#F8FAF8] space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6E61]">
                        <span className="font-mono-tabular font-bold text-[#14532D]">{b.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#111C15]">{b.status}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {b.preferredDate} ({b.preferredTimeSlot})
                        </span>
                      </div>
                      <p className="font-semibold text-sm text-[#111C15]">
                        {b.customerName} — {b.locality} ({b.postalCode})
                      </p>
                      <p className="text-xs text-[#4F6357]">
                        Materials:{' '}
                        {b.items
                          .map(
                            (i) =>
                              `${i.materialName} (${i.verifiedKg ?? i.estimatedKg} kg × ₹${
                                i.verifiedRatePerKg ?? i.rateAtBooking
                              })`
                          )
                          .join(' · ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <div className="text-right mr-2">
                        <p className="text-[11px] text-[#5A6E61]">
                          {b.verifiedReward !== undefined ? 'Verified Reward' : 'Estimated'}
                        </p>
                        <p className="text-base font-bold text-[#14532D] font-mono-tabular">
                          {formatINR(b.verifiedReward ?? b.estimatedReward)}
                        </p>
                      </div>

                      {!isCancelled && !isPaid && (
                        <select
                          aria-label={`Assign demo agent for ${b.id}`}
                          value={b.assignedAgentId ?? ''}
                          onChange={(e) => {
                            if (e.target.value) {
                              assignAgentToBooking(b.id, e.target.value);
                              showToast(`Assigned simulated agent to ${b.id}.`);
                            }
                          }}
                          className="h-9 px-2.5 rounded-lg border border-[#D4E2D8] bg-white text-xs"
                        >
                          <option value="">Assign Demo Agent...</option>
                          {state.agents.map((ag) => (
                            <option key={ag.id} value={ag.id}>
                              {ag.name} ({ag.zone})
                            </option>
                          ))}
                        </select>
                      )}

                      {!isCancelled && !isPaid && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = advanceBookingStage(b.id);
                            if (res.payoutMessage) showToast(res.payoutMessage);
                            else if (res.updatedBooking) {
                              showToast(`${b.id} moved to ${res.updatedBooking.status}.`);
                            }
                          }}
                          className="px-3.5 py-2 text-xs font-semibold text-[#14532D] bg-white border border-[#CBD9CF] hover:border-[#059669] rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          Advance Stage
                        </button>
                      )}

                      {!isCancelled && !isPaid && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = simulateDemoPayout(b.id);
                            showToast(res.message);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          <Coins className="w-3.5 h-3.5 text-[#FACC15]" />
                          <span>Simulate Demo Payout</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Customer Records */}
      {activeTab === 'customers' && (
        <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#111C15]">
            Demo Customer Records &amp; Reward Summaries
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E3ECE5] text-xs text-[#5A6E61]">
                  <th className="py-2.5 pr-4 font-semibold">Customer Name</th>
                  <th className="py-2.5 pr-4 font-semibold">Locality</th>
                  <th className="py-2.5 pr-4 font-semibold">Demo Phone</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">Bookings</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">Estimated Value</th>
                  <th className="py-2.5 font-semibold text-right">Simulated Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3EF]">
                {customerRecords.map((c) => (
                  <tr key={c.name} className="hover:bg-[#F8FAF8]">
                    <td className="py-3 pr-4 font-semibold text-[#111C15]">{c.name}</td>
                    <td className="py-3 pr-4 text-xs text-[#4F6357]">{c.locality}</td>
                    <td className="py-3 pr-4 text-xs font-mono-tabular text-[#5A6E61]">
                      {c.phone}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-tabular">{c.bookingsCount}</td>
                    <td className="py-3 pr-4 text-right font-mono-tabular">
                      {formatINR(c.estimatedSum)}
                    </td>
                    <td className="py-3 text-right font-mono-tabular font-bold text-[#14532D]">
                      {formatINR(c.paidSum)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Recent Demo Transactions */}
      {activeTab === 'transactions' && (
        <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#111C15]">
            Simulated Transaction Ledger
          </h2>
          {state.transactions.length === 0 ? (
            <p className="text-sm text-[#5A6E61] py-6 text-center bg-[#F8FAF8] rounded-xl">
              No simulated transactions yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E3ECE5] text-xs text-[#5A6E61]">
                    <th className="py-2.5 pr-4 font-semibold">Transaction ID</th>
                    <th className="py-2.5 pr-4 font-semibold">Booking ID</th>
                    <th className="py-2.5 pr-4 font-semibold">Customer</th>
                    <th className="py-2.5 pr-4 font-semibold">Weight</th>
                    <th className="py-2.5 pr-4 font-semibold">Method</th>
                    <th className="py-2.5 pr-4 font-semibold">Timestamp</th>
                    <th className="py-2.5 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3EF]">
                  {state.transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-3 pr-4 font-mono-tabular text-xs font-semibold text-[#14532D]">
                        {tx.id}
                      </td>
                      <td className="py-3 pr-4 font-mono-tabular text-xs">{tx.bookingId}</td>
                      <td className="py-3 pr-4 text-xs font-medium">{tx.customerName}</td>
                      <td className="py-3 pr-4 font-mono-tabular text-xs">{formatKg(tx.totalKg)}</td>
                      <td className="py-3 pr-4 text-xs text-[#059669]">{tx.methodLabel}</td>
                      <td className="py-3 pr-4 font-mono-tabular text-xs text-[#5A6E61]">
                        {formatDateTime(tx.timestamp)}
                      </td>
                      <td className="py-3 text-right font-mono-tabular font-bold text-[#14532D]">
                        {formatINR(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal for Reset All Demo Data */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm reset all demo data"
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-[#DCE7DF]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-[#111C15]">
                  Restore Original Demo Data?
                </h3>
                <p className="text-sm text-[#4F6357] mt-1">
                  This clears your localStorage changes (custom material rates, new bookings,
                  verified weights, and simulated payouts) and restores the initial seed records.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-xs font-semibold text-[#374B3E] bg-[#F4F8F5] hover:bg-[#E7F0EA] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllDemoData();
                  setShowResetConfirm(false);
                  showToast('All demonstration data restored to original seed state.');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
