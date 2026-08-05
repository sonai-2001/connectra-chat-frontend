"use client";

import { Send } from "lucide-react";

interface Props {
  text: string;
  isSending: boolean;
  placeholder: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSend: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export default function ChatInputBar({
  text, isSending, placeholder, onChange, onSend, onKeyDown,
}: Props) {
  return (
    <div className="px-6 py-4 border-t border-white/5 flex-shrink-0 bg-zinc-950/40">
      <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-2 focus-within:border-blue-500/40 transition-colors">
        <input
          type="text"
          value={text}
          onChange={onChange}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-sm text-white placeholder:text-muted-foreground focus:outline-none"
        />
        <button
          onClick={onSend}
          disabled={!text.trim() || isSending}
          className="w-8 h-8 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
      <p className="text-[10px] text-muted-foreground text-right mt-1.5 pr-1">
        Press Enter to send
      </p>
    </div>
  );
}
