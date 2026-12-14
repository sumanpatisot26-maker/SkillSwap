import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X, RotateCcw } from 'lucide-react';
import type { Booking, CreateOfferInput, SkillOffer, SkillSwapState } from './types/skillswap';
import {
  THEME_STORAGE_KEY,
  bookSession,
  cancelBooking,
  completeBooking,
  createSkillOffer,
  getActiveLearnerBookings,
  getMemberBalance,
  getMemberById,
  getMentorBookings,
  loadState,
  rateBooking,
  resetDemoData,
  saveState,
} from './core/skillSwapEngine';
import { Header } from './components/Header';
import { NavigationTabs, type NavTab } from './components/NavigationTabs';
import { MarketplaceView } from './components/MarketplaceView';
import { BookingModal } from './components/BookingModal';
import { WalletView } from './components/WalletView';
import { MySessionsView } from './components/MySessionsView';
import { MentorDeskView } from './components/MentorDeskView';
import { DemoWalkthrough } from './components/DemoWalkthrough';

interface ToastState {
  id: number;
  type: 'success' | 'error';
  message: string;
}

export function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('marketplace');
  const [bookingOfferId, setBookingOfferId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoStep, setDemoStep] = useState(0);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  });

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ id: Date.now(), type, message });
  };

  const activeMember =
    getMemberById(state, state.selectedMemberId) ?? state.members[0];
  const activeBalance = getMemberBalance(state, activeMember.id);
  const activeBookingsCount = getActiveLearnerBookings(state, activeMember.id).length;
  const mentorBookings = getMentorBookings(state, activeMember.id);
  const mentorActionableCount = mentorBookings.filter((b) => b.status === 'Booked').length;

  const bookingOffer: SkillOffer | null =
    state.offers.find((o) => o.id === bookingOfferId) ?? null;

  const handleSelectMember = (memberId: string) => {
    const target = getMemberById(state, memberId);
    if (!target) return;
    setState((prev) => ({ ...prev, selectedMemberId: memberId }));
    showToast('success', `Switched active member to ${target.name}.`);
  };

  const handleConfirmBooking = (
    offerId: string,
    slotId: string
  ): { ok: true; booking: Booking; message: string } | { ok: false; error: string } => {
    const result = bookSession(state, activeMember.id, offerId, slotId);
    if (!result.ok) {
      showToast('error', result.error);
      return { ok: false, error: result.error };
    }
    setState(result.state);
    showToast('success', result.message);
    return { ok: true, booking: result.data, message: result.message };
  };

  const handleCancelBooking = (bookingId: string) => {
    const result = cancelBooking(state, activeMember.id, bookingId);
    if (!result.ok) {
      showToast('error', result.error);
      return;
    }
    setState(result.state);
    showToast('success', result.message);
  };

  const handleRateBooking = (bookingId: string, rating: number) => {
    const result = rateBooking(state, activeMember.id, bookingId, rating);
    if (!result.ok) {
      showToast('error', result.error);
      return;
    }
    setState(result.state);
    showToast('success', result.message);
  };

  const handleCreateOffer = (
    input: CreateOfferInput
  ): { ok: true; message: string } | { ok: false; error: string } => {
    const result = createSkillOffer(state, activeMember.id, input);
    if (!result.ok) {
      showToast('error', result.error);
      return { ok: false, error: result.error };
    }
    setState(result.state);
    showToast('success', result.message);
    return { ok: true, message: result.message };
  };

  const handleCompleteBooking = (bookingId: string) => {
    const result = completeBooking(state, activeMember.id, bookingId);
    if (!result.ok) {
      showToast('error', result.error);
      return;
    }
    setState(result.state);
    showToast('success', result.message);
  };

  const handleConfirmReset = () => {
    const fresh = resetDemoData();
    setState(fresh);
    setShowResetConfirm(false);
    setBookingOfferId(null);
    setActiveTab('marketplace');
    showToast('success', 'Demo data restored to fresh initial state.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100">
      <Header
        state={state}
        activeMember={activeMember}
        activeBalance={activeBalance}
        darkMode={darkMode}
        demoOpen={demoOpen}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onSelectMember={handleSelectMember}
        onToggleDemo={() => {
          setDemoOpen((open) => {
            if (!open) {
              setDemoStep(0);
              setActiveTab('marketplace');
            }
            return !open;
          });
        }}
      />

      <NavigationTabs
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeBookingsCount={activeBookingsCount}
        mentorActionableCount={mentorActionableCount}
        balance={activeBalance}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'marketplace' && (
          <MarketplaceView
            state={state}
            activeMember={activeMember}
            activeBalance={activeBalance}
            onOpenBooking={(offer) => setBookingOfferId(offer.id)}
            onNavigateTab={setActiveTab}
            onStartDemo={() => {
              setDemoStep(0);
              setDemoOpen(true);
            }}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView
            state={state}
            activeMember={activeMember}
            onNotifySuccess={(msg) => showToast('success', msg)}
          />
        )}

        {activeTab === 'sessions' && (
          <MySessionsView
            state={state}
            activeMember={activeMember}
            onCancelBooking={handleCancelBooking}
            onRateBooking={handleRateBooking}
            onGoToMarketplace={() => setActiveTab('marketplace')}
          />
        )}

        {activeTab === 'mentor' && (
          <MentorDeskView
            state={state}
            activeMember={activeMember}
            onCreateOffer={handleCreateOffer}
            onCompleteBooking={handleCompleteBooking}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            <strong className="text-slate-900 dark:text-white">SkillSwap</strong> · Exchange Skills. Share Knowledge. Grow Together.
          </span>
          <div className="flex items-center gap-4">
            <span className="font-mono font-semibold text-slate-700 dark:text-indigo-300">
              Roll No: 2601040093
            </span>
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 underline-offset-4 hover:underline transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Booking Modal */}
      <BookingModal
        offer={bookingOffer}
        state={state}
        activeMember={activeMember}
        activeBalance={activeBalance}
        activeBookingsCount={activeBookingsCount}
        onClose={() => setBookingOfferId(null)}
        onConfirmBooking={handleConfirmBooking}
        onGoToSessions={() => setActiveTab('sessions')}
      />

      {/* Reset Demo Confirmation Modal */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-rose-50 dark:bg-rose-500/15 p-2.5 text-rose-600 dark:text-rose-400 shrink-0">
                <RotateCcw className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="reset-dialog-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  Reset Demo Data?
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Clears localStorage changes and restores the 5 demo members, 14 skill offers, and pre-seeded bookings with fresh timestamps relative to now.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-xs cursor-pointer"
              >
                Yes, Reset Demo Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Demo Walkthrough */}
      <DemoWalkthrough
        isOpen={demoOpen}
        stepIndex={demoStep}
        onStepChange={setDemoStep}
        onClose={() => setDemoOpen(false)}
        onNavigateTab={setActiveTab}
        onSelectMember={handleSelectMember}
        onOpenSampleOffer={(offerId) => setBookingOfferId(offerId)}
      />

      {/* Global Toast */}
      {toast && (
        <div
          key={toast.id}
          role={toast.type === 'error' ? 'alert' : 'status'}
          className={`animate-toast-in fixed bottom-5 right-4 left-4 sm:left-auto sm:max-w-md z-50 flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-xl ${
            toast.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700/70 dark:bg-emerald-950/95 dark:text-emerald-100'
              : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700/70 dark:bg-rose-950/95 dark:text-rose-100'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          )}
          <p className="text-xs sm:text-sm font-semibold flex-1">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="opacity-60 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
