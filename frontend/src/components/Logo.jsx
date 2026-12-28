// StockBill brand logo updated for the Indigo & Slate theme.
// Use variant="big" on the dark Login/Register panel.
function Logo({ variant = 'default', className = '' }) {
  const isBig = variant === 'big';
  const bgColor = isBig ? '#FFFFFF' : '#3B5BDB';
  const receiptColor = isBig ? '#1E2B6F' : '#FFFFFF';
  const barColor = isBig ? '#FFFFFF' : '#3B5BDB';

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
        <path fill="#F59E0B" d="M27.5 14h4v17h-4z" />
      </svg>
      <span className="brand-text">
        StockBill
        <small>Billing and inventory</small>
      </span>
    </div>
  );
}

export default Logo;
