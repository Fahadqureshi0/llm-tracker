export function money(n) {
  const value = Number(n || 0);
  if (value === 0) return "$0.00";
  if (value < 0.01) return "$" + value.toFixed(6);
  return "$" + value.toFixed(4);
}

export function ms(n) {
  const value = Number(n || 0);
  if (value >= 1000) return (value / 1000).toFixed(2) + " s";
  return Math.round(value) + " ms";
}

export function num(n) {
  return Number(n || 0).toLocaleString();
}

// "meta-llama/llama-4-scout" -> "llama-4-scout"
export function shortModel(name) {
  return name.split("/").pop();
}
