export class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_garage_state",
      description: "Read repair packages and bay slots.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false,
      },
      execute: () => App.page.getState(),
    });
    actions.register({
      name: "book_repair_slot",
      description: "Reserve a simulated repair bay slot.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        properties: {
          packageCode: { type: "string" },
          preferredDate: { type: "string" },
        },
        required: ["packageCode", "preferredDate"],
        additionalProperties: false,
      },
      execute: (a) => App.page.bookSlot(a),
    });
  }
}

export function registerActions(actions) {
  return SiteActions.registerActions(actions);
}
