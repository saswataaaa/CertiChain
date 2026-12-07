// =====================================================================
//  src/utils/validation.js
//  Form and file validation. Each validator returns an error message
//  (string) or an empty string when the value is fine.
// =====================================================================

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/** Trim, collapse spaces and drop invisible control characters. */
export function cleanText(value) {
  return String(value || "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function validateName(value, label = "Name") {
  const v = cleanText(value);
  if (!v) return `${label} is required.`;
  if (v.length < 2) return `${label} must be at least 2 characters.`;
  if (v.length > 100) return `${label} must be 100 characters or fewer.`;
  return "";
}

export function validateStudentName(value) {
  const base = validateName(value, "Student name");
  if (base) return base;
  if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(cleanText(value))) {
    return "Student name can only contain letters, spaces, dots, hyphens and apostrophes.";
  }
  return "";
}

export function validateRegistrationNumber(value) {
  const v = cleanText(value);
  if (!v) return "Registration number is required.";
  if (!/^[A-Za-z0-9][A-Za-z0-9\-/_.]{2,29}$/.test(v)) {
    return "Use 3 to 30 letters, numbers, hyphens or slashes (for example 2101289045).";
  }
  return "";
}

export function validateCertificateId(value) {
  const v = String(value || "").trim();
  if (!v) return "Certificate ID is required.";
  if (!/^[A-Za-z0-9][A-Za-z0-9\-_/.]{2,63}$/.test(v)) {
    return "Certificate ID must be 3 to 64 characters: letters, numbers, hyphens, dots, slashes or underscores. No spaces.";
  }
  return "";
}

export function validateIssueDate(value) {
  if (!value) return "Issue date is required.";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Enter a valid date.";
  if (date > new Date()) return "Issue date cannot be in the future.";
  if (date.getFullYear() < 1900) return "Enter a valid issue date.";
  return "";
}

/**
 * Check a chosen file: must be a real, non-empty PDF under 10 MB.
 * Async because it reads the first bytes to confirm the "%PDF" signature.
 */
export async function validatePdfFile(file) {
  if (!file) return "Please choose a PDF file.";
  const looksLikePdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (!looksLikePdf) return "Only PDF files are accepted.";
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_FILE_SIZE) return "The file is larger than 10 MB. Choose a smaller PDF.";
  try {
    const head = await file.slice(0, 5).text();
    if (head !== "%PDF-") return "This file does not look like a valid PDF.";
  } catch {
    return "The file could not be read. Please select it again.";
  }
  return "";
}
