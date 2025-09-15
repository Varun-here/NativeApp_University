/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require("nativewind/preset")],
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}", // <- includes (tabs)/*
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: { extend: {} },
};
