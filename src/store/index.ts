import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ReactionType } from "@prisma/client";
import type { ReactionCounts } from "@/types";

interface GuestState {
  guestId: string;
  guestName: string;
  setGuestName: (name: string) => void;
}

interface UIState {
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
}

interface EditorState {
  previewMode: boolean;
  setPreviewMode: (mode: boolean) => void;
  togglePreviewMode: () => void;
}

interface SocialState {
  likeCounts: Record<string, number>;
  likedPosts: Record<string, boolean>;
  reactionCounts: Record<string, ReactionCounts>;
  userReactions: Record<string, ReactionType[]>;
  setLikeState: (postId: string, liked: boolean, count: number) => void;
  setReactionState: (
    postId: string,
    counts: ReactionCounts,
    userReactions: ReactionType[]
  ) => void;
}

function generateId(): string {
  return `guest_${crypto.randomUUID()}`;
}

export const useGuestStore = create<GuestState>()(
  persist(
    (set) => ({
      guestId: generateId(),
      guestName: "Visitante",
      setGuestName: (name) => set({ guestName: name }),
    }),
    { name: "snoopychat-guest" }
  )
);

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  toggleMobileMenu: () => set((s) => ({ isMobileMenuOpen: !s.isMobileMenuOpen })),
}));

export const useEditorStore = create<EditorState>((set) => ({
  previewMode: false,
  setPreviewMode: (mode) => set({ previewMode: mode }),
  togglePreviewMode: () => set((s) => ({ previewMode: !s.previewMode })),
}));

export const useSocialStore = create<SocialState>((set) => ({
  likeCounts: {},
  likedPosts: {},
  reactionCounts: {},
  userReactions: {},
  setLikeState: (postId, liked, count) =>
    set((s) => ({
      likedPosts: { ...s.likedPosts, [postId]: liked },
      likeCounts: { ...s.likeCounts, [postId]: count },
    })),
  setReactionState: (postId, counts, userReactions) =>
    set((s) => ({
      reactionCounts: { ...s.reactionCounts, [postId]: counts },
      userReactions: { ...s.userReactions, [postId]: userReactions },
    })),
}));
