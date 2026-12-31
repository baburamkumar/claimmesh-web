export class App {
  static page = null;
  constructor() { this.state = {"insurerName": "Insurance_Sure", "coverageType": "Comprehensive + Collision", "deductibleUSD": 250, "maxRepairCapUSD": 4500, "authorizations": []}; App.page = this; }
  getState() { return JSON.parse(JSON.stringify(this.state)); }
  preauthorize(a) { const cost = Number(a.estimatedCostUSD || 0); if (cost <= 0 || cost > this.state.maxRepairCapUSD) return { ok: false, reason: 'Cost outside policy cap.' }; const auth = { authId: 'AUTH-' + String(this.state.authorizations.length + 501), claimRef: String(a.claimRef), estimatedCostUSD: cost, netInsurerPayoutUSD: Math.max(0, cost - this.state.deductibleUSD) }; this.state.authorizations.push(auth); this.render(); return { ok: true, authorization: auth, state: this.getState() }; }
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
