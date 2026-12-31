export class AssistantMount {
  static GREETING = "Inspect repair packages, labor/parts estimates, and service bay slots.";
  static DIALOGS = {
  "book_repair_slot": {
    "title": "Reserve this repair bay slot?",
    "sentence": "Simulated local bay reservation.",
    "confirm": "Reserve bay slot",
    "decline": "Cancel reservation"
  }
};
  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", { originUrl: siteBase, sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href });
      AssistantMount.engine = booted.engine;
      const needsKey = !booted.engine.mockLLM && !booted.engine.publisherFundedLLM && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      status.textContent = needsKey ? "Assistant needs your AI provider key. Add it in AI model settings below." : "Assistant connected to this portal.";
      if (!needsKey) { const first = document.querySelector("#ns-msgs .ns-msg.bot"); if (first) first.textContent = AssistantMount.GREETING; }
      return booted.engine;
    } catch (error) { status.textContent = "Assistant could not load; portal state remains interactive."; console.error("ClaimMesh startup failed", error); return null; }
  }
}
document.addEventListener("DOMContentLoaded", () => { AssistantMount.start(); });
