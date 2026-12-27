const DEFAULTS = ["Red", "Dark pink", "Light blue", "Dark purple"];
export const colorList = (value) => {
  const list = (value || "").split(",").map((c) => c.trim()).filter(Boolean);
  return list.length ? list : DEFAULTS;
};
