import { useState } from 'react';
import Icon from './Icon';

const PAGE_SIZE = 10;

// Reusable card table with mobile stacked rows, empty state, and 10-row pagination.
function DataTable({
  title,
  headers,
  rows,
  emptyTitle = 'Nothing here yet',
  emptyText = 'Use the button above to add the first one.',
}) {
  const [page, setPage] = useState(0);

  const hasActions = rows.some((r) => r.actions && r.actions.length > 0);
  const allHeaders = hasActions ? [...headers, 'Actions'] : headers;
  const total = rows.length;
  const lastPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);
  const currentPage = Math.min(page, lastPage);
  const visibleRows = rows.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE
  );

  return (
    <section className="card" style={{ overflow: 'hidden' }}>
      <h2 style={{ padding: '14px 20px' }}>{title}</h2>

      {total > 0 ? (
        <div className="tablewrap">
          <table className="stack">
            <thead>
              <tr>
                {allHeaders.map((head) => (
                  <th key={head} scope="col">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row, rowIndex) => (
                <tr key={row.key || rowIndex}>
                  {row.cells.map((cell, cellIndex) => {
                    const isObj = cell !== null && typeof cell === 'object';
                    const text = isObj ? cell.text : cell;
                    const color = isObj && cell.color ? cell.color : 'var(--ink)';
                    const fontWeight = isObj && cell.bold ? 700 : 400;
                    const className = isObj && cell.mono ? 'mono' : '';

                    return (
                      <td key={cellIndex} data-label={headers[cellIndex]}>
                        <span className={className} style={{ color, fontWeight }}>
                          {text}
                        </span>
                      </td>
                    );
                  })}

                  {hasActions && (
                    <td data-label="">
                      <div className="td-actions">
                        {(row.actions || []).map((action) => (
                          <button
                            key={action.label}
                            type="button"
                            className={action.danger ? 'btn sm danger' : 'btn sm'}
                            onClick={action.onClick}
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty" style={{ borderTop: '1px solid var(--line)' }}>
          <span className="ico">
            <Icon name="empty" size={20} />
          </span>
          <b>{emptyTitle}</b>
          <div className="small mute">{emptyText}</div>
        </div>
      )}

      {total > PAGE_SIZE && (
        <div className="foot">
          <span className="small mute">
            {currentPage * PAGE_SIZE + 1} to{' '}
            {Math.min(total, currentPage * PAGE_SIZE + PAGE_SIZE)} of {total}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn sm"
              disabled={currentPage === 0}
              onClick={() => setPage(Math.max(0, currentPage - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn sm"
              disabled={currentPage === lastPage}
              onClick={() => setPage(Math.min(lastPage, currentPage + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default DataTable;
