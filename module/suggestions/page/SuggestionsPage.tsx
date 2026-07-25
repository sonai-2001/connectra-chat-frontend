"use client";

import { useState, useEffect } from "react";
import { useGetSuggestions } from "@/api/users/hooks";
import { useSendFriendRequest } from "@/api/friend-requests/hooks";
import SuggestionCard from "../components/SuggestionCard";
import EmptySuggestionsState from "../components/EmptySuggestionsState";
import { Sparkles, Users } from "lucide-react";

export default function SuggestionsPage() {
  const { data: suggestions, isLoading, isError, refetch } = useGetSuggestions();
  const { mutate: sendRequest } = useSendFriendRequest();
  
  // Track index of current card on top of the deck
  const [currentIndex, setCurrentIndex] = useState(0);

  // Reset index if we refetch suggestions
  useEffect(() => {
    setCurrentIndex(0);
  }, [suggestions]);

  const handleSwipeLeft = () => {
    // Skip: just move to next card locally
    setCurrentIndex((prev) => prev + 1);
  };

  const handleSwipeRight = (receiverId: string) => {
    // Like: send friend request api call, then move to next card
    sendRequest(receiverId);
    setCurrentIndex((prev) => prev + 1);
  };

  const hasSuggestions = suggestions && suggestions.length > 0;
  const isDeckEmpty = !suggestions || currentIndex >= suggestions.length;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background radial spotlights */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-purple-500/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Header Info */}
      <div className="w-full max-w-sm mb-8 text-center relative z-20">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs font-semibold text-blue-400 mb-3 border border-blue-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          Find your community
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Connections</h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Connect with at least 1 person to access your dashboard
        </p>
      </div>

      {/* Suggestion Card Deck Section */}
      <div className="relative w-full max-w-sm aspect-[3/4] flex items-center justify-center z-10">
        {isLoading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
            <p className="text-sm text-muted-foreground">Finding nearby profiles...</p>
          </div>
        ) : isError ? (
          <div className="text-center space-y-4">
            <p className="text-red-400 text-sm">Failed to load connection recommendations.</p>
            <button
              onClick={() => refetch()}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : isDeckEmpty ? (
          <EmptySuggestionsState />
        ) : (
          hasSuggestions && (
            <div className="relative w-full h-full flex items-center justify-center">
              {/* Card stack layering visualization */}
              {suggestions.map((user, index) => {
                const isTopCard = index === currentIndex;
                const isUnderCard = index === currentIndex + 1;

                if (!isTopCard && !isUnderCard) return null;

                return (
                  <SuggestionCard
                    key={user._id}
                    user={user}
                    active={isTopCard}
                    onSwipeLeft={handleSwipeLeft}
                    onSwipeRight={() => handleSwipeRight(user._id)}
                  />
                );
              })}
            </div>
          )
        )}
      </div>

      {/* Progress Footer */}
      {!isLoading && !isError && !isDeckEmpty && hasSuggestions && (
        <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground bg-white/5 px-4 py-2 rounded-full border border-white/5 relative z-20">
          <Users className="w-3.5 h-3.5 text-blue-400" />
          Suggestion {currentIndex + 1} of {suggestions.length}
        </div>
      )}
    </div>
  );
}
