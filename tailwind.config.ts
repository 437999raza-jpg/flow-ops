import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        "brand-ink": "#091727",
        "brand-navy": "#122A4A",
        "brand-green": "#57A14C",
        "brand-green-dark": "#3E7D36",
        "brand-mist": "#F2F5F8",
        "brand-line": "#D9E0E8",
        "brand-muted": "#5A6B7E",
      },
    },
  },
  plugins: [],
};

export default config;
