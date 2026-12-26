const c = (n) => `rgb(var(--${n}) / <alpha-value>)`;
module.exports = { content: ["./app/**/*.js", "./components/**/*.js"], theme: { extend: {
  colors: { plum: c("ink"), petal: c("bg"), card: c("card"), pink: c("pink"), leaf: c("leaf"), sun: c("sun") },
  fontFamily: { sans: ["Jost", "system-ui", "sans-serif"], display: ["'Cormorant Garamond'", "Georgia", "serif"] } } } };
