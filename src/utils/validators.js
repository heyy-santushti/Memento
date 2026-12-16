/* =====================================================
   VALIDATION RULES  — each returns "" when valid
===================================================== */

export const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const required = (label) => (v) => (String(v ?? "").trim() ? "" : `${label} is required.`);
export const minLen = (n, label) => (v) => (String(v ?? "").trim().length >= n ? "" : `${label} must be at least ${n} characters.`);
export const email = (v) => (emailRegex.test(String(v ?? "").trim()) ? "" : "Enter a valid email address.");
export const phone = (v) => (/^[6-9]\d{9}$/.test(String(v ?? "").replace(/\s/g, "")) ? "" : "Enter a valid 10-digit mobile number.");
export const pincode = (v) => (/^\d{6}$/.test(String(v ?? "").trim()) ? "" : "Enter a valid 6-digit PIN code.");

export function validate(values, rules) {
  const errors = {};
  Object.keys(rules).forEach((key) => {
    const list = Array.isArray(rules[key]) ? rules[key] : [rules[key]];
    for (const rule of list) {
      const msg = rule(values[key], values);
      if (msg) {
        errors[key] = msg;
        break;
      }
    }
  });
  return errors;
}

export function passwordStrength(pw = "") {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return { score, label: ["Too short", "Weak", "Okay", "Good", "Strong"][score] };
}

/* Payment */
export const cardNumberRule = (v) => (/^\d{16}$/.test(String(v).replace(/\s/g, "")) ? "" : "Enter a valid 16-digit card number.");
export function expiryRule(v) {
  const m = /^(\d{2})\/(\d{2})$/.exec(String(v));
  if (!m) return "Enter expiry as MM/YY.";
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return "Month must be between 01 and 12.";
  const end = new Date(year, month, 1);
  return end > new Date() ? "" : "This card has expired.";
}
export const cvvRule = (v) => (/^\d{3,4}$/.test(String(v)) ? "" : "Enter a valid CVV.");
export const upiRule = (v) => (/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(String(v).trim()) ? "" : "Enter a valid UPI ID (e.g. name@okbank).");
