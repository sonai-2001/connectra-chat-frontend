"use client";

import { useEffect, useState } from "react";

export default function MockupChat() {
  const [messages, setMessages] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMessages((prev) => (prev < 4 ? prev + 1 : prev));
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto mt-24 perspective-[2000px]">
      <div className="relative rounded-2xl glass border border-white/10 p-2 shadow-2xl bg-black/40 backdrop-blur-xl transform rotate-x-[5deg] hover:rotate-x-0 transition-transform duration-700 ease-out">
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-20 pointer-events-none rounded-2xl" />
        <div className="rounded-xl overflow-hidden bg-zinc-900 border border-white/5 aspect-video flex flex-col text-left">
          {/* Fake window header */}
          <div className="h-10 border-b border-white/5 bg-zinc-950 flex items-center px-4 gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
            <div className="ml-4 text-xs text-muted-foreground font-medium flex-1 text-center pr-12">Connectra UI</div>
          </div>
          {/* Fake Chat UI */}
          <div className="flex-1 flex bg-zinc-950/50">
            {/* Sidebar */}
            <div className="hidden sm:block w-1/3 border-r border-white/5 p-4 space-y-3">
              <div className="text-sm font-semibold text-white/80 mb-4 px-2">Messages</div>
              <div className="flex items-center gap-3 p-2 rounded-lg bg-white/5 cursor-pointer">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">A</div>
                <div>
                  <div className="text-sm font-medium text-white">Alice</div>
                  <div className="text-xs text-white/50">The dark mode is super sleek.</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer opacity-50">
                <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold">B</div>
                <div>
                  <div className="text-sm font-medium text-white">Bob</div>
                  <div className="text-xs text-white/50">Are we still meeting at 5?</div>
                </div>
              </div>
            </div>
            {/* Chat Area */}
            <div className="flex-1 flex flex-col relative p-6">
              {/* Header */}
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">A</div>
                <div>
                  <div className="text-sm font-medium text-white">Alice</div>
                  <div className="text-xs text-green-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-400"></span> Online
                  </div>
                </div>
              </div>
              
              {/* Messages */}
              <div className="flex-1 space-y-4 overflow-hidden flex flex-col justify-end pb-16">
                {messages >= 1 && (
                  <div className="chat-msg-animate flex items-start gap-2 max-w-[80%]">
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold mt-1">A</div>
                    <div className="px-4 py-2.5 rounded-2xl rounded-tl-sm bg-zinc-800 text-sm text-white border border-white/5">
                      Hey! Did you check out the new design?
                    </div>
                  </div>
                )}
                
                {messages >= 2 && (
                  <div className="chat-msg-animate flex items-start gap-2 max-w-[80%] ml-auto justify-end">
                    <div className="px-4 py-2.5 rounded-2xl rounded-tr-sm bg-blue-600 text-sm text-white shadow-lg shadow-blue-500/20">
                      Yeah, it looks absolutely stunning! ✨
                    </div>
                  </div>
                )}

                {messages >= 3 && (
                  <div className="chat-msg-animate flex items-start gap-2 max-w-[80%]">
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold mt-1">A</div>
                    <div className="px-4 py-2.5 rounded-2xl rounded-tl-sm bg-zinc-800 text-sm text-white border border-white/5">
                      Right? The dark mode is super sleek.
                    </div>
                  </div>
                )}

                {messages >= 4 && (
                  <div className="chat-msg-animate flex items-start gap-2 max-w-[80%] ml-auto justify-end">
                    <div className="px-4 py-2.5 rounded-2xl rounded-tr-sm bg-blue-600 text-sm text-white shadow-lg shadow-blue-500/20">
                      Can't wait to start using this.
                    </div>
                  </div>
                )}
              </div>
              
              {/* Input area */}
              <div className="absolute bottom-6 left-6 right-6">
                <div className="h-12 w-full bg-zinc-900 border border-white/10 rounded-full flex items-center px-4">
                  <div className="text-white/30 text-sm flex-1">
                    {messages < 4 ? "Alice is typing..." : "Type a message..."}
                  </div>
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <svg className="w-4 h-4 text-white ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
