# ClaimMesh — Cross-Port Agent Network

Privacy-first, multi-agent auto-claim negotiation across **Driver_Claim** (`:8081`), **Insurance_Sure** (`:8082`), and **Garage_Qwik** (`:8083`), coordinated through a live Mission-Control Hub (`index.html`) and lightweight Python relay (`sync-server.py` on `:8088`).

Built for the **Cognizant Open Agentic Web Challenge**.

## Quickstart

Run the full 3-agent triangle and relay in one step:

```bash
chmod +x start-demo.sh
./start-demo.sh
```

> **Windows / WSL tip:** You can also run `bash start-demo.sh` if execute permissions aren't preserved.

Once running, open the **Hub**:
* **Hub (Launch Triangle & Live Ledger):** `http://127.0.0.1:8080/`  or   http://127.0.0.1:8080/claimmesh/index.html
* **Agent 1 — Driver_Claim:** `http://127.0.0.1:8081/`
* **Agent 2 — Insurance_Sure:** `http://127.0.0.1:8082/`
* **Agent 3 — Garage_Qwik:** `http://127.0.0.1:8083/`
* **Relay API:** `http://127.0.0.1:8088/api/state`

### Zero-Config Local Demo Mode
No API keys or external builds are required. If `sync-server.py` (`:8088`) is stopped or unreachable, every portal automatically falls back to `localStorage` + `BroadcastChannel` (`LOCAL DEMO` badge) so the demo still runs smoothly across tabs.

## 90-Second Demo Walkthrough
1. **Hub (`:8080`):** Open the 3-node triangle and expand **For Judges** to show the security boundaries and **Production Mapping** note. Click **Reset Local Demo Data** before recording for a clean slate.
2. **Driver (`:8081`):** Enter a damage summary (e.g., `radiator change`) and click **Match Garages** (or leave the text box) to rotate the top 3 of 8 partner garages (clustered within ≤15% spread). Select an out-of-network option like `PrimeBody Works` to see the automatic `[Out-of-network]` recipient safeguard.
3. **Garage (`:8083`):** Click **Hold SLT-21 & Submit Quote (₹14,500)** to hold the repair bay and advance `CLM-104` to `AWAITING_CONSENT`.
4. **Insurer (`:8082`):** Attempt an unapproved agent reserve to trigger the `403 BLOCKED_NEEDS_HUMAN` guardrail, then approve with `HUMAN` consent to reach `PRE_AUTHORIZED`.
5. **Audit Proof:** Expand the **Audit Trail & HMAC Chain** drawer on any portal to verify the event log.

## Security & Trust Boundaries
* **On-Device Vault (`sly_data`):** Driver PII and vehicle plates remain local in the browser vault; outbound handoffs pass through relay DLP redaction.
* **Human-in-the-Loop Gate:** Financial reserve commitments require explicit `HUMAN` approval (`403` otherwise).
* **BYOK Hygiene:** Optional AI provider keys are stored strictly in `sessionStorage` (cleared on tab close)—never in `localStorage` or committed code.
* **Server Keys Stay Off-Client:** No signing passphrases or relay auth tokens are embedded in browser portals.

## Production Mapping
In this demo, localhost ports `:8081–:8083` make the three trust boundaries visible side by side, and the 8-garage pool illustrates syndicated partner rotation. In production, those collapse into authenticated agent-to-agent handoffs backed by real Policy Admin (`PolicyAdmin_v2`) and DMS (`WorkshopDMS_v4`) adapters—with local vaulting, HMAC audit chains, and human consent gates preserved.