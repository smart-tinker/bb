import { useAtomValue } from "jotai";
import type { CSSProperties } from "react";
import type { UiPreferenceValue } from "@bb/domain";
import { createSyncedPreferenceAtom } from "./ui-preferences/synced-preference-atom";

export const chatWidthAtom = createSyncedPreferenceAtom("thread.chatWidth");
export const chatWidths = {
  standard: { label: "Standard", maxPx: 760 },
  wide: { label: "Wide", maxPx: 1100 },
  full: { label: "Full width", maxPx: null },
} satisfies Record<
  UiPreferenceValue<"thread.chatWidth">,
  { label: string; maxPx: number | null }
>;

export function useChatWidthLayout() {
  const width = useAtomValue(chatWidthAtom);
  const maxPx = chatWidths[width].maxPx;
  const style = {
    "--bb-chat-width": maxPx === null ? "100%" : `${maxPx}px`,
  } as CSSProperties;
  return { width, style };
}
