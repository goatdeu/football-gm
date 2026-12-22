/* =====================================================================
   99 BOOT
   ===================================================================== */
applyTheme();
if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (PREFS.theme === "auto" && G) rerender(); });
parseHash();
render();
window.addEventListener("beforeunload", () => { if (G && App.saveKey) saveNow(); });

