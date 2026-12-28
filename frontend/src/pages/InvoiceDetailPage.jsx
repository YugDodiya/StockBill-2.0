import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal';
import { formatRupees } from '../utils/money';
import { calcInvoice, getInvoiceDue, getShareHref } from '../utils/billing';

// Printable tax invoice detail with Cancel bill (Admin) and WhatsApp share link.
function InvoiceDetailPage({ user, invoices, shop, customers, onCancelBill }) {
  const navigate = useNavigate();
  const params = useParams();
  const invNo = decodeURIComponent(params['*'] || '');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const inv = invoices.find((i) => i.no === invNo) || invoices[0];
  if (!inv) {
    return (
      <div className="card empty">
        <b>Invoice not found</b>
        <button type="button" className="btn" onClick={() => navigate('/invoices')}>
          Back to invoices
        </button>
      </div>
    );
  }

  const calc = calcInvoice(inv.items, inv.disc);
  const due = getInvoiceDue(inv);
  const isAdmin = user.role !== 'Staff';
  const canCancel = isAdmin && inv.status === 'ACTIVE';
  const statusText =
    inv.status === 'CANCELLED'
      ? 'CANCELLED'
      : due > 0
      ? 'BALANCE DUE'
      : 'PAID';
  const statusColor =
    inv.status === 'CANCELLED' || due > 0 ? 'var(--bad)' : 'var(--good)';

  const shareHref =
    inv.status === 'CANCELLED' ? '' : getShareHref(inv, shop, customers);

  const summaryRows = [
    ['Subtotal', formatRupees(calc.sub, true), false],
    [`Discount ${inv.disc}%`, `−${formatRupees(calc.discount, true)}`, false],
    ['Grand total (incl. GST)', formatRupees(calc.total, true), true],
    ['Taxable value', formatRupees(calc.taxable, true), false],
    ['CGST', formatRupees(calc.cgst, true), false],
    ['SGST', formatRupees(calc.sgst, true), false],
    ...(inv.returned
      ? [['Returned', `−${formatRupees(inv.returned, true)}`, false]]
      : []),
    ['Amount paid', formatRupees(inv.paid, true), false],
    ['Balance', formatRupees(due, true), true],
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="detail-bar noprint">
        <button
          type="button"
          className="btn"
          onClick={() => navigate('/invoices')}
        >
          Back to invoices
        </button>

        <div className="actions-row">
          {canCancel && (
            <button
              type="button"
              className="btn danger"
              onClick={() => setConfirmOpen(true)}
            >
              Cancel bill
            </button>
          )}
          <button
            type="button"
            className="btn"
            onClick={() => window.print()}
          >
            Print or save as PDF
          </button>
          {shareHref && (
            <a
              className="btn pri"
              href={shareHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Send on WhatsApp
            </a>
          )}
        </div>
      </div>

      <article className="card paper fade">
        <div className="paper-head">
          <div>
            <h1 style={{ fontSize: 20 }}>{shop.name}</h1>
            <div className="small mute">
              {shop.address}
              <br />
              GSTIN: {shop.gstin}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <b>Tax invoice</b>
            <div className="mono">{inv.no}</div>
            <div className="small mute">{inv.date}</div>
            <b className="small" style={{ color: statusColor }}>
              {statusText}
            </b>
          </div>
        </div>

        <div className="small">
          Customer: <b>{inv.cust}</b>
          <br />
          Paid by {inv.method}, billed by {inv.by}
        </div>

        <div
          className="tablewrap"
          style={{ border: '1px solid var(--line)', borderRadius: 'var(--r1)' }}
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">SKU</th>
                <th scope="col">Qty</th>
                <th scope="col">Price</th>
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {inv.items.map((line, idx) => {
                const notes = [
                  line.imei ? `IMEI: ${line.imei.join(', ')}` : '',
                  line.ret ? `Returned: ${line.ret}` : '',
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <tr key={idx}>
                    <td>
                      {line.name}
                      {notes && <div className="small mute">{notes}</div>}
                    </td>
                    <td className="mono">{line.sku}</td>
                    <td>{line.qty}</td>
                    <td>{formatRupees(line.price)}</td>
                    <td>{formatRupees(line.price * line.qty)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="paper-summary">
          {summaryRows.map(([label, val, bold]) => (
            <div key={label} style={{ fontWeight: bold ? 800 : 400 }}>
              <span>{label}</span>
              <span>{val}</span>
            </div>
          ))}
        </div>
      </article>

      <ConfirmModal
        isOpen={confirmOpen}
        title={`Cancel bill ${inv.no}?`}
        message="The items go back into stock. The bill stays in the list, marked as cancelled. This cannot be undone."
        confirmLabel="Cancel bill"
        cancelLabel="Keep bill"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          onCancelBill(inv.no);
          setConfirmOpen(false);
        }}
      />
    </div>
  );
}

export default InvoiceDetailPage;
