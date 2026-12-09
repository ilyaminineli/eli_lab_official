import { createEventRecords } from "./event-records.js";

/**
 * Backwards-compatible adapter for the archive-style exhibition/event layout.
 * @param {Array} exhibitions Existing exhibition records.
 * @param {string|Element} containerId Existing target element or ID.
 * @param {{kind?: "exhibition"|"performance"|"event"}} options Optional semantic record kind.
 */
function createExhibitions(exhibitions, containerId, options = {}) {
  return createEventRecords(exhibitions, containerId, {
    layout: "archive",
    kind: options.kind || "exhibition",
  });
}

export { createExhibitions };
