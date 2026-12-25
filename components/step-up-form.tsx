import { recordStepUpAction } from '@/lib/actions/step-up';
import { buttonClass, inputClass } from '@/components/ui/primitives';

// R-4 step-up ceremony surface: renders a fresh-TOTP capture form when a privileged
// action was refused for missing/stale step-up. Posts to recordStepUpAction which
// verifies+consumes the code and writes the step-up verification record, then returns
// the operator to the same surface to retry the privileged action.

export function StepUpForm({ actionClass, returnPath, errorParam = 'error' }: { actionClass: 'financial_approval' | 'legal_execution' | 'administrative_configuration'; returnPath: string; errorParam?: 'error' | 'signing_error' }) {
  return (
    <form action={recordStepUpAction} className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
      <input type="hidden" name="actionClass" value={actionClass} />
      <input type="hidden" name="returnPath" value={returnPath} />
      <input type="hidden" name="errorParam" value={errorParam} />
      <p className="text-sm font-semibold text-amber-900">Fresh multifactor verification required</p>
      <p className="mt-1 text-sm text-amber-800">This privileged action requires a fresh authenticator code. Enter the current code from your authenticator application, then retry the action.</p>
      <div className="mt-3 flex items-end gap-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-amber-900">Authenticator code</span>
          <input name="code" inputMode="numeric" autoComplete="one-time-code" className={inputClass} placeholder="000000" required />
        </label>
        <button type="submit" className={buttonClass}>Verify</button>
      </div>
    </form>
  );
}
