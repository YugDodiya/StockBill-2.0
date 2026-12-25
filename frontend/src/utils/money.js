// Money is stored in paise (integer) to avoid decimal bugs.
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
