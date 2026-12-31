import { App } from "./script.js";
export class SiteActions {
  static registerActions(actions) {
    actions.register({ name: "get_claim_state", description: "Read claim and policy state.", effect: "read", inputSchema: {"type": "object", "properties": {}, "required": [], "additionalProperties": false}, execute: () => App.page.getState() });
    actions.register({ name: "draft_incident", description: "Save an incident draft.", effect: "write", inputSchema: {"type": "object", "properties": {"summary": {"type": "string"}, "location": {"type": "string"}, "damageArea": {"type": "string"}}, "required": ["summary", "damageArea"], "additionalProperties": false}, execute: (a) => App.page.draftIncident(a) });
    actions.register({ name: "submit_claim_package", description: "Submit current incident draft.", effect: "irreversible", inputSchema: {"type": "object", "properties": {}, "required": [], "additionalProperties": false}, execute: () => App.page.submitClaim() });
  }
}

export function registerActions(actions) {
  return SiteActions.registerActions(actions);
}
