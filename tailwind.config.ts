import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand primary: Teal-Green.
        // Text/filled buttons use 600+ (white on 600 = 5.0:1, AA). 500 is for graphics.
        primary: {
          "50": "#F0FBF7",
          "100": "#DCFAEF",
          "200": "#B8F2DC",
          "300": "#85E4C3",
          "400": "#4DCBA3",
          "500": "#2D9C7D",
          "600": "#1E7D63",
          "700": "#186250",
          "800": "#134E40",
          "900": "#0F3D32",
          DEFAULT: "#1E7D63",
          foreground: "#FFFFFF",
        },
        // Warm neutrals. 500 was darkened (#8C8880 → #75716A) so tertiary text
        // reaches 4.5:1 on white and on the page background.
        warm: {
          "50": "#FAFAF8",
          "100": "#F5F4F0",
          "200": "#ECEAE4",
          "300": "#D8D5CC",
          "400": "#A9A59B",
          "500": "#75716A",
          "600": "#5F5B54",
          "700": "#4A4741",
          "800": "#33302B",
          "900": "#1C1B18",
        },
        background: "#FAFAF8",
        foreground: "#1C1B18",
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#1C1B18",
        },
        border: "#ECEAE4",
        input: "#ECEAE4",
        ring: "#2D9C7D",
        muted: {
          DEFAULT: "#F5F4F0",
          foreground: "#75716A",
        },
        accent: {
          DEFAULT: "#F0FBF7",
          foreground: "#186250",
        },
        destructive: {
          DEFAULT: "#DC2626",
          foreground: "#FFFFFF",
        },
        success: "#16A34A",
        warning: "#D97706",
      },
      borderRadius: {
        lg: "16px",
        md: "12px",
        sm: "8px",
        xl: "20px",
        "2xl": "24px",
        "3xl": "28px",
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "PingFang SC",
          "Hiragino Sans GB",
          "Microsoft YaHei",
          "Noto Sans SC",
          "Noto Sans CJK SC",
          "Source Han Sans SC",
          "system-ui",
          "sans-serif",
        ],
        mono: ["ui-monospace", "monospace"],
      },
      fontSize: {
        display: ["28px", { lineHeight: "1.2", fontWeight: "700" }],
        title: ["22px", { lineHeight: "1.3", fontWeight: "600" }],
        body: ["16px", { lineHeight: "1.6", fontWeight: "400" }],
        caption: ["13px", { lineHeight: "1.5", fontWeight: "400" }],
        micro: ["11px", { lineHeight: "1.4", fontWeight: "500" }],
      },
      boxShadow: {
        card: "0 1px 2px rgba(28, 27, 24, 0.04), 0 2px 10px -4px rgba(28, 27, 24, 0.07)",
        float: "0 10px 30px -10px rgba(28, 27, 24, 0.22)",
        nav: "0 -1px 0 rgba(28, 27, 24, 0.05), 0 -10px 30px -18px rgba(28, 27, 24, 0.18)",
      },
      maxWidth: {
        mobile: "430px",
      },
      height: {
        "bottom-nav": "64px",
        topbar: "56px",
      },
      minHeight: {
        topbar: "56px",
      },
      spacing: {
        safe: "env(safe-area-inset-bottom)",
      },
      zIndex: {
        nav: "40",
        overlay: "50",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out both",
        "slide-up": "slideUp 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
        "pulse-dot": "pulseDot 1.4s ease-in-out infinite",
        "sheet-up": "sheetUp 0.32s cubic-bezier(0.22, 1, 0.36, 1)",
        pop: "pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(12px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        pulseDot: {
          "0%, 80%, 100%": { transform: "scale(0)", opacity: "0.5" },
          "40%": { transform: "scale(1)", opacity: "1" },
        },
        sheetUp: {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
        pop: {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
