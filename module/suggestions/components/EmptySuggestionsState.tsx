import Link from "next/link";
import { CheckCircle, ArrowRight } from "lucide-react";

export default function EmptySuggestionsState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 glass rounded-2xl border border-white/10 max-w-md w-full animate-in fade-in duration-500">
      <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-6 border border-green-500/20 text-green-400">
        <CheckCircle className="w-8 h-8" />
      </div>

      <h2 className="text-2xl font-bold text-white mb-2">All Caught Up!</h2>
      <p className="text-muted-foreground text-sm leading-relaxed mb-8">
        You've swiped through all our current recommendations. You can always come back later to find new connections.
      </p>

      <Link
        href="/dashboard"
        className="inline-flex items-center justify-center gap-2 w-full py-3.5 bg-white text-black font-semibold rounded-xl hover:bg-gray-100 hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_30px_rgba(255,255,255,0.05)] text-sm"
      >
        Go to Dashboard
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
