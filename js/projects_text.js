/**
 * Backwards-compatible entry point for the former two-column project list.
 * New pages should use createPortfolio from projects_3.js.
 */
import { createPortfolio } from "./projects_3.js";

export function createPortfolioText(
  projectItems,
  containerId,
  heading = "Browse the archive",
) {
  return createPortfolio(projectItems, containerId, heading, {
    columns: 2,
    showCaptions: true,
  });
}
