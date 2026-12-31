/* demo-tables.js — ClaimMesh localStorage state & per-screen projections */
(function (global) {
  const STORE_KEY = "claimmesh_demo_db_v1";

  const SEED_DB = {
    sly_data: {
      note: "ON-DEVICE ONLY — Never sent to Insurance_Sure or Garage_Qwik",
      driver_name: "Arjun Krishnan",
      phone: "+91-98400-XXXXX",
      vehicle_plate: "TN-07-CM-2026",
      email: "arjun.local@example.com"
    },
    claims: [
      {
        claim_id: "CLM-104",
        policy_id: "POL-9001",
        slot_id: null,
        damage_type: "Rear bumper scratch (minor)",
        est_cost_inr: 0,
        consent_status: "PENDING",
        stage: "OPEN",
        updated_at: "2026-12-18T10:00:00Z"
      },
      {
        claim_id: "CLM-098",
        policy_id: "POL-8842",
        slot_id: "SLT-01",
        damage_type: "Left mirror housing crack",
        est_cost_inr: 4500,
        consent_status: "APPROVED",
        stage: "CLOSED",
        updated_at: "2026-11-29T14:20:00Z"
      }
    ],
    policies: [
      {
        policy_id: "POL-9001",
        vehicle_model: "Compact Hatchback (2024)",
        coverage_cap_inr: 45000,
        deductible_inr: 2000,
        reserved_inr: 0,
        status: "ACTIVE"
      },
      {
        policy_id: "POL-8842",
        vehicle_model: "Sedan (2023)",
        coverage_cap_inr: 60000,
        deductible_inr: 3000,
        reserved_inr: 4500,
        status: "ACTIVE"
      }
    ],
    repair_slots: [
      {
        slot_id: "SLT-21",
        claim_id: null,
        date: "2026-12-22",
        bay: "Bay-A (Paint)",
        part_scope: "Rear bumper repaint & buff",
        quote_inr: 8500,
        availability: "OPEN"
      },
      {
        slot_id: "SLT-22",
        claim_id: null,
        date: "2026-12-23",
        bay: "Bay-B (Body)",
        part_scope: "Rear bumper clip & blend",
        quote_inr: 11200,
        availability: "OPEN"
      },
      {
        slot_id: "SLT-01",
        claim_id: "CLM-098",
        date: "2026-11-30",
        bay: "Bay-C (Trim)",
        part_scope: "Left mirror housing",
        quote_inr: 4500,
        availability: "BOOKED"
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const fresh = clone(SEED_DB);
    saveDB(fresh);
    return fresh;
  }

  function saveDB(db) {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
    window.dispatchEvent(new CustomEvent("claimmesh:db-updated", { detail: db }));
  }

  function resetDB() {
    const fresh = clone(SEED_DB);
    saveDB(fresh);
    return fresh;
  }

  /* Real-world visibility projections per screen */
  function getView(role) {
    const db = loadDB();
    switch (role) {
      case "driver":
        return {
          sly_data: db.sly_data,
          claims: db.claims.filter(c => c.claim_id === "CLM-104")
        };
      case "insurer":
        return {
          policies: db.policies,
          active_ref: db.claims
            .filter(c => c.claim_id === "CLM-104")
            .map(({ claim_id, policy_id, damage_type, stage }) => ({
              claim_id, policy_id, damage_type, stage
            }))
        };
      case "garage":
        return {
          repair_slots: db.repair_slots,
          active_ref: db.claims
            .filter(c => c.claim_id === "CLM-104")
            .map(({ claim_id, damage_type, stage }) => ({
              claim_id, damage_type, stage
            }))
        };
      case "hub":
      default:
        return db; // Judge / Trace View on index.html
    }
  }

  /* Deterministic workflow transitions (0 LLM tokens) */
  function markQuoted(claimId = "CLM-104", slotId = "SLT-21") {
    const db = loadDB();
    const claim = db.claims.find(c => c.claim_id === claimId);
    const slot = db.repair_slots.find(s => s.slot_id === slotId);
    if (!claim || !slot) return db;

    slot.claim_id = claim.claim_id;
    slot.availability = "HELD";
    claim.slot_id = slot.slot_id;
    claim.est_cost_inr = slot.quote_inr;
    claim.stage = "AWAITING_CONSENT";
    claim.consent_status = "AWAITING_HUMAN";
    claim.updated_at = new Date().toISOString();

    saveDB(db);
    return db;
  }

  function approveConsent(claimId = "CLM-104") {
    const db = loadDB();
    const claim = db.claims.find(c => c.claim_id === claimId);
    if (!claim) return db;

    const policy = db.policies.find(p => p.policy_id === claim.policy_id);
    const slot = db.repair_slots.find(s => s.slot_id === claim.slot_id);

    claim.consent_status = "APPROVED";
    claim.stage = "PRE_AUTHORIZED";
    claim.updated_at = new Date().toISOString();

    if (policy) {
      policy.reserved_inr = Math.max(0, claim.est_cost_inr - policy.deductible_inr);
      policy.status = "PRE_AUTH_RESERVED";
    }
    if (slot) {
      slot.availability = "BOOKED";
    }

    saveDB(db);
    return db;
  }

  /* Lightweight 1-line JSON slice for LLM prompts (~40 tokens) */
  function getPromptSlice(claimId = "CLM-104") {
    const db = loadDB();
    const c = db.claims.find(x => x.claim_id === claimId);
    const p = c ? db.policies.find(x => x.policy_id === c.policy_id) : null;
    const s = c && c.slot_id ? db.repair_slots.find(x => x.slot_id === c.slot_id) : null;
    return {
      claim_id: c?.claim_id,
      stage: c?.stage,
      damage: c?.damage_type,
      est_inr: c?.est_cost_inr,
      cap_inr: p?.coverage_cap_inr,
      deductible_inr: p?.deductible_inr,
      slot_id: s?.slot_id || null,
      slot_status: s?.availability || "NONE"
    };
  }

  global.ClaimMeshDB = {
    loadDB,
    resetDB,
    getView,
    markQuoted,
    approveConsent,
    getPromptSlice
  };
})(window);