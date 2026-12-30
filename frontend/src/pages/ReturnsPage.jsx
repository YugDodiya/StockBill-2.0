import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import DataTable from '../components/DataTable';
import { formatRupees, paiseToInput, rupeesToPaise } from '../utils/money';
import { getInvoiceDue } from '../utils/billing';

// Calculate discounted return value & suggested cash refund (in integer paise).
function calcSuggestedRefund(inv, line, qtyNum) {
  if (!inv || !line || !(qtyNum >= 1)) return { amount: 0, suggested: 0 };
  const grossSub = inv.items.reduce((sum, l) => sum + l.price * l.qty, 0);
  const factor = grossSub > 0 ? inv.total / grossSub : 0;
  const amount = Math.round(qtyNum * line.price * factor);
  const suggested = Math.max(0, Math.min(amount - getInvoiceDue(inv), inv.paid));
  return { amount, suggested };
}

// Sales return page: lists ONLY returned products with Branch and Taken by info.
// Inside "+ New return", enter the bill number, pick the exact item & quantity,
// and specify the money refunded back to the customer.
function ReturnsPage({
  user,
  shop,
  branches = [],
  invoices,
  returns,
  onReturnItem,
}) {
  const isMainAdmin = user && user.role === 'MainAdmin';
  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [billInput, setBillInput] = useState('');
  const [foundInvKey, setFoundInvKey] = useState(''); // `${branchId}::${no}`
  const [selectedIndex, setSelectedIndex] = useState('');
  const [qty, setQty] = useState('1');
  const [refundInput, setRefundInput] = useState('0');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const activeInvoices = invoices.filter((inv) => inv.status === 'ACTIVE');

  const getBranchName = (bId) => {
    const found = branches.find((b) => b.id === bId);
    return found ? found.name : shop ? shop.name : 'Unknown';
  };

  // Lock background scroll & close on Escape while modal is open.
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function handleEsc(e) {
      if (e.key === 'Escape') setModalOpen(false);
    }
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleEsc);
    };
  }, [modalOpen]);

  const foundInvoice = foundInvKey
    ? invoices.find((inv) => `${inv.branchId}::${inv.no}` === foundInvKey) || null
    : null;

  const returnableLines = foundInvoice
    ? foundInvoice.items
        .map((line, index) => ({
          index,
          name: line.name,
          price: line.price,
          soldQty: line.qty,
          retBefore: line.ret || 0,
          left: line.qty - (line.ret || 0),
        }))
        .filter((l) => l.left > 0)
    : [];

  const chosenLine = returnableLines.find(
    (l) => String(l.index) === String(selectedIndex)
  );

  const previewMath = calcSuggestedRefund(
    foundInvoice,
    chosenLine,
    Number(qty)
  );

  function applyInvoice(match) {
    const leftLines = match.items
      .map((line, index) => ({ index, price: line.price, left: line.qty - (line.ret || 0) }))
      .filter((l) => l.left > 0);
    if (leftLines.length === 0) return false;

    const first = leftLines[0];
    const { suggested } = calcSuggestedRefund(match, first, 1);

    setBillInput(match.no);
    setFoundInvKey(`${match.branchId}::${match.no}`);
    setSelectedIndex(String(first.index));
    setQty('1');
    setRefundInput(paiseToInput(suggested));
    return true;
  }

  function openNewReturn() {
    setBillInput('');
    setFoundInvKey('');
    setSelectedIndex('');
    setQty('1');
    setRefundInput('0');
    setReason('');
    setError('');
    setModalOpen(true);
  }

  function lookupBill(rawNo) {
    const clean = (rawNo ?? billInput).trim().toLowerCase();
    setError('');
    setFoundInvKey('');
    setSelectedIndex('');
    setQty('1');
    setRefundInput('0');

    if (!clean) {
      setError('Enter a bill number (e.g. INV/2627/00004).');
      return;
    }

    const match = invoices.find((inv) => inv.no.toLowerCase() === clean);
    if (!match) {
      setError(`No bill found with number "${rawNo ?? billInput}".`);
      return;
    }
    if (match.status === 'CANCELLED') {
      setError(`Bill ${match.no} is cancelled and cannot be returned.`);
      return;
    }
    if (!applyInvoice(match)) {
      setError(`All items on bill ${match.no} have already been returned.`);
    }
  }

  function handleBillInputChange(val) {
    setBillInput(val);
    setError('');

    const clean = val.trim().toLowerCase();
    const exact = invoices.find((inv) => inv.no.toLowerCase() === clean);
    if (exact && exact.status === 'ACTIVE' && applyInvoice(exact)) {
      return;
    }

    setFoundInvKey('');
    setSelectedIndex('');
    setRefundInput('0');
  }

  function handleProductChange(idxStr) {
    setSelectedIndex(idxStr);
    setQty('1');
    setError('');
    const line = returnableLines.find((l) => String(l.index) === String(idxStr));
    const { suggested } = calcSuggestedRefund(foundInvoice, line, 1);
    setRefundInput(paiseToInput(suggested));
  }

  function handleQtyChange(nextQty) {
    setQty(nextQty);
    setError('');
    const num = Number(nextQty);
    if (chosenLine && num >= 1 && num <= chosenLine.left) {
      const { suggested } = calcSuggestedRefund(foundInvoice, chosenLine, num);
      setRefundInput(paiseToInput(suggested));
    }
  }

  function handleSave(e) {
    e.preventDefault();
    setError('');

    if (!foundInvoice) {
      lookupBill(billInput);
      return;
    }
    if (!chosenLine) {
      setError('Select a product from this bill to return.');
      return;
    }

    const qtyNum = Number(qty);
    if (!Number.isInteger(qtyNum) || qtyNum < 1 || qtyNum > chosenLine.left) {
      setError(
        `Return quantity must be 1 to ${chosenLine.left} for ${chosenLine.name}.`
      );
      return;
    }

    const refundPaise = refundInput === '' ? 0 : rupeesToPaise(refundInput);
    if (refundInput !== '' && (Number(refundInput) < 0 || Number.isNaN(Number(refundInput)))) {
      setError('Refund amount must be 0 or more.');
      return;
    }
    if (refundPaise > foundInvoice.paid) {
      setError(
        `Refund cannot be more than ${formatRupees(foundInvoice.paid)} (amount paid on this bill).`
      );
      return;
    }

    if (!reason.trim()) {
      setError('Reason is required (e.g. damaged).');
      return;
    }

    onReturnItem(
      foundInvoice.no,
      chosenLine.index,
      qtyNum,
      reason.trim(),
      refundPaise,
      foundInvoice.branchId
    );
    setModalOpen(false);
  }

  // Filter ONLY returned products.
  const filteredReturns = returns
    .filter((r) => !isMainAdmin || branchFilter === 'All' || r.branchId === branchFilter)
    .filter((r) => {
      const bName = getBranchName(r.branchId);
      return (r.no + r.product + r.date + r.reason + (r.by || '') + bName)
        .toLowerCase()
        .includes(query.toLowerCase());
    });

  const returnRows = filteredReturns.map((r, i) => ({
    key: `${r.branchId || ''}-${r.date}-${r.no}-${i}`,
    cells: [
      r.date,
      { text: getBranchName(r.branchId), bold: true },
      { text: r.no, bold: true, mono: true },
      { text: r.product, bold: true },
      String(r.qty),
      formatRupees(r.amount),
      formatRupees(r.refund),
      r.by || '-',
      r.reason,
    ],
  }));

  const scopedForKpi = isMainAdmin && branchFilter !== 'All'
    ? returns.filter((r) => r.branchId === branchFilter)
    : returns;
  const totalUnits = scopedForKpi.reduce((sum, r) => sum + r.qty, 0);
  const totalValue = scopedForKpi.reduce((sum, r) => sum + r.amount, 0);
  const totalRefunded = scopedForKpi.reduce((sum, r) => sum + r.refund, 0);

  return (
    <div className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="head">
        <div>
          <h1>Sales return</h1>
          <p className="mute small">
            {isMainAdmin
              ? `All branches (${branches.length}) · Only returned products are listed`
              : `${shop.name} · Only returned products are listed`}
          </p>
        </div>

        <button
          type="button"
          className="btn pri"
          disabled={activeInvoices.length === 0}
          onClick={openNewReturn}
        >
          + New return
        </button>
      </div>

      <div className="kpis">
        <div className="card kpi">
          <span className="small mute">Returned units</span>
          <strong>{totalUnits}</strong>
          <span className="small mute">{scopedForKpi.length} return record(s)</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Total return value</span>
          <strong>{formatRupees(totalValue)}</strong>
          <span className="small mute">Stock restored</span>
        </div>

        <div className="card kpi">
          <span className="small mute">Total refunded</span>
          <strong style={{ color: totalRefunded > 0 ? 'var(--warn)' : 'var(--ink)' }}>
            {formatRupees(totalRefunded)}
          </strong>
          <span className="small mute">Paid back to customers</span>
        </div>
      </div>

      <div className="filter-row">
        <input
          className="search-input"
          aria-label="Search returned products"
          placeholder="Search bill, branch, product, staff, reason..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {isMainAdmin && branches.length > 0 && (
        <div className="filter-row chips-only">
          <button
            type="button"
            className={branchFilter === 'All' ? 'chip on' : 'chip'}
            onClick={() => setBranchFilter('All')}
          >
            All branches
          </button>
          {branches.map((b) => (
            <button
              key={b.id}
              type="button"
              className={branchFilter === b.id ? 'chip on' : 'chip'}
              onClick={() => setBranchFilter(b.id)}
            >
              {b.name}
            </button>
          ))}
        </div>
      )}

      <DataTable
        title={`Returned products (${returnRows.length})`}
        headers={[
          'Date',
          'Branch',
          'Invoice',
          'Product',
          'Qty',
          'Value',
          'Refunded',
          'Taken by',
          'Reason',
        ]}
        rows={returnRows}
        emptyTitle={query ? 'No matching returns' : 'No returned products yet'}
        emptyText={
          query
            ? `Nothing matches "${query}".`
            : 'Click "+ New return", enter the bill number, and return only the item & quantity needed.'
        }
      />

      {modalOpen &&
        createPortal(
          <div className="scrim noprint" onClick={() => setModalOpen(false)}>
            <form
              className="form-modal"
              role="dialog"
              aria-label="New sales return"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSave}
            >
              <div className="form-modal-head">
                <div>
                  <h2>New sales return</h2>
                  <p className="small mute" style={{ marginTop: 2 }}>
                    Enter bill number, pick the item &amp; quantity, and enter money refunded.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn sm ghost"
                  onClick={() => setModalOpen(false)}
                >
                  Close
                </button>
              </div>

              <div className="form-modal-body">
                {/* Step 1: Enter or pick Bill Number */}
                <div className="field-label full">
                  <label htmlFor="ret-bill-no">Bill / Invoice number</label>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <input
                      id="ret-bill-no"
                      list="ret-bill-list"
                      className="mono"
                      autoComplete="off"
                      placeholder="e.g. INV/2627/00004"
                      value={billInput}
                      onChange={(e) => handleBillInputChange(e.target.value)}
                      autoFocus
                    />
                    <button
                      type="button"
                      className="btn"
                      style={{ flex: 'none' }}
                      onClick={() => lookupBill(billInput)}
                    >
                      Find bill
                    </button>
                  </div>
                  <datalist id="ret-bill-list">
                    {activeInvoices.map((inv) => (
                      <option key={`${inv.branchId}-${inv.no}`} value={inv.no}>
                        {getBranchName(inv.branchId)} — {inv.cust} ({inv.date})
                      </option>
                    ))}
                  </datalist>
                </div>

                {/* Step 2: Show only that bill's returnable items */}
                {foundInvoice && (
                  <>
                    <p
                      className="small"
                      style={{
                        gridColumn: '1 / -1',
                        background: 'var(--sunken)',
                        border: '1px solid var(--line)',
                        borderRadius: 'var(--r1)',
                        padding: '10px 14px',
                        lineHeight: 1.5,
                      }}
                    >
                      <b className="mono">{foundInvoice.no}</b> · Branch:{' '}
                      <b>{getBranchName(foundInvoice.branchId)}</b> · Customer:{' '}
                      <b>{foundInvoice.cust}</b> · Paid:{' '}
                      <b>{formatRupees(foundInvoice.paid)}</b>
                    </p>

                    <label className="field-label full">
                      <span>Product to return (from this bill only)</span>
                      <select
                        value={selectedIndex}
                        onChange={(e) => handleProductChange(e.target.value)}
                      >
                        {returnableLines.map((line) => (
                          <option key={line.index} value={String(line.index)}>
                            {line.name} (Sold: {line.soldQty}
                            {line.retBefore > 0 ? `, Returned: ${line.retBefore}` : ''}
                            , Returnable: {line.left})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="field-label">
                      <span>
                        Return quantity{' '}
                        {chosenLine ? `(max ${chosenLine.left})` : ''}
                      </span>
                      <input
                        type="number"
                        min="1"
                        max={chosenLine ? chosenLine.left : 1}
                        step="1"
                        value={qty}
                        onChange={(e) => handleQtyChange(e.target.value)}
                      />
                    </label>

                    <label className="field-label">
                      <span>Money back to customer (₹)</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0"
                        value={refundInput}
                        onChange={(e) => {
                          setRefundInput(e.target.value);
                          setError('');
                        }}
                      />
                    </label>

                    <label className="field-label full">
                      <span>Reason</span>
                      <input
                        placeholder="e.g. 1 mouse damaged"
                        value={reason}
                        onChange={(e) => {
                          setReason(e.target.value);
                          setError('');
                        }}
                      />
                    </label>

                    {chosenLine && Number(qty) >= 1 && Number(qty) <= chosenLine.left && (
                      <p
                        className="small"
                        style={{
                          gridColumn: '1 / -1',
                          background: 'var(--pri-soft)',
                          color: 'var(--ink)',
                          borderRadius: 'var(--r1)',
                          padding: '10px 14px',
                          lineHeight: 1.5,
                        }}
                      >
                        Returning <b>{Number(qty)} × {chosenLine.name}</b> from{' '}
                        <span className="mono">{foundInvoice.no}</span> (
                        <b>{chosenLine.left - Number(qty)}</b> will remain sold).
                        Value: <b>{formatRupees(previewMath.amount)}</b> · Refund given:{' '}
                        <b>{formatRupees(rupeesToPaise(refundInput || 0))}</b>.
                      </p>
                    )}
                  </>
                )}

                {error && (
                  <div className="alert field-label full" role="alert">
                    {error}
                  </div>
                )}
              </div>

              <div className="form-modal-foot">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn pri"
                  disabled={!foundInvoice}
                >
                  Save return
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}

export default ReturnsPage;
