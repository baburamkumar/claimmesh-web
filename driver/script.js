export class App {
  static page = null;
  constructor() { this.state = {"policyNumber": "POL-CM-88412", "vehicle": "2024 Compact Hatchback (Silver)", "incidentDraft": null, "submittedClaims": [], "portals": {"driver": "https://baburamkumar.github.io/claimmesh-web/driver/", "insurer": "https://baburamkumar.github.io/claimmesh-web/insurer/", "garage": "https://baburamkumar.github.io/claimmesh-web/garage/"}}; App.page = this; }
  getState() { return JSON.parse(JSON.stringify(this.state)); }
  draftIncident(a) { this.state.incidentDraft = { summary: String(a.summary || '').trim(), location: String(a.location || 'Local road').trim(), damageArea: String(a.damageArea || 'Front bumper').trim(), updatedAt: new Date().toISOString() }; this.render(); return { ok: true, state: this.getState() }; }
  submitClaim() { if (!this.state.incidentDraft) return { ok: false, reason: 'No incident draft exists yet.' }; const rec = { claimId: 'CLM-' + String(this.state.submittedClaims.length + 101), ...this.state.incidentDraft, status: 'Submitted' }; this.state.submittedClaims.push(rec); this.state.incidentDraft = null; this.render(); return { ok: true, claim: rec, state: this.getState() }; }
  render() {
    const el = document.querySelector("#claimmesh-state");
    if (!el) return;
    el.textContent = JSON.stringify(this.state, null, 2);
    el.style.borderColor = "#f59e0b";
    el.style.boxShadow = "0 0 0 3px rgba(245, 158, 11, 0.25)";
    clearTimeout(this._flash);
    this._flash = setTimeout(() => { el.style.borderColor = "#cbd5e1"; el.style.boxShadow = "none"; }, 900);
  }
}
window.App = App;
const bootPage = () => { if (!App.page) new App(); App.page.render(); };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootPage);
else bootPage();
