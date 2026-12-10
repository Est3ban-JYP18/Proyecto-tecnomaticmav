/**
 * Utilidad de sanitización para prevenir vulnerabilidades de Cross-Site Scripting (XSS)
 * en plantillas HTML dinámicas (por ejemplo, en modales de SweetAlert2).
 */

export const escapeHtml = (str) => {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};
