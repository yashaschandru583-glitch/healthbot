import { AlertTriangle, Phone, X } from "lucide-react";
import { EMERGENCY_WARNING_SIGNS } from "../data/healthContent";

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EmergencyModal({ isOpen, onClose }: EmergencyModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs dark:bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-rose-200 bg-white p-6 shadow-xl dark:border-rose-500/30 dark:bg-[#0B1120] dark:shadow-[0_0_40px_-10px_rgba(244,63,94,0.25)]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400 dark:shadow-[0_0_14px_-3px_rgba(244,63,94,0.45)]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="emergency-modal-title" className="text-lg font-semibold text-slate-900 dark:text-white">
                Emergency Care & Medical Safety Guidance
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                HealthBot AI provides educational information only and cannot handle medical emergencies.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Close emergency guidance"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-950/35">
          <div className="flex items-center gap-2 text-sm font-semibold text-rose-800 dark:text-rose-300">
            <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>When to Call Emergency Services Immediately</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-rose-900 dark:text-rose-100">
            If you or someone nearby is experiencing a life-threatening symptom, call{" "}
            <span className="font-mono-tabular font-semibold">911</span> (US/Canada),{" "}
            <span className="font-mono-tabular font-semibold">112</span> (EU/India emergency),{" "}
            <span className="font-mono-tabular font-semibold">999</span> (UK), or go to the nearest emergency department immediately.
            For mental health or suicide crisis support in the US/Canada, call or text{" "}
            <span className="font-mono-tabular font-semibold">988</span>.
          </p>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Red-Flag Symptoms Requiring Urgent Care
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {EMERGENCY_WARNING_SIGNS.map((sign) => (
              <div
                key={sign.title}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#111827]"
              >
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{sign.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{sign.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Always consult a licensed physician or healthcare provider for diagnosis or treatment.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:font-semibold dark:hover:bg-cyan-400 dark:shadow-[0_0_18px_-4px_rgba(6,182,212,0.55)]"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
