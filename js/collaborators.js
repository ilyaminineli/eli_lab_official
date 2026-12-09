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
  entries.forEach((record) => {
    const collaborator = record && typeof record === "object" ? record : {};
    const name =
      collaborator.name == null ? "" : String(collaborator.name).trim();
    const href =
      collaborator.href == null ? "" : String(collaborator.href).trim();
    const role =
      collaborator.role == null ? "" : String(collaborator.role).trim();
    if (!name) return;

    const paragraph = createPortfolioText("p", "");
    const label = createPortfolioText("strong", name);
    if (href) {
      const link = createPortfolioText("a", "");
      link.href = href;
      link.appendChild(label);
      paragraph.appendChild(link);
    } else {
      paragraph.appendChild(label);
    }
    if (role) paragraph.append(" — " + role);
    container.appendChild(paragraph);
  });
  return true;
}

export { createCollaboratorsList };
