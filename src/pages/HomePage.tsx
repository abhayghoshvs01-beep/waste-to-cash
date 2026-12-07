import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  Leaf,
  Scale,
  Truck,
} from 'lucide-react';
import { MaterialCategoryChart, RewardTrendSvgChart } from '../components/DemoCharts';
import { MaterialIllustration, SafeMediaImage } from '../components/MaterialIllustration';
import { WasteCalculator } from '../components/WasteCalculator';
import { formatINR, formatKg } from '../data/demoData';
import { useWasteStore } from '../store/WasteStoreContext';

const FAQ_ITEMS = [
  {
    q: 'Are the material prices and payouts on Waste to Cash real?',
    a: 'No. This is an academic and product demonstration website. All Indian Rupee rates (₹/kg), pickup timelines, weight checks, and wallet payouts are simulated locally using browser localStorage.',
  },
  {
    q: 'How is my estimated reward calculated?',
    a: 'Every item reward equals the entered weight in kilograms multiplied by the current demo rate per kilogram (for example, 10 kg PET bottles × ₹10 = ₹100). Total estimated reward is the sum of all added materials.',
  },
  {
    q: 'Why do verified weights in the Agent view differ from my estimate?',
    a: 'Customers enter manual estimates during booking without a connected scale. In the Agent simulation view, a collection agent can log verified sample weights to demonstrate how final payouts adjust.',
  },
  {
    q: 'Can I customize the demo material rates?',
    a: 'Yes. Visit Material Prices or the Admin Console (/admin) to edit any material rate in real time. Changes persist in localStorage and immediately update the calculator and booking estimator.',
  },
  {
    q: 'How do I reset the demonstration back to original sample data?',
    a: 'You can reset individual booking timelines on the Track Pickup page, reset rates on Material Prices, or restore the entire demo database from the Admin Console.',
  },
];

export function HomePage({ onNavigate }: { onNavigate: (to: string) => void }) {
  const { state, metrics, setDraftCalculatorItems } = useWasteStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const popularIds = [
    'pet-plastic-bottles',
    'newspaper',
    'cardboard',
    'iron-scrap',
    'aluminium-cans',
    'copper-wire',
  ];
  const popularMaterials = state.materials.filter((m) => popularIds.includes(m.id));

  const handleSellMaterial = (materialId: string) => {
    setDraftCalculatorItems([{ materialId, kgInput: '5' }]);
    onNavigate(`/sell?material=${materialId}`);
  };

  const scrollToCalculator = () => {
    const el = document.getElementById('home-calculator');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-[#E3ECE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="text-xs font-semibold text-[#059669] tracking-wide">
                Turn Your Recyclable Waste into Real Value · Interactive Demo
              </div>
              <h1 className="font-display font-bold text-[#111C15] tracking-tight leading-[1.1] text-4xl sm:text-5xl lg:text-[52px] [text-wrap:balance]">
                Waste to Cash — Your Waste, Your Reward.
              </h1>
              <p className="text-base sm:text-lg text-[#415749] leading-relaxed max-w-xl">
                Sell recyclable waste, schedule collection, and discover the value of every
                kilogram. Explore transparent Indian rupee rates, instant earnings math, and a
                simulated pickup-to-payout journey.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/sell')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Sell Your Waste</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollToCalculator}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#14532D] bg-[#FEFCE8] hover:bg-[#FEF08A] border border-[#FDE047] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Calculator className="w-4 h-4" />
                  <span>Calculate My Earnings</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/prices')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#14532D] bg-[#F4F8F5] hover:bg-[#E7F0EA] border border-[#DCE7DF] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>View Material Prices</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#DCE7DF] bg-[#ECFDF5] relative">
                <SafeMediaImage
                  src="/src/assets/images/hero_recycling_hub_1796651474640.jpg"
                  alt="Sorted PET plastic bottles, tied newspaper bundles, and aluminum cans inside a bright urban recycling studio"
                  fallbackTitle="Waste to Cash Collection Hub"
                  fallbackSubtitle="Organized sorting of plastics, paper, metals, and glass."
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-6 text-white">
                  <p className="text-xs font-medium text-[#FDE047]">
                    Simulated Circular Marketplace
                  </p>
                  <p className="text-sm font-medium mt-0.5 text-white/95">
                    14 recyclable material categories priced in INR/kg with live local persistence.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Demonstration Statistics row */}
          <div className="mt-10 pt-8 border-t border-[#E6EEE8]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-[#14532D]">
                Demonstration Statistics
              </h2>
              <p className="text-xs text-[#5A6E61]">
                Calculated live from sample &amp; user-created bookings in localStorage
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-5">
                <p className="text-xs font-medium text-[#5A6E61]">Total Waste Collected (Demo)</p>
                <p className="text-2xl font-bold text-[#14532D] font-mono-tabular mt-2">
                  {formatKg(metrics.totalWasteCollectedKg)}
                </p>
                <p className="text-xs text-[#4F6357] mt-1">Across weighed &amp; completed pickups</p>
              </div>

              <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-5">
                <p className="text-xs font-medium text-[#713F12]">
                  Money Rewards Distributed (Demo)
                </p>
                <p className="text-2xl font-bold text-[#14532D] font-mono-tabular mt-2">
                  {formatINR(metrics.moneyRewardsDistributed)}
                </p>
                <p className="text-xs text-[#713F12] mt-1">Simulated wallet payouts completed</p>
              </div>

              <div className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-5">
                <p className="text-xs font-medium text-[#5A6E61]">Completed Pickups (Demo)</p>
                <p className="text-2xl font-bold text-[#14532D] font-mono-tabular mt-2">
                  {metrics.completedPickups}
                </p>
                <p className="text-xs text-[#4F6357] mt-1">
                  Out of {state.bookings.length} total demo bookings
                </p>
              </div>

              <div className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-5">
                <p className="text-xs font-medium text-[#5A6E61]">Recycling Partners (Demo)</p>
                <p className="text-2xl font-bold text-[#14532D] font-mono-tabular mt-2">
                  {metrics.recyclingPartners}
                </p>
                <p className="text-xs text-[#4F6357] mt-1">Simulated local recovery hubs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Waste-to-Cash Calculator */}
      <section id="home-calculator" className="py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <WasteCalculator
            compact
            onProceedToBooking={() => onNavigate('/sell#booking-form')}
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="py-14 bg-white border-y border-[#E3ECE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111C15]">
              How Waste to Cash Works
            </h2>
            <p className="text-sm sm:text-base text-[#4F6357] mt-2">
              A transparent, step-by-step demonstration from household segregation to simulated
              cash reward.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: '01. Segregate & Estimate',
                title: 'Sort dry recyclables',
                body: 'Separate clean plastics, paper, metals, and glass bottles. Enter manual weights in the calculator to preview your INR reward.',
                icon: <Scale className="w-5 h-5 text-[#059669]" />,
              },
              {
                num: '02. Schedule Demo Pickup',
                title: 'Book a collection slot',
                body: 'Choose a date and time window on the Sell Waste page to generate a trackable local booking ID.',
                icon: <Truck className="w-5 h-5 text-[#059669]" />,
              },
              {
                num: '03. Simulated Weighing',
                title: 'Agent weight check',
                body: 'Track your pickup through 7 demo stages and test verified weight adjustments inside the Agent simulation view.',
                icon: <CheckCircle2 className="w-5 h-5 text-[#059669]" />,
              },
              {
                num: '04. Simulated Payout',
                title: 'Wallet credit record',
                body: 'Trigger a simulated payout to log a completed transaction in the customer wallet and impact charts.',
                icon: <IndianRupee className="w-5 h-5 text-[#CA8A04]" />,
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-[#F8FAF8] border border-[#E3ECE5] rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#14532D] font-mono-tabular">
                      {step.num}
                    </span>
                    {step.icon}
                  </div>
                  <h3 className="font-display font-semibold text-lg text-[#111C15]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#4F6357] leading-relaxed">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Materials */}
      <section className="py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111C15]">
                Popular Recyclable Materials
              </h2>
              <p className="text-sm text-[#4F6357] mt-1.5">
                Sample demonstration rates in ₹/kg. Edit rates anytime from Material Prices or Admin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/prices')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:text-[#059669] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>View all {state.materials.length} materials</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="rounded-2xl overflow-hidden border border-[#DCE7DF] bg-white grid grid-cols-1 sm:grid-cols-5">
              <div className="sm:col-span-2 min-h-[160px]">
                <SafeMediaImage
                  src="/src/assets/images/material_plastic_paper_1796651474126.jpg"
                  alt="Rinsed PET bottles, HDPE containers, tied newspapers, and folded cardboard"
                  fallbackTitle="Plastics & Paper"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-3 p-6 flex flex-col justify-center space-y-2">
                <span className="text-xs font-medium text-[#059669]">
                  Plastics &amp; Paper Streams
                </span>
                <h3 className="font-display font-bold text-lg text-[#111C15]">
                  Clean Household Packaging &amp; Print
                </h3>
                <p className="text-sm text-[#4F6357]">
                  Rinse PET and HDPE containers and bundle dry newspapers or cardboard to keep
                  materials ready for demo collection.
                </p>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#DCE7DF] bg-white grid grid-cols-1 sm:grid-cols-5">
              <div className="sm:col-span-2 min-h-[160px]">
                <SafeMediaImage
                  src="/src/assets/images/material_metals_glass_1796651474580.jpg"
                  alt="Sorted aluminum cans, copper wire coils, brass hardware, and clear glass bottles"
                  fallbackTitle="Metals & Glass"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-3 p-6 flex flex-col justify-center space-y-2">
                <span className="text-xs font-medium text-[#CA8A04]">
                  High-Value Metals &amp; Glass
                </span>
                <h3 className="font-display font-bold text-lg text-[#111C15]">
                  Copper, Brass, Aluminium &amp; Glass
                </h3>
                <p className="text-sm text-[#4F6357]">
                  Non-ferrous metals such as stripped copper wire (₹500/kg demo rate) and brass
                  carry the highest sample rewards.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {popularMaterials.map((mat) => (
              <div
                key={mat.id}
                className="bg-white border border-[#DCE7DF] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#059669] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <MaterialIllustration iconKey={mat.iconKey} category={mat.category} />
                    <div>
                      <div className="text-xs text-[#5A6E61]">{mat.category}</div>
                      <h3 className="font-display font-semibold text-base text-[#111C15] mt-0.5">
                        {mat.name}
                      </h3>
                    </div>
                  </div>
                  <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-lg px-2.5 py-1 text-right shrink-0">
                    <span className="text-sm font-bold text-[#14532D] font-mono-tabular">
                      ₹{mat.ratePerKg}
                    </span>
                    <span className="text-[11px] text-[#713F12] block leading-none">/kg</span>
                  </div>
                </div>

                <p className="text-xs text-[#4F6357] leading-relaxed">{mat.acceptedCondition}</p>

                <button
                  type="button"
                  onClick={() => handleSellMaterial(mat.id)}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-[#14532D] bg-[#ECFDF5] hover:bg-[#14532D] hover:text-white border border-[#A7F3D0] rounded-lg transition-colors cursor-pointer"
                >
                  Sell This Material
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits & Environmental Impact Charts */}
      <section className="py-14 bg-white border-y border-[#E3ECE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111C15]">
                  Customer Benefits &amp; Demo Impact
                </h2>
                <p className="text-sm text-[#4F6357] mt-2 leading-relaxed">
                  Designed to demonstrate how transparent pricing motivates household waste
                  segregation. All charts reflect local demonstration records only.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    title: 'Transparent Rate Discovery',
                    desc: 'Compare category rates before scheduling so households know how each kilogram is valued.',
                  },
                  {
                    title: 'Doorstep Collection Workflow',
                    desc: 'Book a convenient morning, afternoon, or evening slot and track all 7 demo milestones.',
                  },
                  {
                    title: 'Verified Weight Accountability',
                    desc: 'Inspect estimated vs. verified sample weights side-by-side before simulated payouts.',
                  },
                ].map((benefit) => (
                  <div
                    key={benefit.title}
                    className="flex items-start gap-3 p-4 rounded-xl bg-[#F8FAF8] border border-[#E3ECE5]"
                  >
                    <Leaf className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#111C15]">{benefit.title}</h3>
                      <p className="text-xs text-[#4F6357] mt-1 leading-relaxed">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="bg-[#F8FAF8] border border-[#DCE7DF] rounded-2xl p-6">
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div>
                    <h3 className="font-display font-semibold text-base text-[#111C15]">
                      Material Category Breakdown (Demo Data)
                    </h3>
                    <p className="text-xs text-[#5A6E61]">
                      Simulated kilograms &amp; rupee value across active demo bookings
                    </p>
                  </div>
                </div>
                <MaterialCategoryChart data={metrics.categoryBreakdown} />
              </div>

              <div className="bg-[#F8FAF8] border border-[#DCE7DF] rounded-2xl p-6">
                <div className="mb-4">
                  <h3 className="font-display font-semibold text-base text-[#111C15]">
                    Estimated vs. Verified Demo Payouts
                  </h3>
                  <p className="text-xs text-[#5A6E61]">
                    Recent demonstration bookings plotted in Indian Rupees (₹)
                  </p>
                </div>
                <RewardTrendSvgChart bookings={state.bookings} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111C15]">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-[#4F6357] mt-1.5">
              Key details about how this Waste to Cash college project demonstration operates.
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white border border-[#DCE7DF] rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAF8] transition-colors cursor-pointer"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#111C15]">
                      {item.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#059669] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#5A6E61] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#4F6357] leading-relaxed border-t border-[#EFF4F0] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
