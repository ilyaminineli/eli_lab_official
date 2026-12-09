/**
 * Backwards-compatible four-column portfolio renderer.
 * Keep this import for older pages; all card construction now lives in
 * projects_3.js so card markup and image behaviour stay consistent.
 */
import { createPortfolio as createSharedPortfolio } from "./projects_3.js";

export function createPortfolio(projectItems, containerId) {
  return createSharedPortfolio(projectItems, containerId, "", {
    columns: 4,
    showCaptions: false,
  });
}
