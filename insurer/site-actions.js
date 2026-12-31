import { App } from "./script.js";
export class SiteActions {
  static registerActions(actions) {
    actions.register({ name: "get_policy_state", description: "Read policy terms and pre-authorizations.", effect: "read", inputSchema: {"type": "object", "properties": {}, "required": [], "additionalProperties": false}, execute: () => App.page.getState() });
    actions.register({ name: "preauthorize_claim", description: "Issue simulated claim pre-authorization.", effect: "irreversible", inputSchema: {"type": "object", "properties": {"claimRef": {"type": "string"}, "estimatedCostUSD": {"type": "number"}}, "required": ["claimRef", "estimatedCostUSD"], "additionalProperties": false}, execute: (a) => App.page.preauthorize(a) });
  }
}

export function registerActions(actions) {
  return SiteActions.registerActions(actions);
}
