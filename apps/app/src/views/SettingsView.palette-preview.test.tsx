// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { useChatWidthAction } from "@/lib/chat-width";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultAppTheme } from "@bb/domain";
import { CompactViewportOverrideProvider } from "@bb/shared-ui/hooks/use-compact-viewport";
import { AppearanceSettingsSection } from "./SettingsView";

afterEach(async () => {
  cleanup();
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
});

function CompactViewport({ children }: { children: ReactNode }) {
  return (
    <CompactViewportOverrideProvider isCompactViewport>
      {children}
    </CompactViewportOverrideProvider>
  );
}

function renderSection({ compact = false } = {}) {
  const onAppearanceThemeChange = vi.fn();
  const onAppearanceThemePrefetch = vi.fn();
  const onAppearanceThemePreview = vi.fn();
  render(
    <AppearanceSettingsSection
      appearance={defaultAppTheme}
      appearanceDisabled={false}
      customThemes={["mine"]}
      pluginThemes={[
        {
          id: "plugin:pack:ocean",
          pluginId: "pack",
          name: "Ocean",
          description: null,
        },
      ]}
      faviconColor="default"
      onAppearanceThemeChange={onAppearanceThemeChange}
      onAppearanceThemePrefetch={onAppearanceThemePrefetch}
      onAppearanceThemePreview={onAppearanceThemePreview}
      onCreatePalette={vi.fn()}
      onFaviconColorChange={vi.fn()}
      onThemePreferenceChange={vi.fn()}
      themePreference="system"
    />,
    compact ? { wrapper: CompactViewport } : undefined,
  );
  return {
    onAppearanceThemeChange,
    onAppearanceThemePrefetch,
    onAppearanceThemePreview,
  };
}

async function openPaletteMenu() {
  fireEvent.pointerDown(screen.getByRole("button", { name: "Palette" }), {
    button: 0,
  });
  return screen.findByRole("menu");
}

describe("palette hover preview", () => {
  it("keeps the preview in place after selecting a palette so the commit does not flash", async () => {
    const { onAppearanceThemeChange, onAppearanceThemePreview } =
      renderSection();
    await openPaletteMenu();

    const item = screen.getByRole("menuitem", { name: /Nord/u });
    fireEvent.focus(item);
    onAppearanceThemePreview.mockClear();
    fireEvent.click(item);
    fireEvent.blur(item);

    expect(onAppearanceThemeChange).toHaveBeenCalledWith("nord");
    expect(onAppearanceThemePreview).not.toHaveBeenCalledWith(null);
  });
});

it("keeps the thread menu and Appearance in sync when either changes chat width", async () => {
  renderSection();
  const { result } = renderHook(useChatWidthAction);
  const trigger = screen.getByRole("button", { name: "Chat width" });
  expect(trigger.textContent).toBe("Standard");
  fireEvent.pointerDown(trigger, { button: 0 });
  expect(
    await screen.findByRole("menuitemradio", {
      name: "Standard",
      checked: true,
    }),
  ).not.toBeNull();
  fireEvent.click(screen.getByRole("menuitemradio", { name: "Wide" }));
  expect(trigger.textContent).toBe("Wide");
  expect(trigger.getAttribute("aria-description")).toBe("Wide");
  expect(
    result.current.choices?.items
      .filter((item) => item.selected)
      .map((item) => item.id),
  ).toEqual(["wide"]);
  act(() => {
    void result.current.run({ value: "full", requestRename: vi.fn() });
  });
  expect(trigger.textContent).toBe("Full width");
  fireEvent.pointerDown(trigger, { button: 0 });
  expect(
    await screen.findByRole("menuitemradio", {
      name: "Full width",
      checked: true,
    }),
  ).not.toBeNull();
});
