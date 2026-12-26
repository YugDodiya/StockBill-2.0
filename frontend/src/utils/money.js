// Money is stored in paise (integer) to avoid floating-point decimal bugs.
// Example: 1399900 paise -> ₹13,999 (or ₹13,999.00 when showDecimals is true)
export function formatRupees(paise, showDecimals = false) {
  const rupees = (Number(paise) || 0) / 100;
  return (
    '₹' +
    rupees.toLocaleString('en-IN', {
      minimumFractionDigits: showDecimals ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}

// Convert user-entered rupees string (e.g. "500.50") to integer paise (50050).
export function rupeesToPaise(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.round(num * 100);
}

// Convert integer paise back to a plain string for form inputs.
export function paiseToInput(paise) {
  if (paise === undefined || paise === null || paise === '') return '';
  return String(Math.round(Number(paise)) / 100);
}
