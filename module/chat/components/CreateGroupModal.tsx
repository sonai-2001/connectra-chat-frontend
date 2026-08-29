"use client";

import { useState } from "react";
import { X, Users, Check, Loader2 } from "lucide-react";
import type { AuthUser } from "@/api/auth/schema";
import type { Conversation } from "@/store/chatStore";
import { useCreateGroup } from "@/api/groups/hooks";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface Props {
  friends: AuthUser[];
  onClose: () => void;
  onCreated: (group: Conversation) => void;
}

export default function CreateGroupModal({ friends, onClose, onCreated }: Props) {
  const [groupName, setGroupName] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const { mutate: createGroup, isPending } = useCreateGroup();

  const toggleFriend = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const canCreate = groupName.trim().length >= 2 && selectedIds.size >= 2;

  const handleCreate = () => {
    if (!canCreate) return;
    createGroup(
      { name: groupName.trim(), memberIds: Array.from(selectedIds) },
      {
        onSuccess: (group) => {
          onCreated(group);
          onClose();
        },
      }
    );
  };

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Create Group</h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-muted-foreground hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Group Name */}
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">
              Group Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. Project Team, Squad..."
              maxLength={50}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-blue-500/50 transition-colors"
            />
          </div>

          {/* Member Selection */}
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">
              Add Friends{" "}
              <span className="text-muted-foreground/60">
                (select at least 2)
              </span>
            </label>

            {friends.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">
                You need friends to create a group!
              </p>
            ) : (
              <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                {friends.map((friend) => {
                  const selected = selectedIds.has(friend._id);
                  return (
                    <button
                      key={friend._id}
                      onClick={() => toggleFriend(friend._id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                        selected
                          ? "bg-blue-500/15 border border-blue-500/30"
                          : "bg-white/5 border border-transparent hover:bg-white/10"
                      }`}
                    >
                      {/* Avatar */}
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {friend.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={friend.avatar}
                            alt={friend.name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          getInitials(friend.name)
                        )}
                      </div>

                      {/* Name */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {friend.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          @{friend.username}
                        </p>
                      </div>

                      {/* Checkmark */}
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                          selected
                            ? "bg-blue-500"
                            : "border border-white/20"
                        }`}
                      >
                        {selected && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected count */}
          {selectedIds.size > 0 && (
            <p className="text-xs text-blue-400 font-medium">
              {selectedIds.size} friend{selectedIds.size > 1 ? "s" : ""} selected
              {selectedIds.size < 2 && " — need at least 2"}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/10 flex-shrink-0 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-white/70 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!canCreate || isPending}
            className="flex-1 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-sm text-white font-medium transition-all flex items-center justify-center gap-2"
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Users className="w-3.5 h-3.5" />
                Create Group
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
