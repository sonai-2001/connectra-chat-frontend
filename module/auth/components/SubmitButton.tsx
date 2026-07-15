interface SubmitButtonProps {
  label: string;
  loadingLabel: string;
  isLoading: boolean;
}

/**
 * Reusable submit button for auth forms.
 * Shows a spinner + loading label while submitting.
 */
export default function SubmitButton({ label, loadingLabel, isLoading }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700
        text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20
        transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100
        flex items-center justify-center gap-2 text-sm"
    >
      {isLoading ? (
        <>
          <svg
            className="w-4 h-4 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          {loadingLabel}
        </>
      ) : (
        label
      )}
    </button>
  );
}
