import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        snoopy: {
          cream: "#FFF8E7",
          yellow: "#FFE566",
          "yellow-soft": "#FFF3B0",
          red: "#E85D4C",
          "red-soft": "#F4A89A",
          black: "#1A1A1A",
          white: "#FEFEFE",
          pastel: {
            blue: "#B8D4E3",
            pink: "#F5C6D6",
            green: "#C8E6C9",
            lavender: "#E1D5F0",
          },
        },
      },
      fontFamily: {
        comic: ["Comic Neue", "Comic Sans MS", "cursive"],
        display: ["Fredoka", "Comic Neue", "sans-serif"],
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "paw-walk": "pawWalk 2s ease-in-out infinite",
        cloud: "cloudDrift 20s linear infinite",
        "fade-in": "fadeIn 0.5s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pawWalk: {
          "0%, 100%": { opacity: "0.3", transform: "scale(0.8)" },
          "50%": { opacity: "1", transform: "scale(1)" },
        },
        cloudDrift: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(calc(100vw + 100%))" },
        },
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      boxShadow: {
        comic: "4px 4px 0px 0px rgba(26,26,26,0.9)",
        "comic-sm": "2px 2px 0px 0px rgba(26,26,26,0.7)",
      },
    },
  },
  plugins: [],
};

export default config;
