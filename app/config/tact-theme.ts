import type { UiKitConfig, UseThemeOptions } from "tact-ui"

export const portfolioPalette = {
  backgroundDark: "#050a14",
  backgroundLight: "#f8fafc",
  surface: "#0a192f",
  surfaceSecondary: "#112240",
  primary400: "#e0b3ff",
  primary500: "#b87eef",
  primary600: "#995cd6"
}

export const portfolioThemeOptions = {
  defaultMode: "dark",
  defaultAccent: portfolioPalette.primary500,
  applyAccent: false,
  storageKey: "portfolio:theme"
} satisfies UseThemeOptions

export const portfolioTactTheme = {
  accent: portfolioPalette.primary500,
  neutral: "slate",
  radius: "md",
  density: "compact",
  elevation: "flat",
  tokens: {
    "--ui-bg": "light-dark(var(--portfolio-bg-light), var(--portfolio-bg-dark))",
    "--ui-surface": "light-dark(white, #0d1626)",
    "--ui-fg": "light-dark(#111827, #f9fafb)",
    "--ui-surface-50": "light-dark(#f8fafc, #101b2e)",
    "--ui-surface-100": "light-dark(#f2ebfc, #24233d)",
    "--ui-border-100": "light-dark(rgb(0 0 0 / 8%), rgb(255 255 255 / 8%))",
    "--ui-border-200": "light-dark(rgb(0 0 0 / 10%), rgb(255 255 255 / 10%))",
    "--ui-spotlight-edge": "light-dark(rgb(124 58 237 / 85%), rgb(184 126 239 / 92%))",
    "--ui-spotlight-glow": "light-dark(rgb(139 92 246 / 9%), rgb(184 126 239 / 11%))",
    "--ui-button-height-lg": "3.125rem"
  },
  components: {
    Breadcrumb: { variant: "plain", highlightCurrent: true },
    CommandPaletteTrigger: {
      size: "md",
      variant: "outline",
      ui: {
        button:
          "bg-black/5 dark:bg-white/10 border-black/10 dark:border-white/20 text-gray-700 dark:text-white/80 hover:bg-black/10 dark:hover:bg-white/15"
      }
    },
    Input: { ui: { input: "text-gray-900 dark:text-white" } },
    Select: {
      size: "md",
      variant: "outlined",
      ui: {
        trigger:
          "border-black/10 bg-black/5 text-gray-900 dark:border-white/20 dark:bg-white/10 dark:text-white"
      }
    },
    TabStrip: {
      size: "md",
      ui: {
        root: "border-black/10 bg-black/5 dark:border-white/20 dark:bg-white/10"
      }
    },
    ScrollBlock: { edgeFade: true, ui: { thumb: "bg-primary-400/30 hover:bg-primary-400/60" } },
    Drawer: { variant: "flush", backdrop: "blur" },
    Collapse: {
      variant: "plain",
      ui: {
        trigger: "px-4 py-3 text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-100",
        content: "px-4 pt-0"
      }
    },
    Range: {
      ui: {
        root: "h-5",
        track: "bg-black/10 dark:bg-white/10",
        thumb: "size-4 border-primary-500 bg-white dark:bg-[#0d1626]",
        range: "bg-primary-500"
      }
    },
    CommandPalette: {
      backdrop: "blur",
      size: "lg",
      ui: { input: "focus-visible:outline-none" }
    }
  },
  typography: { preset: "clean", body: "Inter" }
} satisfies UiKitConfig
