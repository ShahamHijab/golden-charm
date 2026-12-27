const c = (n) => `rgb(var(--${n}) / <alpha-value>)`;
module.exports = { content: ["./app/**/*.js", "./components/**/*.js"], theme: { extend: {
  colors: { plum: c("ink"), petal: c("bg"), card: c("card"), pink: c("pink"), leaf: c("leaf"), sun: c("sun") },
  fontFamily: { sans: ["Quicksand", "system-ui", "sans-serif"], script: ["'Great Vibes'", "cursive"], display: ["'Playfair Display'", "Georgia", "serif"] } } } };
