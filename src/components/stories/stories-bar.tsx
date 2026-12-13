"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, CirclePlus, Plus, SquarePen } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { UserAvatar } from "@/components/common/bits";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { get } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import type { StoryGroup } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { CreateStoryDialog } from "./create-story-dialog";
import { StoryViewer } from "./story-viewer";

const ITEM = "flex w-[76px] shrink-0 flex-col items-center gap-1.5";
const NAME = "w-full truncate px-0.5 text-center text-xs text-muted-foreground";

/** Row of circles at the top of the feed: "+" (new post or story), then everyone with a live story. */
export function StoriesBar({ onCreatePost }: { onCreatePost: () => void }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const scroller = useRef<HTMLDivElement>(null);
  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const { data: groups = [] } = useQuery({
    queryKey: ["stories", "feed"],
    queryFn: async () => (await get<{ groups: StoryGroup[] }>("/stories/feed")).groups,
    enabled: !!user,
    refetchInterval: 120_000,
  });

  // New stories from friends appear live
  useEffect(() => {
    const s = getSocket();
    const onUpdate = () => qc.invalidateQueries({ queryKey: ["stories"] });
    s.on("story:update", onUpdate);
    return () => void s.off("story:update", onUpdate);
  }, [qc]);

  if (!user) return null;
  const scroll = (dir: number) => scroller.current?.scrollBy({ left: dir * 300, behavior: "smooth" });

  return (
    <div className="relative">
      <div ref={scroller} className="flex gap-1 overflow-x-auto py-1 [scrollbar-width:none]">
        {/* "+" → a post or a story */}
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Create a post or story" className={cn(ITEM, "group outline-none")}>
            <span className="grid size-[66px] place-items-center rounded-full border border-primary/30 bg-primary/10 text-primary transition-colors group-hover:bg-primary/20 group-focus-visible:ring-2 group-focus-visible:ring-ring group-data-[state=open]:bg-primary/20">
              <Plus className="size-7" strokeWidth={2.5} />
            </span>
            <span className={cn(NAME, "font-medium text-foreground")}>Create</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-60">
            <DropdownMenuItem onClick={onCreatePost} className="gap-3 py-2">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-identity/15 text-identity"><SquarePen className="size-4" /></span>
              <span>
                <span className="block font-medium">Post</span>
                <span className="block text-xs text-muted-foreground">Share it in the feed</span>
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setCreating(true)} className="gap-3 py-2">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-anon/15 text-anon"><CirclePlus className="size-4" /></span>
              <span>
                <span className="block font-medium">Story</span>
                <span className="block text-xs text-muted-foreground">Disappears after 24 hours</span>
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Only people with a live story (your own first if you have one) */}
        {groups.map((g, i) => {
          const name = g.isMe ? "Your story" : g.author.displayName;
          return (
            <button key={g.author.id} onClick={() => setViewing(i)} title={name} aria-label={g.isMe ? "View your story" : `View ${name}'s story`} className={cn(ITEM, "group")}>
              <span className={cn("rounded-full p-[3px] transition-transform group-hover:scale-105", g.hasUnseen ? "bg-gradient-to-tr from-primary via-fuchsia-500 to-anon" : "bg-muted-foreground/35")}>
                <UserAvatar src={g.author.avatarUrl} name={g.author.displayName} className="size-[60px] border-[2.5px] border-background bg-background text-base" />
              </span>
              <span className={NAME}>{g.isMe ? name : name.split(" ")[0]}</span>
            </button>
          );
        })}
      </div>

      {groups.length > 6 && (
        <>
          <button onClick={() => scroll(-1)} className="absolute top-1/2 -left-3 hidden size-9 -translate-y-1/2 place-items-center rounded-full border bg-card shadow-md hover:bg-accent sm:grid" aria-label="Scroll stories left"><ChevronLeft className="size-5" /></button>
          <button onClick={() => scroll(1)} className="absolute top-1/2 -right-3 hidden size-9 -translate-y-1/2 place-items-center rounded-full border bg-card shadow-md hover:bg-accent sm:grid" aria-label="Scroll stories right"><ChevronRight className="size-5" /></button>
        </>
      )}

      <CreateStoryDialog open={creating} onOpenChange={setCreating} />
      <AnimatePresence>
        {viewing !== null && groups[viewing] && <StoryViewer key={viewing} groups={groups} start={viewing} onClose={() => setViewing(null)} />}
      </AnimatePresence>
    </div>
  );
}
