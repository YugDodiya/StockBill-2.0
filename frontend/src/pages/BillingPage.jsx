import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORY_ICONS } from '../data/navItems';
import { formatRupees, rupeesToPaise } from '../utils/money';
import { calcInvoice, getBarcode, getDigits } from '../utils/billing';

// Point-of-sale billing screen with barcode scan, product tiles, cart, GST breakdown, and IMEI capture.
function BillingPage({
  products,
  cats,
  invoices,
  customers,
  shop,
  user,
  onSaveBill,
  onLoadStarterProducts,
}) {
  const navigate = useNavigate();

  const [scan, setScan] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [cart, setCart] = useState([]);
  const [cust, setCust] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [disc, setDisc] = useState('0');
  const [paid, setPaid] = useState('');
  const [method, setMethod] = useState('Cash');
  const [billError, setBillError] = useState('');
  const [saving, setSaving] = useState(false);

  const activeProducts = products.filter((p) => p.active);
  const scanClean = scan.trim().toLowerCase();
  const queryClean = query.trim().toLowerCase();

  // Matches partial barcode, SKU, or name (e.g. typing "MOB" shows all MOB-* items).
  const matchesTerm = (p, term) =>
    !term ||
    p.sku.toLowerCase().includes(term) ||
    p.name.toLowerCase().includes(term) ||
    getBarcode(p.id).includes(term);

  const scanMatches = scanClean
    ? activeProducts.filter((p) => matchesTerm(p, scanClean))
    : [];

  const tiles = activeProducts.filter(
    (p) =>
      (filter === 'All' || p.cat === filter) &&
      matchesTerm(p, queryClean) &&
      matchesTerm(p, scanClean)
  );

  const cartLines = cart.map((line) => ({
    ...products.find((p) => p.id === line.id),
    qty: line.qty,
    imei: line.imei || '',
  }));

  const discValue = Math.min(100, Math.max(0, Number(disc) || 0));
  const summary = calcInvoice(cartLines, discValue);

  const lastNumber = Math.max(
    0,
    ...invoices.map((inv) => Number(inv.no.slice(-5)) || 0)
  );
  const nextNo = shop.prefix + String(lastNumber + 1).padStart(5, '0');

  function findByName(val) {
    const clean = String(val || '').trim().toLowerCase();
    return clean
      ? customers.find((c) => c.name.toLowerCase() === clean)
      : undefined;
  }

  function findByPhone(val) {
    const digits = getDigits(val);
    return digits.length === 10
      ? customers.find((c) => getDigits(c.phone) === digits)
      : undefined;
  }

  const matchedByPhone = findByPhone(custPhone);
  const custNote = matchedByPhone
    ? 'Saved customer'
    : cust.trim()
    ? 'New customer. Saved to Customers with this bill.'
    : '';

  function changeQty(product, delta) {
    const existing = cart.find((l) => l.id === product.id);
    const nextQty = (existing ? existing.qty : 0) + delta;

    if (nextQty > product.stock) {
      setBillError(`Only ${product.stock} of ${product.name} in stock.`);
      return;
    }

    if (nextQty < 1) {
      setCart(cart.filter((l) => l.id !== product.id));
    } else if (existing) {
      setCart(
        cart.map((l) => (l.id === product.id ? { ...l, qty: nextQty } : l))
      );
    } else {
      setCart([...cart, { id: product.id, qty: nextQty, imei: '' }]);
    }

    setBillError('');
    setPaid('');
  }

  function scanAdd(code) {
    const clean = code.trim().toLowerCase();
    if (!clean) return;

    const exact = activeProducts.find(
      (p) => getBarcode(p.id) === clean || p.sku.toLowerCase() === clean
    );
    if (exact) {
      setScan('');
      changeQty(exact, 1);
      return;
    }

    const partial = activeProducts.filter((p) => matchesTerm(p, clean));
    if (partial.length === 1) {
      setScan('');
      changeQty(partial[0], 1);
      return;
    }
    if (partial.length > 1) {
      // Multiple matches (e.g. "MOB") — they are shown right below to pick from.
      setBillError('');
      return;
    }

    setBillError('No product for this barcode or SKU.');
  }

  function handleCustNameChange(e) {
    const val = e.target.value;
    const found = findByName(val);
    setCust(val);
    if (found) {
      setCustPhone(getDigits(found.phone));
    } else if (findByName(cust)) {
      setCustPhone('');
    }
    setBillError('');
  }

  function handleCustPhoneChange(e) {
    const val = e.target.value;
    const found = findByPhone(val);
    setCustPhone(val);
    if (found) {
      setCust(found.name);
    }
    setBillError('');
  }

  function fillDemoImei(line) {
    const imeis = Array.from({ length: line.qty }, (_, k) =>
      '36' + String(Date.now() + k).padStart(13, '0').slice(-13)
    ).join(', ');
    setCart(
      cart.map((x) => (x.id === line.id ? { ...x, imei: imeis } : x))
    );
    setBillError('');
  }

  function submitBill() {
    if (saving) return;

    const discNum = Number(disc);
    if (cart.length === 0) {
      return setBillError('Add at least one product.');
    }
    if (!(discNum >= 0 && discNum <= 100)) {
      return setBillError('Discount must be 0 to 100.');
    }

    for (const line of cartLines) {
      if (line.qty > line.stock) {
        return setBillError('Not enough stock.');
      }
    }

    // Collect IMEIs already sold on active (non-returned) handsets.
    const usedImeis = [];
    invoices
      .filter((inv) => inv.status === 'ACTIVE')
      .forEach((inv) =>
        inv.items.forEach((item) =>
          (item.imei || []).forEach((num, idx) => {
            if (idx >= (item.ret || 0)) usedImeis.push(num);
          })
        )
      );

    const imeiMap = {};
    for (const line of cartLines) {
      if (line.cat === 'Mobiles') {
        const list = (line.imei || '').split(/[ ,]+/).filter(Boolean);
        if (list.length !== line.qty || !list.every((n) => /^\d{15}$/.test(n))) {
          return setBillError(
            `Enter ${line.qty} IMEI number(s) of 15 digits for ${line.name}.`
          );
        }
        for (const num of list) {
          if (usedImeis.includes(num)) {
            return setBillError(`IMEI ${num} is already sold.`);
          }
          usedImeis.push(num);
        }
        imeiMap[line.id] = list;
      }
    }

    const total = summary.total;
    const paidPaise = paid === '' ? total : rupeesToPaise(paid);
    if (!(paidPaise >= 0 && paidPaise <= total)) {
      return setBillError('Amount paid must be 0 to the grand total.');
    }

    const typedName = cust.trim().replace(/\s+/g, ' ');
    const phoneDigits = getDigits(custPhone);
    const isWalkIn =
      !phoneDigits && (!typedName || typedName.toLowerCase() === 'walk-in');

    let finalCust = 'Walk-in';
    let newCustomer = null;

    if (!isWalkIn) {
      if (!typedName || typedName.toLowerCase() === 'walk-in') {
        return setBillError('Enter the customer name.');
      }
      if (phoneDigits.length !== 10) {
        return setBillError('Enter a 10 digit mobile number for this customer.');
      }
      const known = findByPhone(phoneDigits);
      const sameName = findByName(typedName);
      if (known) {
        finalCust = known.name;
      } else if (sameName) {
        return setBillError(
          `${sameName.name} is already saved with another number. Add a surname or area to the name.`
        );
      } else {
        finalCust = typedName;
        newCustomer = {
          name: typedName,
          phone: `${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}`,
          city: '',
        };
      }
    }

    if (paidPaise < total && finalCust === 'Walk-in') {
      return setBillError(
        'Enter customer name and mobile for a bill with balance due.'
      );
    }

    setSaving(true);
    setBillError('');

    const items = cartLines.map((line) => ({
      id: line.id,
      name: line.name,
      sku: line.sku,
      qty: line.qty,
      price: line.price,
      cost: line.cost,
      rate: line.rate,
      ...(imeiMap[line.id] ? { imei: imeiMap[line.id] } : {}),
    }));

    const billedBy = user.role === 'Staff' ? `${user.name} (Staff)` : user.name;

    setTimeout(() => {
      onSaveBill({
        no: nextNo,
        cust: finalCust,
        newCustomer,
        items,
        disc: discNum,
        total,
        paid: paidPaise,
        method,
        by: billedBy,
      });
      setSaving(false);
      navigate(`/invoices/${nextNo}`);
    }, 350);
  }

  return (
    <div className="fade billing-grid">
      <div className="billing-left">
        <h1>New bill</h1>

        <div className="card scan-bar">
          <input
            aria-label="Scan barcode"
            placeholder="Scan barcode or type SKU, then press Enter"
            value={scan}
            onChange={(e) => setScan(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') scanAdd(scan);
            }}
          />
          <button type="button" className="btn" onClick={() => scanAdd(scan)}>
            Add item
          </button>
          {activeProducts.length > 0 && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => scanAdd(getBarcode(activeProducts[0].id))}
            >
              Demo scan
            </button>
          )}
        </div>

        {scanClean && (
          <div className="card pad" style={{ padding: '12px 16px' }}>
            <div className="head" style={{ marginBottom: scanMatches.length > 0 ? 10 : 0 }}>
              <span className="small mute">
                {scanMatches.length > 0
                  ? `${scanMatches.length} matching item${scanMatches.length === 1 ? '' : 's'} for "${scan.trim()}" — tap to add`
                  : `No items match "${scan.trim()}"`}
              </span>
              <button
                type="button"
                className="btn sm ghost"
                onClick={() => setScan('')}
              >
                Clear
              </button>
            </div>

            {scanMatches.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {scanMatches.slice(0, 8).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="btn"
                    style={{ justifyContent: 'space-between', width: '100%' }}
                    onClick={() => {
                      setScan('');
                      changeQty(p, 1);
                    }}
                  >
                    <span style={{ textAlign: 'left' }}>
                      <b>{p.name}</b>{' '}
                      <span className="mono small mute">({p.sku})</span>
                    </span>
                    <span className="small" style={{ whiteSpace: 'nowrap' }}>
                      <b>{formatRupees(p.price)}</b> ·{' '}
                      <span style={{ color: p.stock <= p.min ? 'var(--bad)' : 'var(--good)' }}>
                        {p.stock} left
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <input
          aria-label="Search product by name or SKU"
          placeholder="Search product by name or SKU"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="filter-row chips-only">
          {['All', ...cats].map((cat) => (
            <button
              key={cat}
              type="button"
              className={filter === cat ? 'chip on' : 'chip'}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {tiles.length > 0 ? (
          <div className="tile-grid">
            {tiles.map((p) => {
              const iconIndex = Math.max(0, cats.indexOf(p.cat)) % CATEGORY_ICONS.length;
              const stockText =
                p.stock === 0
                  ? 'Out of stock'
                  : p.stock <= p.min
                  ? `${p.stock} left`
                  : `${p.stock} in stock`;

              return (
                <button
                  key={p.id}
                  type="button"
                  className="tile"
                  onClick={() => changeQty(p, 1)}
                >
                  <span className="tile-ico">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      aria-hidden="true"
                    >
                      <path d={CATEGORY_ICONS[iconIndex]} />
                    </svg>
                  </span>
                  <b style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.35 }}>
                    {p.name}
                  </b>
                  <small className="mono mute" style={{ fontSize: 13 }}>
                    {p.sku}
                  </small>
                  <b style={{ fontSize: 20 }}>{formatRupees(p.price)}</b>
                  <small
                    style={{
                      color: p.stock <= p.min ? 'var(--bad)' : 'var(--good)',
                    }}
                  >
                    {stockText}
                  </small>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="card empty">
            <b>No product found</b>
            <div className="small mute">
              {activeProducts.length === 0
                ? 'This branch has no products yet. Add products or load the 24 starter items.'
                : 'Check the spelling or pick another category.'}
            </div>
            {activeProducts.length === 0 &&
              user.role !== 'Staff' &&
              onLoadStarterProducts && (
                <button
                  type="button"
                  className="btn pri"
                  style={{ marginTop: 8 }}
                  onClick={onLoadStarterProducts}
                >
                  Load starter products (24)
                </button>
              )}
          </div>
        )}
      </div>

      <aside className="card receipt pad">
        <div className="head">
          <h2>Bill</h2>
          <span className="mono small mute">{nextNo}</span>
        </div>

        <label htmlFor="cu" className="small">
          Customer name (empty for walk-in)
        </label>
        <input
          id="cu"
          list="cu-list"
          autoComplete="off"
          placeholder="Walk-in"
          value={cust}
          onChange={handleCustNameChange}
        />
        <datalist id="cu-list">
          {customers.map((c) => (
            <option key={c.name} value={c.name}>
              {c.phone}
            </option>
          ))}
        </datalist>

        <label htmlFor="cm" className="small">
          Mobile number
        </label>
        <input
          id="cm"
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          placeholder="10 digit number"
          value={custPhone}
          onChange={handleCustPhoneChange}
        />

        {custNote && (
          <div className="small mute" role="status">
            {custNote}
          </div>
        )}

        <div className="cart-list">
          {cartLines.length > 0 ? (
            cartLines.map((line) => (
              <div
                key={line.id}
                style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
              >
                <div className="cart-line">
                  <span style={{ flex: 1 }}>
                    <b style={{ fontWeight: 600 }}>{line.name}</b>
                    <br />
                    <span className="small mute">
                      {formatRupees(line.price)} each
                    </span>
                  </span>

                  <button
                    type="button"
                    className="btn sm"
                    aria-label="Decrease"
                    onClick={() => changeQty(line, -1)}
                  >
                    −
                  </button>
                  <b style={{ minWidth: 18, textAlign: 'center' }}>
                    {line.qty}
                  </b>
                  <button
                    type="button"
                    className="btn sm"
                    aria-label="Increase"
                    onClick={() => changeQty(line, 1)}
                  >
                    +
                  </button>
                  <b style={{ minWidth: 70, textAlign: 'right' }}>
                    {formatRupees(line.price * line.qty)}
                  </b>
                </div>

                {line.cat === 'Mobiles' && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      aria-label="IMEI numbers"
                      placeholder={`${line.qty} IMEI, 15 digits, comma separated`}
                      value={line.imei}
                      onChange={(e) => {
                        setCart(
                          cart.map((x) =>
                            x.id === line.id ? { ...x, imei: e.target.value } : x
                          )
                        );
                        setBillError('');
                      }}
                      style={{ fontSize: 16 }}
                    />
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => fillDemoImei(line)}
                    >
                      Demo IMEI
                    </button>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="empty" style={{ padding: '18px 0' }}>
              <b>No items yet</b>
              <div className="small mute">Scan a barcode or tap a product.</div>
            </div>
          )}
        </div>

        <label htmlFor="di" className="small">
          Discount %
        </label>
        <input
          id="di"
          value={disc}
          onChange={(e) => {
            setDisc(e.target.value);
            setPaid('');
          }}
        />

        <div className="cart-sum small">
          <div>
            <span>Subtotal</span>
            <span>{formatRupees(summary.sub, true)}</span>
          </div>
          <div style={{ color: 'var(--good)' }}>
            <span>Discount</span>
            <span>−{formatRupees(summary.discount, true)}</span>
          </div>
          <div className="mute">
            <span>Taxable value (included)</span>
            <span>{formatRupees(summary.taxable, true)}</span>
          </div>
          <div className="mute">
            <span>CGST</span>
            <span>{formatRupees(summary.cgst, true)}</span>
          </div>
          <div className="mute">
            <span>SGST</span>
            <span>{formatRupees(summary.sgst, true)}</span>
          </div>
        </div>

        <div className="cart-total">
          <b>Grand total</b>
          <span>{formatRupees(summary.total)}</span>
        </div>

        <div className="seg three">
          {['Cash', 'UPI', 'Card'].map((m) => (
            <button
              key={m}
              type="button"
              className={method === m ? 'on' : ''}
              onClick={() => setMethod(m)}
            >
              {m}
            </button>
          ))}
        </div>

        <label htmlFor="pd" className="small">
          Amount paid (empty means full)
        </label>
        <input
          id="pd"
          placeholder="Full amount"
          value={paid}
          onChange={(e) => setPaid(e.target.value)}
        />

        {billError && (
          <div className="alert" role="alert">
            {billError}
          </div>
        )}

        <button
          type="button"
          className="btn pri"
          disabled={saving}
          onClick={submitBill}
          style={{ minHeight: 52, fontSize: 18 }}
        >
          {saving && <span className="spin" aria-hidden="true" />}
          {saving ? 'Saving bill' : 'Save invoice'}
        </button>
      </aside>
    </div>
  );
}

export default BillingPage;
