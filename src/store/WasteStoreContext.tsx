import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createInitialDemoState,
  SCHEMA_VERSION,
  SEED_MATERIALS,
  STORAGE_KEY,
} from '../data/demoData';
import {
  BOOKING_STAGES,
  BookingMaterialLine,
  BookingStage,
  BookingStatus,
  DemoBooking,
  DemoCustomerProfile,
  DemoRole,
  DemoTransaction,
  MaterialCategory,
  MaterialItem,
  WasteToCashState,
} from '../types/waste';

export interface CreateBookingPayload {
  customerName: string;
  contactNumber: string;
  pickupAddress: string;
  locality: string;
  postalCode: string;
  preferredDate: string;
  preferredTimeSlot: string;
  additionalInstructions: string;
  items: { materialId: string; estimatedKg: number }[];
}

export interface DemoMetricsSummary {
  totalWasteCollectedKg: number;
  moneyRewardsDistributed: number;
  completedPickups: number;
  recyclingPartners: number;
  totalEstimatedAcrossBookings: number;
  pendingRewardsValue: number;
  categoryBreakdown: { category: MaterialCategory; kg: number; value: number }[];
}

interface WasteStoreContextValue {
  state: WasteToCashState;
  isHydrated: boolean;
  metrics: DemoMetricsSummary;
  draftCalculatorItems: { materialId: string; kgInput: string }[];
  setDraftCalculatorItems: React.Dispatch<
    React.SetStateAction<{ materialId: string; kgInput: string }[]>
  >;
  setActiveRole: (role: DemoRole) => void;
  updateMaterialRate: (materialId: string, newRate: number, newCondition?: string) => void;
  resetMaterialRatesToDefault: () => void;
  createBooking: (payload: CreateBookingPayload) => DemoBooking;
  advanceBookingStage: (bookingId: string) => {
    updatedBooking: DemoBooking | null;
    payoutMessage?: string;
  };
  simulateDemoPayout: (bookingId: string) => {
    success: boolean;
    message: string;
    transaction?: DemoTransaction;
  };
  cancelBooking: (bookingId: string) => boolean;
  resetBookingToRequested: (bookingId: string) => void;
  assignAgentToBooking: (bookingId: string, agentId: string) => void;
  updateVerifiedWeights: (
    bookingId: string,
    verifiedWeights: Record<string, number>
  ) => DemoBooking | null;
  updateCustomerProfile: (profile: DemoCustomerProfile) => void;
  resetAllDemoData: () => void;
}

const WasteStoreContext = createContext<WasteStoreContextValue | null>(null);

function isValidStoredState(raw: unknown): raw is WasteToCashState {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Partial<WasteToCashState>;
  if (candidate.version !== SCHEMA_VERSION) return false;
  if (!Array.isArray(candidate.materials) || candidate.materials.length === 0) return false;
  if (!Array.isArray(candidate.bookings)) return false;
  if (!Array.isArray(candidate.transactions)) return false;
  if (!candidate.customerProfile || typeof candidate.customerProfile.name !== 'string') return false;
  return true;
}

export function WasteStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WasteToCashState>(() => createInitialDemoState());
  const [isHydrated, setIsHydrated] = useState(false);
  const [draftCalculatorItems, setDraftCalculatorItems] = useState<
    { materialId: string; kgInput: string }[]
  >([
    { materialId: 'pet-plastic-bottles', kgInput: '10' },
    { materialId: 'newspaper', kgInput: '5' },
  ]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (isValidStoredState(parsed)) {
          setState(parsed);
        } else {
          const fresh = createInitialDemoState();
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
          setState(fresh);
        }
      } else {
        const fresh = createInitialDemoState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      }
    } catch {
      const fresh = createInitialDemoState();
      setState(fresh);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues cleanly in demo mode
    }
  }, [state, isHydrated]);

  const setActiveRole = useCallback((role: DemoRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const updateMaterialRate = useCallback(
    (materialId: string, newRate: number, newCondition?: string) => {
      if (!Number.isFinite(newRate) || newRate <= 0) return;
      const rounded = Math.round(newRate * 100) / 100;
      setState((prev) => ({
        ...prev,
        materials: prev.materials.map((m) =>
          m.id === materialId
            ? {
                ...m,
                ratePerKg: rounded,
                acceptedCondition: newCondition !== undefined ? newCondition : m.acceptedCondition,
              }
            : m
        ),
      }));
    },
    []
  );

  const resetMaterialRatesToDefault = useCallback(() => {
    setState((prev) => ({
      ...prev,
      materials: SEED_MATERIALS.map((seed) => ({ ...seed })),
    }));
  }, []);

  const createBooking = useCallback(
    (payload: CreateBookingPayload): DemoBooking => {
      const nowIso = new Date().toISOString();
      const lines: BookingMaterialLine[] = [];
      let estimatedReward = 0;

      for (const entry of payload.items) {
        const mat = state.materials.find((m) => m.id === entry.materialId);
        if (!mat || !Number.isFinite(entry.estimatedKg) || entry.estimatedKg <= 0) continue;
        const kg = Math.round(entry.estimatedKg * 100) / 100;
        estimatedReward += kg * mat.ratePerKg;
        lines.push({
          materialId: mat.id,
          materialName: mat.name,
          category: mat.category,
          rateAtBooking: mat.ratePerKg,
          estimatedKg: kg,
        });
      }

      const maxNum = state.bookings.reduce((max, b) => {
        const match = b.id.match(/(\d+)$/);
        const num = match ? Number(match[1]) : 100;
        return Math.max(max, num);
      }, 105);

      const newId = `WTC-2026-${maxNum + 1}`;
      const newBooking: DemoBooking = {
        id: newId,
        customerId: state.customerProfile.id,
        customerName: payload.customerName.trim(),
        contactNumber: payload.contactNumber.trim(),
        pickupAddress: payload.pickupAddress.trim(),
        locality: payload.locality.trim(),
        postalCode: payload.postalCode.trim(),
        preferredDate: payload.preferredDate,
        preferredTimeSlot: payload.preferredTimeSlot,
        additionalInstructions: payload.additionalInstructions.trim(),
        items: lines,
        estimatedReward: Math.round(estimatedReward * 100) / 100,
        status: 'Booking Requested',
        createdAt: nowIso,
        updatedAt: nowIso,
        stageHistory: [
          {
            status: 'Booking Requested',
            timestamp: nowIso,
            note: 'Demo pickup booking submitted locally.',
          },
        ],
      };

      setState((prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
      }));

      return newBooking;
    },
    [state.bookings, state.customerProfile.id, state.materials]
  );

  const buildCompletedTransaction = (
    booking: DemoBooking,
    nowIso: string,
    txCount: number
  ): DemoTransaction => {
    const payoutAmount = booking.verifiedReward ?? booking.estimatedReward;
    const totalKg = booking.items.reduce(
      (sum, item) => sum + (item.verifiedKg ?? item.estimatedKg),
      0
    );
    return {
      id: `TXN-DEMO-${901 + txCount + Math.floor(Math.random() * 90)}`,
      bookingId: booking.id,
      customerName: booking.customerName,
      amount: Math.round(payoutAmount * 100) / 100,
      totalKg: Math.round(totalKg * 100) / 100,
      status: 'Simulated Paid',
      methodLabel: 'Demo Wallet Credit (Simulated)',
      timestamp: nowIso,
      note: 'Demo payout completed successfully. No real money was transferred.',
    };
  };

  const advanceBookingStage = useCallback(
    (bookingId: string): { updatedBooking: DemoBooking | null; payoutMessage?: string } => {
      let updated: DemoBooking | null = null;
      let payoutMessage: string | undefined;

      setState((prev) => {
        const target = prev.bookings.find((b) => b.id === bookingId);
        if (!target || target.status === 'Cancelled') return prev;
        const currentIdx = BOOKING_STAGES.indexOf(target.status as BookingStage);
        if (currentIdx === -1 || currentIdx >= BOOKING_STAGES.length - 1) return prev;

        const nextStage = BOOKING_STAGES[currentIdx + 1];
        const nowIso = new Date().toISOString();

        let nextItems = target.items;
        let nextVerifiedReward = target.verifiedReward;
        let nextAgentId = target.assignedAgentId;
        let nextAgentName = target.assignedAgentName;

        if (nextStage === 'Collection Agent Assigned' && !nextAgentId) {
          const fallbackAgent = prev.agents[0];
          if (fallbackAgent) {
            nextAgentId = fallbackAgent.id;
            nextAgentName = fallbackAgent.name;
          }
        }

        if (nextStage === 'Waste Weighed' || nextStage === 'Reward Calculated') {
          nextItems = target.items.map((item) => {
            const currentMaterial = prev.materials.find((m) => m.id === item.materialId);
            const activeRate = currentMaterial ? currentMaterial.ratePerKg : item.rateAtBooking;
            return {
              ...item,
              verifiedKg: item.verifiedKg ?? item.estimatedKg,
              verifiedRatePerKg: item.verifiedRatePerKg ?? activeRate,
            };
          });
          nextVerifiedReward = Math.round(
            nextItems.reduce(
              (sum, i) => sum + (i.verifiedKg ?? i.estimatedKg) * (i.verifiedRatePerKg ?? i.rateAtBooking),
              0
            ) * 100
          ) / 100;
        }

        const stageNoteMap: Record<BookingStage, string> = {
          'Booking Requested': 'Demo pickup submitted.',
          'Booking Confirmed': 'Slot confirmed in local demo schedule.',
          'Collection Agent Assigned': `Simulated assignment to ${nextAgentName ?? 'Demo Agent'}.`,
          'Agent Arrived': 'Simulated arrival recorded at pickup address.',
          'Waste Weighed': 'Sample material weights verified in demo.',
          'Reward Calculated': `Verified demo reward calculated at ₹${(nextVerifiedReward ?? target.estimatedReward).toFixed(2)}.`,
          'Demo Payout Completed': 'Demo payout completed successfully. No real money was transferred.',
        };

        const nextBooking: DemoBooking = {
          ...target,
          items: nextItems,
          verifiedReward: nextVerifiedReward,
          assignedAgentId: nextAgentId,
          assignedAgentName: nextAgentName,
          status: nextStage,
          updatedAt: nowIso,
          payoutCompletedAt: nextStage === 'Demo Payout Completed' ? nowIso : target.payoutCompletedAt,
          stageHistory: [
            ...target.stageHistory,
            {
              status: nextStage,
              timestamp: nowIso,
              note: stageNoteMap[nextStage],
            },
          ],
        };

        updated = nextBooking;

        let nextTransactions = prev.transactions;
        if (
          nextStage === 'Demo Payout Completed' &&
          !prev.transactions.some((t) => t.bookingId === bookingId)
        ) {
          const tx = buildCompletedTransaction(nextBooking, nowIso, prev.transactions.length);
          nextTransactions = [tx, ...prev.transactions];
          payoutMessage = 'Demo payout completed successfully. No real money was transferred.';
        }

        return {
          ...prev,
          bookings: prev.bookings.map((b) => (b.id === bookingId ? nextBooking : b)),
          transactions: nextTransactions,
        };
      });

      return { updatedBooking: updated, payoutMessage };
    },
    []
  );

  const simulateDemoPayout = useCallback(
    (
      bookingId: string
    ): { success: boolean; message: string; transaction?: DemoTransaction } => {
      const existing = state.bookings.find((b) => b.id === bookingId);
      if (!existing) {
        return { success: false, message: 'Demo booking not found.' };
      }
      if (existing.status === 'Cancelled') {
        return { success: false, message: 'Cancelled bookings cannot receive a demo payout.' };
      }
      if (existing.status === 'Demo Payout Completed') {
        return {
          success: true,
          message: 'Demo payout was already completed for this booking. No real money was transferred.',
        };
      }

      const nowIso = new Date().toISOString();
      const finalizedItems = existing.items.map((item) => {
        const currentMat = state.materials.find((m) => m.id === item.materialId);
        const rate = item.verifiedRatePerKg ?? currentMat?.ratePerKg ?? item.rateAtBooking;
        return {
          ...item,
          verifiedKg: item.verifiedKg ?? item.estimatedKg,
          verifiedRatePerKg: rate,
        };
      });
      const finalReward =
        Math.round(
          finalizedItems.reduce(
            (sum, i) => sum + (i.verifiedKg ?? i.estimatedKg) * (i.verifiedRatePerKg ?? i.rateAtBooking),
            0
          ) * 100
        ) / 100;

      const updatedBooking: DemoBooking = {
        ...existing,
        items: finalizedItems,
        verifiedReward: finalReward,
        status: 'Demo Payout Completed',
        updatedAt: nowIso,
        payoutCompletedAt: nowIso,
        stageHistory: [
          ...existing.stageHistory,
          {
            status: 'Demo Payout Completed',
            timestamp: nowIso,
            note: 'Demo payout completed successfully. No real money was transferred.',
          },
        ],
      };

      const tx = buildCompletedTransaction(updatedBooking, nowIso, state.transactions.length);

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? updatedBooking : b)),
        transactions: prev.transactions.some((t) => t.bookingId === bookingId)
          ? prev.transactions
          : [tx, ...prev.transactions],
      }));

      return {
        success: true,
        message: 'Demo payout completed successfully. No real money was transferred.',
        transaction: tx,
      };
    },
    [state.bookings, state.materials, state.transactions.length]
  );

  const cancelBooking = useCallback((bookingId: string): boolean => {
    let cancelled = false;
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      if (target.status !== 'Booking Requested' && target.status !== 'Booking Confirmed') {
        return prev;
      }
      cancelled = true;
      const nowIso = new Date().toISOString();
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'Cancelled' as BookingStatus,
                updatedAt: nowIso,
                stageHistory: [
                  ...b.stageHistory,
                  {
                    status: 'Cancelled',
                    timestamp: nowIso,
                    note: 'Demo booking cancelled by customer.',
                  },
                ],
              }
            : b
        ),
      };
    });
    return cancelled;
  }, []);

  const resetBookingToRequested = useCallback((bookingId: string) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      const nowIso = new Date().toISOString();
      const resetItems = target.items.map((item) => ({
        materialId: item.materialId,
        materialName: item.materialName,
        category: item.category,
        rateAtBooking: item.rateAtBooking,
        estimatedKg: item.estimatedKg,
      }));
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                items: resetItems,
                verifiedReward: undefined,
                payoutCompletedAt: undefined,
                status: 'Booking Requested',
                updatedAt: nowIso,
                stageHistory: [
                  {
                    status: 'Booking Requested',
                    timestamp: nowIso,
                    note: 'Tracking timeline reset for demonstration replay.',
                  },
                ],
              }
            : b
        ),
        transactions: prev.transactions.filter((t) => t.bookingId !== bookingId),
      };
    });
  }, []);

  const assignAgentToBooking = useCallback((bookingId: string, agentId: string) => {
    setState((prev) => {
      const agent = prev.agents.find((a) => a.id === agentId);
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!agent || !target) return prev;
      const nowIso = new Date().toISOString();
      const shouldPromoteStatus =
        target.status === 'Booking Requested' || target.status === 'Booking Confirmed';
      const nextStatus: BookingStatus = shouldPromoteStatus
        ? 'Collection Agent Assigned'
        : target.status;

      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                assignedAgentId: agent.id,
                assignedAgentName: agent.name,
                status: nextStatus,
                updatedAt: nowIso,
                stageHistory: [
                  ...b.stageHistory,
                  {
                    status: nextStatus,
                    timestamp: nowIso,
                    note: `Assigned demo agent ${agent.name} (${agent.vehicleLabel}).`,
                  },
                ],
              }
            : b
        ),
      };
    });
  }, []);

  const updateVerifiedWeights = useCallback(
    (bookingId: string, verifiedWeights: Record<string, number>): DemoBooking | null => {
      let updated: DemoBooking | null = null;
      setState((prev) => {
        const target = prev.bookings.find((b) => b.id === bookingId);
        if (!target || target.status === 'Cancelled') return prev;
        const nowIso = new Date().toISOString();

        const updatedItems = target.items.map((item) => {
          const mat = prev.materials.find((m) => m.id === item.materialId);
          const approvedRate = mat ? mat.ratePerKg : item.rateAtBooking;
          const rawWeight = verifiedWeights[item.materialId];
          const safeWeight =
            Number.isFinite(rawWeight) && rawWeight > 0
              ? Math.round(rawWeight * 100) / 100
              : item.verifiedKg ?? item.estimatedKg;
          return {
            ...item,
            verifiedKg: safeWeight,
            verifiedRatePerKg: approvedRate,
          };
        });

        const recalculatedReward =
          Math.round(
            updatedItems.reduce(
              (sum, i) => sum + (i.verifiedKg ?? i.estimatedKg) * (i.verifiedRatePerKg ?? i.rateAtBooking),
              0
            ) * 100
          ) / 100;

        const nextStatus: BookingStatus =
          target.status === 'Demo Payout Completed' ? 'Demo Payout Completed' : 'Reward Calculated';

        const nextBooking: DemoBooking = {
          ...target,
          items: updatedItems,
          verifiedReward: recalculatedReward,
          status: nextStatus,
          updatedAt: nowIso,
          stageHistory: [
            ...target.stageHistory,
            {
              status: nextStatus,
              timestamp: nowIso,
              note: `Verified sample weights updated. Final demo reward: ₹${recalculatedReward.toFixed(2)}.`,
            },
          ],
        };
        updated = nextBooking;

        return {
          ...prev,
          bookings: prev.bookings.map((b) => (b.id === bookingId ? nextBooking : b)),
        };
      });
      return updated;
    },
    []
  );

  const updateCustomerProfile = useCallback((profile: DemoCustomerProfile) => {
    setState((prev) => ({
      ...prev,
      customerProfile: { ...profile },
    }));
  }, []);

  const resetAllDemoData = useCallback(() => {
    const fresh = createInitialDemoState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
  }, []);

  const metrics = useMemo<DemoMetricsSummary>(() => {
    const categoryMap: Record<MaterialCategory, { kg: number; value: number }> = {
      Plastics: { kg: 0, value: 0 },
      Paper: { kg: 0, value: 0 },
      Metals: { kg: 0, value: 0 },
      Glass: { kg: 0, value: 0 },
    };

    let totalWasteCollectedKg = 0;
    let moneyRewardsDistributed = 0;
    let completedPickups = 0;
    let totalEstimatedAcrossBookings = 0;
    let pendingRewardsValue = 0;

    for (const booking of state.bookings) {
      if (booking.status === 'Cancelled') continue;
      totalEstimatedAcrossBookings += booking.estimatedReward;

      const isCompleted = booking.status === 'Demo Payout Completed';
      const isWeighed =
        isCompleted ||
        booking.status === 'Waste Weighed' ||
        booking.status === 'Reward Calculated';

      if (isCompleted) {
        completedPickups += 1;
        moneyRewardsDistributed += booking.verifiedReward ?? booking.estimatedReward;
      } else {
        pendingRewardsValue += booking.verifiedReward ?? booking.estimatedReward;
      }

      for (const item of booking.items) {
        const kg = isWeighed ? item.verifiedKg ?? item.estimatedKg : item.estimatedKg;
        const rate = isWeighed ? item.verifiedRatePerKg ?? item.rateAtBooking : item.rateAtBooking;
        if (isCompleted || isWeighed) {
          totalWasteCollectedKg += kg;
        }
        categoryMap[item.category].kg += kg;
        categoryMap[item.category].value += kg * rate;
      }
    }

    const categoryBreakdown = (Object.keys(categoryMap) as MaterialCategory[]).map((category) => ({
      category,
      kg: Math.round(categoryMap[category].kg * 100) / 100,
      value: Math.round(categoryMap[category].value * 100) / 100,
    }));

    return {
      totalWasteCollectedKg: Math.round(totalWasteCollectedKg * 100) / 100,
      moneyRewardsDistributed: Math.round(moneyRewardsDistributed * 100) / 100,
      completedPickups,
      recyclingPartners: state.recyclingPartnersCount,
      totalEstimatedAcrossBookings: Math.round(totalEstimatedAcrossBookings * 100) / 100,
      pendingRewardsValue: Math.round(pendingRewardsValue * 100) / 100,
      categoryBreakdown,
    };
  }, [state.bookings, state.recyclingPartnersCount]);

  const value: WasteStoreContextValue = {
    state,
    isHydrated,
    metrics,
    draftCalculatorItems,
    setDraftCalculatorItems,
    setActiveRole,
    updateMaterialRate,
    resetMaterialRatesToDefault,
    createBooking,
    advanceBookingStage,
    simulateDemoPayout,
    cancelBooking,
    resetBookingToRequested,
    assignAgentToBooking,
    updateVerifiedWeights,
    updateCustomerProfile,
    resetAllDemoData,
  };

  return <WasteStoreContext.Provider value={value}>{children}</WasteStoreContext.Provider>;
}

export function useWasteStore(): WasteStoreContextValue {
  const ctx = useContext(WasteStoreContext);
  if (!ctx) {
    throw new Error('useWasteStore must be used inside WasteStoreProvider');
  }
  return ctx;
}
