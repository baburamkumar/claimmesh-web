export class AssistantMount {
  static GREETING = "Check motor policy coverage, deductible rules, and claim pre-authorizations.";
  static DIALOGS = {
  "preauthorize_claim": {
    "title": "Issue simulated claim pre-authorization?",
    "sentence": "Simulated local pre-authorization.",
    "confirm": "Authorize claim",
    "decline": "Do not authorize"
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
