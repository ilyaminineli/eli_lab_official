import { createEventRecords } from "./event-records.js";

/**
 * Backwards-compatible adapter for the historic live-event directory rows.
 * @param {Array} events Existing live-event records.
 * @param {string|Element} containerId Existing target element or ID.
 */
function createLiveEvents(events, containerId) {
  return createEventRecords(events, containerId, {
    layout: "listing",
    kind: "performance",
  });
}

export { createLiveEvents };
