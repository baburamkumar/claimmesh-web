export class App {
  static page = null;
  constructor() { this.state = {"garageName": "Garage_Qwik", "packages": [{"code": "BUMP-01", "name": "Front Bumper Cover & Sensor Calibration", "estimateUSD": 680, "days": 2}, {"code": "DOOR-02", "name": "Side Door Panel Dent & Paint Blend", "estimateUSD": 540, "days": 2}, {"code": "GLASS-03", "name": "Windshield Replacement & ADAS Recalibration", "estimateUSD": 890, "days": 1}], "bookings": []}; App.page = this; }
  getState() { return JSON.parse(JSON.stringify(this.state)); }
  bookSlot(a) { const pkg = this.state.packages.find((x) => x.code === a.packageCode); if (!pkg) return { ok: false, reason: 'Unknown repair package code.' }; const booking = { slotId: 'BAY-' + String(this.state.bookings.length + 201), packageCode: pkg.code, packageName: pkg.name, estimateUSD: pkg.estimateUSD, preferredDate: String(a.preferredDate) }; this.state.bookings.push(booking); this.render(); return { ok: true, booking, state: this.getState() }; }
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
