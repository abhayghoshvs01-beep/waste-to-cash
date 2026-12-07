import React from 'react';
import { ArrowRight, Info } from 'lucide-react';
import { MaterialCategoryChart, RewardTrendSvgChart } from '../components/DemoCharts';
import { SafeMediaImage } from '../components/MaterialIllustration';
import { formatINR, formatKg } from '../data/demoData';
import { useWasteStore } from '../store/WasteStoreContext';

const JOURNEY_STEPS = [
  {
    step: '01. Waste Segregation',
    detail: 'Households separate clean plastics, paper, metals, and glass bottles at source.',
  },
  {
    step: '02. Booking',
    detail: 'Users calculate estimated INR value and schedule a simulated collection window.',
  },
  {
    step: '03. Collection Simulation',
    detail: 'Booking moves through confirmation and simulated collection agent assignment.',
  },
  {
    step: '04. Weight Verification',
    detail: 'Demo agent logs verified sample weights to compare against customer estimates.',
  },
  {
    step: '05. Reward Calculation',
    detail: 'Final reward is computed transparently using verified weight × approved rate.',
  },
  {
    step: '06. Recycling Partner',
    detail: 'Sorted material streams are mapped to local recycling partner categories (demo).',
  },
];

export function AboutPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const { state, metrics } = useWasteStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Mission Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-xs font-semibold text-[#059669]">
            About Waste to Cash · College Project Demonstration
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[44px] leading-tight text-[#111C15]">
            Turning Household Recyclables into Transparent Circular Value
          </h1>
          <p className="text-sm sm:text-base text-[#415749] leading-relaxed">
            Waste to Cash is a demonstration web platform built to show how digital rate
            transparency, doorstep pickup scheduling, and clear weight verification can encourage
            responsible segregation of dry recyclables.
          </p>
          <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[#713F12]">
            <Info className="w-4 h-4 text-[#CA8A04] shrink-0 mt-0.5" />
            <p>
              All figures, environmental charts, partner counts, and payouts shown on this page are
              demonstration values generated from sample and local browser data. We do not claim
              that simulated waste was physically recycled.
            </p>
          </div>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onNavigate('/sell')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl cursor-pointer"
            >
              <span>Try the Calculator &amp; Booking Flow</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-[#DCE7DF]">
            <SafeMediaImage
              src="/src/assets/images/about_circular_sorting_1796651473767.jpg"
              alt="Clean modern materials recovery and circular recycling sorting facility"
              fallbackTitle="Circular Materials Recovery"
              fallbackSubtitle="Sorting plastics, cardboard, and metals for partner recovery."
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 6-Step Journey */}
      <section className="bg-white border border-[#DCE7DF] rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#111C15]">
            The Circular Recycling Journey
          </h2>
          <p className="text-sm text-[#4F6357] mt-1">
            Waste Segregation → Booking → Collection Simulation → Weight Verification → Reward
            Calculation → Recycling Partner
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {JOURNEY_STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-5 space-y-2"
            >
              <p className="text-xs font-mono-tabular font-semibold text-[#14532D]">{item.step}</p>
              <p className="text-sm text-[#415749] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Demonstration Impact Metrics */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#111C15]">
            Demonstration Impact Summary
          </h2>
          <p className="text-sm text-[#4F6357] mt-1">
            Explicitly computed from local demonstration records stored in your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#DCE7DF] rounded-xl p-5">
            <p className="text-xs text-[#5A6E61] font-medium">Demo Kilograms Collected</p>
            <p className="text-2xl font-bold text-[#14532D] font-mono-tabular mt-1.5">
              {formatKg(metrics.totalWasteCollectedKg)}
            </p>
            <p className="text-xs text-[#4F6357] mt-1">Demo metric from weighed records</p>
          </div>
          <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-5">
            <p className="text-xs text-[#713F12] font-medium">Simulated Rewards Issued</p>
            <p className="text-2xl font-bold text-[#14532D] font-mono-tabular mt-1.5">
              {formatINR(metrics.moneyRewardsDistributed)}
            </p>
            <p className="text-xs text-[#713F12] mt-1">Simulated INR payouts only</p>
          </div>
          <div className="bg-white border border-[#DCE7DF] rounded-xl p-5">
            <p className="text-xs text-[#5A6E61] font-medium">Completed Demo Bookings</p>
            <p className="text-2xl font-bold text-[#111C15] font-mono-tabular mt-1.5">
              {metrics.completedPickups}
            </p>
            <p className="text-xs text-[#4F6357] mt-1">Simulated end-to-end completions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-semibold text-base text-[#111C15]">
              Material-Wise Demo Breakdown
            </h3>
            <MaterialCategoryChart data={metrics.categoryBreakdown} />
          </div>
          <div className="bg-white border border-[#DCE7DF] rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-semibold text-base text-[#111C15]">
              Simulated Reward Progression
            </h3>
            <RewardTrendSvgChart bookings={state.bookings} />
          </div>
        </div>
      </section>
    </div>
  );
}
