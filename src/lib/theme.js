export function getMode() {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function setMode(mode) {
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.style.colorScheme = mode;
  try { localStorage.setItem("theme", mode); } catch (e) {}
  window.dispatchEvent(new Event("themechange"));
}

export function initTheme() {
  let mode = "dark";
  try { mode = localStorage.getItem("theme") === "light" ? "light" : "dark"; } catch (e) {}
  setMode(mode);
}
