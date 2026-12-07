import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  CheckCircle2,
  Coins,
  Eye,
  LayoutDashboard,
  PackageCheck,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { MaterialCategoryChart } from '../components/DemoCharts';
import { RoleSwitcherBar } from '../components/RoleSwitcherBar';
import { formatDateTime, formatINR, formatKg } from '../data/demoData';
import { useWasteStore } from '../store/WasteStoreContext';
import { DemoBooking } from '../types/waste';

type DashboardTab = 'overview' | 'book' | 'pickups' | 'rewards' | 'profile';

export function CustomerDashboardPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const {
    state,
    metrics,
    cancelBooking,
    simulateDemoPayout,
    updateCustomerProfile,
  } = useWasteStore();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [selectedBooking, setSelectedBooking] = useState<DemoBooking | null>(null);
  const [payoutNotice, setPayoutNotice] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState(state.customerProfile);
  const [profileSaved, setProfileSaved] = useState(false);

  const customerBookings = state.bookings.filter(
    (b) => b.customerId === state.customerProfile.id || b.customerName === state.customerProfile.name
  );

  const totalBookingsCount = customerBookings.length;
  const totalEstimated = customerBookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + b.estimatedReward, 0);
  const simulatedPaidTotal = customerBookings
    .filter((b) => b.status === 'Demo Payout Completed')
    .reduce((sum, b) => sum + (b.verifiedReward ?? b.estimatedReward), 0);
  const pendingPickupsCount = customerBookings.filter(
    (b) => b.status !== 'Demo Payout Completed' && b.status !== 'Cancelled'
  ).length;
  const pendingRewardsTotal = customerBookings
    .filter((b) => b.status !== 'Demo Payout Completed' && b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (b.verifiedReward ?? b.estimatedReward), 0);

  const customerTransactions = state.transactions.filter((t) =>
    customerBookings.some((b) => b.id === t.bookingId)
  );

  const handleSimulatePayout = (bookingId: string) => {
    const res = simulateDemoPayout(bookingId);
    setPayoutNotice(res.message);
  };

  const handleCancel = (bookingId: string) => {
    const ok = cancelBooking(bookingId);
    if (ok) {
      setPayoutNotice(`Demo booking ${bookingId} has been cancelled.`);
      if (selectedBooking?.id === bookingId) setSelectedBooking(null);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile(profileForm);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 3000);
  };

  const SIDEBAR_ITEMS: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'book', label: 'Book Pickup', icon: <CalendarPlus className="w-4 h-4" /> },
    { id: 'pickups', label: 'My Pickups', icon: <PackageCheck className="w-4 h-4" /> },
    { id: 'rewards', label: 'Rewards History', icon: <Wallet className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <RoleSwitcherBar currentRouteRole="customer" onNavigate={onNavigate} />

      {payoutNotice && (
        <div
          role="status"
          className="mb-6 bg-[#ECFDF5] border border-[#6EE7B7] text-[#065F46] rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
            <span>{payoutNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setPayoutNotice(null)}
            aria-label="Close message"
            className="cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white border border-[#DCE7DF] rounded-2xl p-4 space-y-2">
          <div className="px-3 py-2 border-b border-[#EEF3EF] mb-2">
            <p className="text-xs text-[#5A6E61]">Customer Workspace</p>
            <p className="font-display font-bold text-base text-[#111C15] truncate">
              {state.customerProfile.name}
            </p>
          </div>
          <nav aria-label="Customer Dashboard Sections" className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#374B3E] hover:bg-[#F4F8F5] hover:text-[#14532D]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display font-bold text-2xl text-[#111C15]">
                    Welcome back, {state.customerProfile.name}
                  </h1>
                  <p className="text-sm text-[#4F6357] mt-1">
                    Track your local demo pickups, compare estimated vs. simulated paid rewards, and
                    schedule new collections.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/sell')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Schedule Demo Pickup</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* KPI Strip: Clearly distinguishing Estimated, Pending, and Simulated Paid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-[#DCE7DF] rounded-xl p-5">
                  <p className="text-xs text-[#5A6E61] font-medium">Demo Bookings</p>
                  <p className="text-2xl font-bold text-[#111C15] font-mono-tabular mt-1.5">
                    {totalBookingsCount}
                  </p>
                  <p className="text-xs text-[#4F6357] mt-1">
                    {pendingPickupsCount} pending pickup{pendingPickupsCount === 1 ? '' : 's'}
                  </p>
                </div>

                <div className="bg-white border border-[#DCE7DF] rounded-xl p-5">
                  <p className="text-xs text-[#5A6E61] font-medium">Total Estimated Reward</p>
                  <p className="text-2xl font-bold text-[#14532D] font-mono-tabular mt-1.5">
                    {formatINR(totalEstimated)}
                  </p>
                  <p className="text-xs text-[#4F6357] mt-1">Based on customer weight estimates</p>
                </div>

                <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-5">
                  <p className="text-xs text-[#713F12] font-medium">Simulated Paid Rewards</p>
                  <p className="text-2xl font-bold text-[#14532D] font-mono-tabular mt-1.5">
                    {formatINR(simulatedPaidTotal)}
                  </p>
                  <p className="text-xs text-[#713F12] mt-1">Demo payouts completed (non-cash)</p>
                </div>

                <div className="bg-white border border-[#DCE7DF] rounded-xl p-5">
                  <p className="text-xs text-[#5A6E61] font-medium">Pending Demo Rewards</p>
                  <p className="text-2xl font-bold text-[#CA8A04] font-mono-tabular mt-1.5">
                    {formatINR(pendingRewardsTotal)}
                  </p>
                  <p className="text-xs text-[#4F6357] mt-1">Awaiting payout stage</p>
                </div>
              </div>

              {/* Recent Bookings */}
              <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg text-[#111C15]">Recent Pickups</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('pickups')}
                    className="text-xs font-semibold text-[#14532D] hover:text-[#059669] cursor-pointer"
                  >
                    View all bookings
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E3ECE5] text-xs text-[#5A6E61]">
                        <th className="py-2.5 pr-4 font-semibold">Booking ID</th>
                        <th className="py-2.5 pr-4 font-semibold">Date</th>
                        <th className="py-2.5 pr-4 font-semibold">Status</th>
                        <th className="py-2.5 pr-4 font-semibold text-right">Estimated</th>
                        <th className="py-2.5 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3EF]">
                      {customerBookings.slice(0, 4).map((b) => (
                        <tr key={b.id} className="hover:bg-[#F8FAF8]">
                          <td className="py-3 pr-4 font-mono-tabular font-semibold text-[#14532D]">
                            {b.id}
                          </td>
                          <td className="py-3 pr-4 text-xs text-[#4F6357] font-mono-tabular">
                            {b.preferredDate}
                          </td>
                          <td className="py-3 pr-4 text-xs font-medium text-[#111C15]">
                            {b.status}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono-tabular font-semibold">
                            {formatINR(b.estimatedReward)}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => onNavigate(`/track?id=${b.id}`)}
                              className="text-xs font-semibold text-[#059669] hover:text-[#14532D] cursor-pointer"
                            >
                              Track
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Material Breakdown & Environmental Activity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg text-[#111C15]">
                    Material Breakdown (Demo Totals)
                  </h2>
                  <MaterialCategoryChart data={metrics.categoryBreakdown} />
                </div>

                <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg text-[#111C15]">
                    Environmental Activity Summary
                  </h2>
                  <p className="text-xs text-[#5A6E61]">
                    Demonstration summary computed from sample &amp; user-submitted pickups.
                  </p>
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between py-2 border-b border-[#EEF3EF] text-sm">
                      <span className="text-[#4F6357]">Demo Weight Logged</span>
                      <span className="font-bold text-[#14532D] font-mono-tabular">
                        {formatKg(metrics.totalWasteCollectedKg)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-[#EEF3EF] text-sm">
                      <span className="text-[#4F6357]">Completed Demo Pickups</span>
                      <span className="font-bold text-[#14532D] font-mono-tabular">
                        {metrics.completedPickups}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 text-sm">
                      <span className="text-[#4F6357]">Simulated Value Unlocked</span>
                      <span className="font-bold text-[#14532D] font-mono-tabular">
                        {formatINR(metrics.moneyRewardsDistributed)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'book' && (
            <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 sm:p-8 space-y-5">
              <h1 className="font-display font-bold text-2xl text-[#111C15]">
                Book a New Demo Pickup
              </h1>
              <p className="text-sm text-[#4F6357] max-w-2xl">
                Use the interactive Waste-to-Cash calculator and pickup scheduler to estimate your
                earnings and generate a trackable demo booking ID.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/sell')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl cursor-pointer"
                >
                  <span>Open Calculator &amp; Booking Form</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/prices')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#14532D] bg-[#F4F8F5] hover:bg-[#E7F0EA] border border-[#DCE7DF] rounded-xl cursor-pointer"
                >
                  <span>Browse Material Prices</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'pickups' && (
            <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-display font-bold text-2xl text-[#111C15]">
                    My Demo Pickups
                  </h1>
                  <p className="text-xs text-[#5A6E61] mt-0.5">
                    Cancel eligible bookings in Requested/Confirmed status or open live tracking.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/sell')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer self-start"
                >
                  New Demo Booking
                </button>
              </div>

              {customerBookings.length === 0 ? (
                <div className="py-10 text-center bg-[#F8FAF8] rounded-xl border border-[#E3ECE5]">
                  <p className="text-sm font-semibold text-[#111C15]">No demo pickups yet.</p>
                  <button
                    type="button"
                    onClick={() => onNavigate('/sell')}
                    className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#14532D] rounded-lg cursor-pointer"
                  >
                    Schedule First Pickup
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {customerBookings.map((b) => {
                    const canCancel =
                      b.status === 'Booking Requested' || b.status === 'Booking Confirmed';
                    return (
                      <div
                        key={b.id}
                        className="border border-[#E3ECE5] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#F8FAF8]"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6E61]">
                            <span className="font-mono-tabular font-bold text-[#14532D]">
                              {b.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{b.preferredDate}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#111C15]">{b.status}</span>
                          </div>
                          <p className="text-sm font-medium text-[#111C15]">
                            {b.items.map((i) => `${i.materialName} (${i.estimatedKg}kg)`).join(', ')}
                          </p>
                          <p className="text-xs text-[#4F6357]">
                            Estimated: <span className="font-mono-tabular font-semibold">{formatINR(b.estimatedReward)}</span>
                            {b.verifiedReward !== undefined && (
                              <>
                                {' '}
                                · Verified:{' '}
                                <span className="font-mono-tabular font-semibold text-[#14532D]">
                                  {formatINR(b.verifiedReward)}
                                </span>
                              </>
                            )}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(b)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#14532D] bg-white border border-[#D4E2D8] rounded-lg hover:bg-[#F4F8F5] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Summary</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate(`/track?id=${b.id}`)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
                          >
                            Track
                          </button>
                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => handleCancel(b.id)}
                              className="px-3 py-1.5 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-lg cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'rewards' && (
            <div className="space-y-6">
              {/* Simulated Wallet */}
              <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="font-display font-bold text-2xl text-[#111C15]">
                      Demo Reward Wallet
                    </h1>
                    <p className="text-xs text-[#5A6E61] mt-1">
                      Simulated wallet ledger only. No real bank account, UPI, or money transfer
                      is connected.
                    </p>
                  </div>
                  <Coins className="w-7 h-7 text-[#CA8A04]" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-4">
                    <p className="text-xs text-[#5A6E61]">Estimated Rewards</p>
                    <p className="text-xl font-bold text-[#111C15] font-mono-tabular mt-1">
                      {formatINR(totalEstimated)}
                    </p>
                  </div>
                  <div className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-4">
                    <p className="text-xs text-[#5A6E61]">Pending Rewards</p>
                    <p className="text-xl font-bold text-[#CA8A04] font-mono-tabular mt-1">
                      {formatINR(pendingRewardsTotal)}
                    </p>
                  </div>
                  <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-4">
                    <p className="text-xs text-[#713F12]">Simulated Completed Rewards</p>
                    <p className="text-xl font-bold text-[#14532D] font-mono-tabular mt-1">
                      {formatINR(simulatedPaidTotal)}
                    </p>
                  </div>
                </div>

                {/* Bookings eligible for Simulated Demo Payout */}
                {customerBookings.some((b) => b.status === 'Reward Calculated') && (
                  <div className="bg-[#ECFDF5] border border-[#6EE7B7] rounded-xl p-4 space-y-3">
                    <p className="text-xs font-semibold text-[#065F46]">
                      Ready for Simulated Payout
                    </p>
                    {customerBookings
                      .filter((b) => b.status === 'Reward Calculated')
                      .map((b) => (
                        <div
                          key={b.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#A7F3D0] rounded-lg p-3"
                        >
                          <div className="text-xs">
                            <span className="font-mono-tabular font-bold text-[#14532D]">
                              {b.id}
                            </span>
                            <span className="mx-2 text-[#5A6E61]">·</span>
                            <span>
                              Verified reward:{' '}
                              <strong className="font-mono-tabular">
                                {formatINR(b.verifiedReward ?? b.estimatedReward)}
                              </strong>
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSimulatePayout(b.id)}
                            className="px-4 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer whitespace-nowrap"
                          >
                            Simulate Demo Payout
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Transaction History */}
              <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-4">
                <h2 className="font-display font-bold text-lg text-[#111C15]">
                  Simulated Transaction History
                </h2>

                {customerTransactions.length === 0 ? (
                  <p className="text-sm text-[#5A6E61] py-6 text-center bg-[#F8FAF8] rounded-xl">
                    No simulated payout transactions recorded yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#E3ECE5] text-xs text-[#5A6E61]">
                          <th className="py-2.5 pr-4 font-semibold">Transaction ID</th>
                          <th className="py-2.5 pr-4 font-semibold">Booking</th>
                          <th className="py-2.5 pr-4 font-semibold">Status</th>
                          <th className="py-2.5 pr-4 font-semibold">Timestamp</th>
                          <th className="py-2.5 font-semibold text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF3EF]">
                        {customerTransactions.map((tx) => (
                          <tr key={tx.id}>
                            <td className="py-3 pr-4 font-mono-tabular text-xs font-semibold text-[#14532D]">
                              {tx.id}
                            </td>
                            <td className="py-3 pr-4 font-mono-tabular text-xs">{tx.bookingId}</td>
                            <td className="py-3 pr-4 text-xs text-[#059669] font-medium">
                              {tx.status}
                            </td>
                            <td className="py-3 pr-4 text-xs text-[#5A6E61] font-mono-tabular">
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
            </div>
          )}

          {activeTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-5"
            >
              <div>
                <h1 className="font-display font-bold text-2xl text-[#111C15]">
                  Demo Customer Profile
                </h1>
                <p className="text-xs text-[#5A6E61] mt-1">
                  Saved locally in your browser to pre-fill the demo pickup form. Do not enter real
                  personal credentials.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#17281D] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17281D] mb-1">
                    Demo Email
                  </label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17281D] mb-1">
                    Demo Phone
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17281D] mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={profileForm.postalCode}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, postalCode: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm font-mono-tabular"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#17281D] mb-1">
                    Default Pickup Address
                  </label>
                  <input
                    type="text"
                    value={profileForm.defaultAddress}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, defaultAddress: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#17281D] mb-1">
                    Locality
                  </label>
                  <input
                    type="text"
                    value={profileForm.locality}
                    onChange={(e) => setProfileForm({ ...profileForm, locality: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#D4E2D8] text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl cursor-pointer"
                >
                  Save Demo Profile
                </button>
                {profileSaved && (
                  <span className="text-xs font-semibold text-[#059669]">
                    Profile updated in localStorage.
                  </span>
                )}
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Booking Summary Modal */}
      {selectedBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Booking summary for ${selectedBooking.id}`}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-[#DCE7DF]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono-tabular text-[#5A6E61]">{selectedBooking.id}</p>
                <h3 className="font-display font-bold text-lg text-[#111C15]">
                  Demo Booking Summary
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                className="p-1.5 rounded-lg hover:bg-[#F4F8F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-[#4F6357] space-y-1">
              <p>
                <strong>Status:</strong> {selectedBooking.status}
              </p>
              <p>
                <strong>Address:</strong> {selectedBooking.pickupAddress},{' '}
                {selectedBooking.locality}
              </p>
              <p>
                <strong>Slot:</strong> {selectedBooking.preferredDate} ·{' '}
                {selectedBooking.preferredTimeSlot}
              </p>
            </div>

            <ul className="divide-y divide-[#EEF3EF] border-y border-[#E3ECE5] py-2 text-xs">
              {selectedBooking.items.map((item) => (
                <li key={item.materialId} className="py-2 flex justify-between">
                  <span>
                    {item.materialName} ({item.verifiedKg ?? item.estimatedKg} kg)
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#14532D]">
                    {formatINR(
                      (item.verifiedKg ?? item.estimatedKg) *
                        (item.verifiedRatePerKg ?? item.rateAtBooking)
                    )}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-semibold text-[#111C15]">
                {selectedBooking.verifiedReward !== undefined
                  ? 'Verified Demo Reward'
                  : 'Estimated Demo Reward'}
              </span>
              <span className="text-lg font-bold text-[#14532D] font-mono-tabular">
                {formatINR(selectedBooking.verifiedReward ?? selectedBooking.estimatedReward)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
