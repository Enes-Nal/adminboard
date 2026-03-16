import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BellRing, ShieldAlert } from 'lucide-react';
import { Button } from '../components/UI';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

type PopupTone = 'neutral' | 'danger';

type PopupOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: PopupTone;
  eyebrow?: string;
};

type PopupRequest =
  | {
      kind: 'alert';
      options: PopupOptions;
      resolve: () => void;
    }
  | {
      kind: 'confirm';
      options: PopupOptions;
      resolve: (value: boolean) => void;
    };

type PopupContextValue = {
  alert: (options: PopupOptions) => Promise<void>;
  confirm: (options: PopupOptions) => Promise<boolean>;
};

const PopupContext = React.createContext<PopupContextValue | undefined>(undefined);

const toneStyles: Record<
  PopupTone,
  { badge: string; iconWrap: string; icon: React.ReactNode; confirmVariant: 'primary' | 'danger' }
> = {
  neutral: {
    badge: 'bg-neutral-900 text-white',
    iconWrap: 'bg-neutral-900 text-white shadow-[0_22px_50px_-24px_rgba(17,24,39,0.75)]',
    icon: <BellRing className="h-5 w-5" />,
    confirmVariant: 'primary',
  },
  danger: {
    badge: 'bg-error-text text-white',
    iconWrap: 'bg-[linear-gradient(135deg,#ef4444,#b91c1c)] text-white shadow-[0_24px_50px_-22px_rgba(239,68,68,0.7)]',
    icon: <ShieldAlert className="h-5 w-5" />,
    confirmVariant: 'danger',
  },
};

function PopupDialog({
  request,
  onCancel,
  onConfirm,
}: {
  request: PopupRequest | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const dialogRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!request) {
      return;
    }

    const container = dialogRef.current;
    if (!container) {
      return;
    }

    const previousActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusableElements = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    const primaryTarget = focusableElements[0] ?? container;
    primaryTarget.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') {
        return;
      }

      const currentFocusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (currentFocusable.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const firstElement = currentFocusable[0] as HTMLElement | undefined;
      const lastElement = currentFocusable[currentFocusable.length - 1] as HTMLElement | undefined;

      if (!firstElement || !lastElement) {
        event.preventDefault();
        container.focus();
        return;
      }

      if (event.shiftKey) {
        if (document.activeElement === firstElement || document.activeElement === container) {
          event.preventDefault();
          lastElement.focus();
        }
        return;
      }

      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [request]);

  return (
    <AnimatePresence>
      {request ? (
        <div className="pointer-events-none fixed inset-0 z-[90] flex items-end justify-center p-3 sm:items-center sm:p-6">
          <motion.button
            type="button"
            aria-label="Close popup"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={reduceMotion ? {} : { opacity: 1 }}
            exit={reduceMotion ? {} : { opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto absolute inset-0 bg-[rgba(15,23,42,0.42)] backdrop-blur-[6px]"
            onClick={onCancel}
          />

          <motion.section
            ref={dialogRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="popup-title"
            aria-describedby={request.options.description ? 'popup-description' : undefined}
            tabIndex={-1}
            initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.97 }}
            animate={reduceMotion ? {} : { opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? {} : { opacity: 0, y: 18, scale: 0.985 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative w-full max-w-[34rem] overflow-hidden rounded-[2rem] border border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,246,243,0.98))] shadow-[0_40px_120px_-40px_rgba(15,23,42,0.45)]"
          >
            <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top_left,rgba(249,115,22,0.22),transparent_68%),linear-gradient(180deg,rgba(255,255,255,0.85),rgba(255,255,255,0))]" />

            <div className="relative p-5 sm:p-7">
              <div className="flex items-start gap-4">
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.4rem] ${toneStyles[request.options.tone ?? 'neutral'].iconWrap}`}>
                  {toneStyles[request.options.tone ?? 'neutral'].icon}
                </div>
                <div className="min-w-0 flex-1">
                  <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] ${toneStyles[request.options.tone ?? 'neutral'].badge}`}>
                    {request.options.eyebrow ?? (request.kind === 'confirm' ? 'Please confirm' : 'Notice')}
                  </span>
                  <h2 id="popup-title" className="mt-4 text-[clamp(1.45rem,3vw,2rem)] font-bold leading-tight text-neutral-900">
                    {request.options.title}
                  </h2>
                  {request.options.description ? (
                    <p id="popup-description" className="mt-3 max-w-[32rem] text-sm leading-6 text-neutral-600">
                      {request.options.description}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                {request.kind === 'confirm' ? (
                  <Button type="button" variant="secondary" className="rounded-[1.1rem] px-5 py-3" onClick={onCancel}>
                    {request.options.cancelLabel ?? 'Cancel'}
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant={toneStyles[request.options.tone ?? 'neutral'].confirmVariant}
                  className="rounded-[1.1rem] px-5 py-3"
                  onClick={onConfirm}
                >
                  {request.options.confirmLabel ?? (request.kind === 'confirm' ? 'Confirm' : 'Close')}
                </Button>
              </div>
            </div>
          </motion.section>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

export function PopupProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = React.useState<PopupRequest[]>([]);
  const currentRequest = queue[0] ?? null;

  const closeCurrent = React.useCallback(() => {
    if (!currentRequest) {
      return;
    }

    if (currentRequest.kind === 'confirm') {
      currentRequest.resolve(false);
    } else {
      currentRequest.resolve();
    }

    setQueue((currentQueue) => currentQueue.slice(1));
  }, [currentRequest]);

  const confirmCurrent = React.useCallback(() => {
    if (!currentRequest) {
      return;
    }

    if (currentRequest.kind === 'confirm') {
      currentRequest.resolve(true);
    } else {
      currentRequest.resolve();
    }

    setQueue((currentQueue) => currentQueue.slice(1));
  }, [currentRequest]);

  React.useEffect(() => {
    if (!currentRequest) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeCurrent();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeCurrent, currentRequest]);

  const value = React.useMemo<PopupContextValue>(
    () => ({
      alert: (options) =>
        new Promise<void>((resolve) => {
          setQueue((currentQueue) => [...currentQueue, { kind: 'alert', options, resolve }]);
        }),
      confirm: (options) =>
        new Promise<boolean>((resolve) => {
          setQueue((currentQueue) => [...currentQueue, { kind: 'confirm', options, resolve }]);
        }),
    }),
    [],
  );

  return (
    <PopupContext.Provider value={value}>
      {children}
      <PopupDialog request={currentRequest} onCancel={closeCurrent} onConfirm={confirmCurrent} />
    </PopupContext.Provider>
  );
}

export function usePopup() {
  const context = React.useContext(PopupContext);

  if (!context) {
    throw new Error('usePopup must be used inside PopupProvider.');
  }

  return context;
}
