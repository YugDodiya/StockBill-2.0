// Exact StockBill logo from the design reference.
// Use variant="big" on the dark Login panel in Step 2.
function Logo({ variant = 'default', className = '' }) {
  const isBig = variant === 'big';
  const bgColor = isBig ? '#FFFFFF' : '#0E5E6F';
  const receiptColor = isBig ? '#0B3C47' : '#FFFFFF';
  const barColor = isBig ? '#FFFFFF' : '#0E5E6F';

  return (
    <div className={`brand ${isBig ? 'big' : ''} ${className}`.trim()}>
      <svg
        className="brand-mark"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        aria-hidden="true"
      >
        <rect width="48" height="48" rx="12" fill={bgColor} />
        <path
          fill={receiptColor}
          d="M13 9h22a2 2 0 012 2v28l-4.3-3-4.3 3-4.4-3-4.4 3-4.3-3-4.3 3V11a2 2 0 012-2z"
        />
        <path fill={barColor} d="M16.5 24h4v7h-4zM22 19h4v12h-4z" />
        <path fill="#E59A23" d="M27.5 14h4v17h-4z" />
      </svg>
      <span className="brand-text">
        StockBill
        <small>Billing and inventory</small>
      </span>
    </div>
  );
}

export default Logo;
