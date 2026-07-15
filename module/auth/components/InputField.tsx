interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/**
 * Reusable labelled input with inline error message.
 * Accepts any standard input HTML attributes.
 */
export default function InputField({ label, error, ...props }: InputFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-white/70">{label}</label>
      <input
        {...props}
        className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white placeholder-white/25 text-sm
          focus:outline-none focus:ring-2 transition-all
          ${
            error
              ? "border-red-500/50 focus:ring-red-500/30"
              : "border-white/10 focus:ring-blue-500/30 focus:border-blue-500/40"
          }`}
      />
      {error && (
        <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
          <svg className="w-3 h-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
