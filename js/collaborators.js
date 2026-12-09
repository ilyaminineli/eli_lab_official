/**
 * Backwards-compatible collaborator list renderer.
 * Record text is inserted with textContent, never HTML interpolation.
 */
import {
  resolvePortfolioContainer,
  createPortfolioText,
} from "./portfolio-core.js";

function createCollaboratorsList(collaborators, target) {
  const container = resolvePortfolioContainer(target);
  if (!container) return false;
  container.replaceChildren();
  const entries = Array.isArray(collaborators) ? collaborators : [];
  entries.forEach(({ name, href, role } = {}) => {
    const paragraph = createPortfolioText("p", "");
    const label = createPortfolioText("strong", name || "");
    if (href) {
      const link = createPortfolioText("a", "");
      link.href = href;
      link.appendChild(label);
      paragraph.appendChild(link);
    } else {
      paragraph.appendChild(label);
    }
    if (role) paragraph.append(" — " + String(role));
    container.appendChild(paragraph);
  });
  return true;
}

export { createCollaboratorsList };
