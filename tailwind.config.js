/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        noir: '#0D0B0E',
        velvet: '#1A1318',
        mauve: '#6B4E5A',
        'dusty-rose': '#D4849A',
        'electric-grape': '#9B6BFF',
        mint: '#7DD3C0',
        brass: '#C9A84C',
        amber: '#E8913A',
        smoke: '#E8DCC8',
        parchment: '#F5F0E6',
        mahogany: '#3D1F1F',
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        data: ['"Courier Prime"', 'monospace'],
        body: ['Inter', 'sans-serif'],
        script: ['"Dancing Script"', 'cursive'],
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "calc(var(--radius) - 6px)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        'deep': '0 20px 60px rgba(0, 0, 0, 0.6)',
        'neon-pink': '0 0 30px rgba(212, 132, 154, 0.3), 0 0 60px rgba(212, 132, 154, 0.1)',
        'neon-purple': '0 0 30px rgba(155, 107, 255, 0.3), 0 0 60px rgba(155, 107, 255, 0.1)',
        'brass': '0 4px 12px rgba(201, 168, 76, 0.3)',
        'inset-btn': 'inset 0 2px 8px rgba(0, 0, 0, 0.5)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "neon-flicker": {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
          "70%": { opacity: "0.7" },
          "85%": { opacity: "0.95" },
        },
        "ticker-scroll": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "cursor-blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        "particle-drift": {
          "0%": { transform: "translateY(100vh) translateX(0)", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { transform: "translateY(-10vh) translateX(30px)", opacity: "0" },
        },
        "key-dangle": {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        "spotlight-drift": {
          "0%, 100%": { backgroundPosition: "50% 45%" },
          "50%": { backgroundPosition: "52% 43%" },
        },
        "vu-meter": {
          "0%": { height: "20%" },
          "25%": { height: "60%" },
          "50%": { height: "40%" },
          "75%": { height: "80%" },
          "100%": { height: "30%" },
        },
        "loader-square": {
          "0%, 100%": { transform: "scaleY(1)" },
          "50%": { transform: "scaleY(0.3)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "neon-flicker": "neon-flicker 4s ease-in-out infinite",
        "neon-flicker-slow": "neon-flicker 5s ease-in-out infinite 1s",
        "neon-flicker-subtle": "neon-flicker 6s ease-in-out infinite 2s",
        "ticker-scroll": "ticker-scroll 40s linear infinite",
        "cursor-blink": "cursor-blink 0.6s step-end infinite",
        "particle-drift": "particle-drift 20s linear infinite",
        "key-dangle": "key-dangle 0.6s ease-in-out infinite",
        "spotlight-drift": "spotlight-drift 8s ease-in-out infinite",
        "vu-meter": "vu-meter 0.6s ease-in-out infinite",
        "loader-square": "loader-square 0.6s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
