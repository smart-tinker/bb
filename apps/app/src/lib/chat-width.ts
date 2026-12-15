import { useAtom, useAtomValue } from "jotai";
import type { CSSProperties } from "react";
import { chatWidthOptions, type UiPreferenceValue } from "@bb/domain";
import type { PluginThreadAction } from "@get-bb/plugin-sdk";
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

export function useChatWidthAction(): PluginThreadAction {
  const [width, setWidth] = useAtom(chatWidthAtom);
  return {
    label: "Chat width",
    icon: "Maximize2",
    detail: chatWidths[width].label,
    choices: {
      items: chatWidthOptions.map((id) => ({
        id,
        label: chatWidths[id].label,
        selected: id === width,
      })),
      hint: "Applies to all chats.",
    },
    run({ value }) {
      const option = chatWidthOptions.find((id) => id === value);
      if (option !== undefined && option !== width) setWidth(option);
    },
  };
}

export function useChatWidthLayout() {
  const width = useAtomValue(chatWidthAtom);
  const maxPx = chatWidths[width].maxPx;
  const style = {
    "--bb-chat-width": maxPx === null ? "100%" : `${maxPx}px`,
  } as CSSProperties;
  return { width, style };
}
