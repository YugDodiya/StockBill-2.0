import { useState } from 'react';
import { DEMO_CSV_TEXT, SAMPLE_CSV_TEXT, validateCsv } from '../utils/csv';

// CSV import card shown inside Products page for Admin users.
// Uses FileReader to read a selected .csv file in the browser.
function CsvImportPanel({ products, cats, defaultTax, onImport, onClose }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  const sampleHref =
    'data:text/csv;charset=utf-8,' + encodeURIComponent(SAMPLE_CSV_TEXT);

  const goodRows = rows.filter((r) => !r.error);
  const badCount = rows.length - goodRows.length;

  function handleFileChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 1000000) {
      setRows([]);
      setError('Choose a file smaller than 1 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = validateCsv(String(reader.result), products, defaultTax);
      setRows(result.rows);
      setError(result.error);
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function loadDemoFile() {
    const result = validateCsv(DEMO_CSV_TEXT, products, defaultTax);
    setRows(result.rows);
    setError(result.error);
  }

  return (
    <section className="card imp" aria-label="Import products">
      <div>
        <h2>Import products</h2>
        <p className="mute small" style={{ marginTop: 4 }}>
          Fill the sample file in Excel, save it as CSV, then choose it here.
          Nothing is saved until you press Import.
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <a
          className="btn sm"
          download="stockbill-sample.csv"
          href={sampleHref}
        >
          1. Download sample
        </a>

        <label htmlFor="csv-upload" className="small">
          2. Choose CSV file
        </label>
        <input
          id="csv-upload"
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          style={{ maxWidth: 280 }}
        />

        <button type="button" className="btn sm" onClick={loadDemoFile}>
          Try with demo file
        </button>
        <button type="button" className="btn sm" onClick={onClose}>
          Close
        </button>
      </div>

      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}

      {rows.length > 0 && (
        <>
          <p role="status" style={{ fontWeight: 700 }}>
            {goodRows.length} ready to import, {badCount}{' '}
            {badCount === 1
              ? 'row has a mistake and will be skipped.'
              : 'rows have mistakes and will be skipped.'}
          </p>

          <div style={{ overflow: 'auto', maxHeight: 380 }}>
            <table>
              <thead>
                <tr>
                  <th>Row</th>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Purchase</th>
                  <th>Selling</th>
                  <th>Stock</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const catExists = cats.some(
                    (c) => c.toLowerCase() === r.cat.toLowerCase()
                  );
                  return (
                    <tr key={r.line} className={r.error ? 'bad' : ''}>
                      <td>{r.line}</td>
                      <td>{r.name}</td>
                      <td className="mono">{r.sku}</td>
                      <td>{r.cat}</td>
                      <td>{r.cost}</td>
                      <td>{r.price}</td>
                      <td>{r.stock}</td>
                      <td>
                        {r.error || (catExists ? 'Ready' : 'Ready, new category')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div>
            <button
              type="button"
              className="btn pri"
              disabled={goodRows.length === 0}
              onClick={() => onImport(goodRows)}
            >
              {goodRows.length
                ? `Import ${goodRows.length} ${
                    goodRows.length === 1 ? 'product' : 'products'
                  }`
                : 'Nothing to import'}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default CsvImportPanel;
