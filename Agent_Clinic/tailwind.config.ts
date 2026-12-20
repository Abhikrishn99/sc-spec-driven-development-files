import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#f97316",
          black: "#0a0a0a"
        }
      }
    }
  },
  plugins: []
};

export default config;
