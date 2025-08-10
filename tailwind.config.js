/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Sato", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#F5FCF4",
          100: "#F0F5EF",
          200: "#C4DBD5",
          300: "#92AAA3",
          400: "#355F53",
          500: "#008060",
          600: "#002E22",
        },
        error: "#CE3C55",
        success: "#37D7AF",
        maroon: "#B82E58",
        tigersEye: "#DF943C",
      },
      keyframes: {
        slideLoop: {
          "0%": { transform: "translateY(0%)" },
          "50%": { transform: "translateY(150%)" },
          "100%": { transform: "translateY(0%)" },
        },
        imageZoom: {
          "0%, 20%": { transform: "scale(1)", zIndex: "0" },
          "30%, 50%": { transform: "scale(1.3)", zIndex: "10" },
          "60%, 100%": { transform: "scale(1)", zIndex: "0" },
        },
        cardApproach: {
          "0%": { transform: "translateX(105%)" },
          "40%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(105%)" },
        },
        avatarShiftScale: {
          "0%": { transform: "translateX(100px) scale(1)" },
          "40%": { transform: "translateX(0) scale(0.80)" },
          "50%": { transform: "translateX(0) scale(0.80)" },
          "100%": { transform: "translateX(100px) scale(1)" },
        },
        slideCardsY: {
          "0%, 20%": { transform: "translateY(0)" },
          "40%, 80%": { transform: "translateY(-150px)" },
          "100%": { transform: "translateY(0)" },
        },
        slideOptionsY: {
          "0%, 40%": { transform: "translateY(-150px)" },
          "60%, 80%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-150px)" },
        },
      },
      animation: {
        "slide-loop": "slideLoop 4s linear infinite",
        "image-zoom": "imageZoom 6s ease-in-out infinite",
        "card-approach": "cardApproach 6s ease-in-out infinite",
        "avatar-shift": "avatarShiftScale 6s ease-in-out infinite",
        "card-slide-y": "slideCardsY 5s ease-in-out infinite",
        "slide-options-y": "slideOptionsY 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
