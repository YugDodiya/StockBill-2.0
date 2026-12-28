import { formatRupees } from '../utils/money';
import { getCurrentMonthInfo } from '../utils/billing';

const DONUT_COLORS = [
  '#3B5BDB',
  '#748FFC',
  '#0D7A56',
  '#D97706',
  '#64748B',
  '#CBD5E1',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function shortRupee(paise) {
  const rs = paise / 100;
  if (rs >= 1000) {
    return '₹' + Number((rs / 1000).toFixed(1)) + 'k';
  }
  return '₹' + Math.round(rs);
}

// Plain div + CSS vertical bar chart using the real current month and date.
export function DailyBarChart({
  title,
  invoices,
  range = 'Month',
  onRangeChange,
  showToggle = false,
}) {
  const { monthPrefix, monthName, shortMonth, daysInMonth, todayDay } =
    getCurrentMonthInfo();

  const allDays = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const date = monthPrefix + String(d).padStart(2, '0');
    const bills = invoices.filter((inv) => inv.date === date);
    const total = bills.reduce((sum, inv) => sum + inv.total - (inv.returned || 0), 0);
    const week = WEEKDAYS[new Date(date + 'T00:00:00').getDay()];
    allDays.push({ d, total, count: bills.length, week });
  }

  const max = Math.max(...allDays.map((r) => r.total), 100);
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  const top = (Math.ceil((max / step) * 2) / 2) * step;

  const ranked = allDays
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);

  const weekStart = Math.max(0, todayDay - 7);
  const weekEnd = Math.min(daysInMonth, Math.max(todayDay, 7));
  const visibleDays = range === '7 days' ? allDays.slice(weekStart, weekEnd) : allDays;
  const isWeek = range === '7 days';

  return (
    <section className="card pad chart-span">
      <div className="head" style={{ marginBottom: 14 }}>
        <div>
          <h2>{title}</h2>
          <p className="small mute">
            {isWeek
              ? `Last 7 days, ${weekStart + 1} to ${weekEnd} ${monthName}`
              : `${monthName}. Darker bars are the 3 best days, dashed dates are still to come.`}
          </p>
        </div>

        {showToggle && (
          <div className="seg">
            {['7 days', 'Month'].map((opt) => (
              <button
                key={opt}
                type="button"
                className={range === opt ? 'on' : ''}
                onClick={() => onRangeChange(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="tablewrap">
        <div
          className="daily-wrap"
          role="img"
          aria-label={title}
          style={{ minWidth: isWeek ? 320 : 720 }}
        >
          <div className="daily-axis mute">
            <span>{shortRupee(top)}</span>
            <span>{shortRupee(top / 2)}</span>
            <span>₹0</span>
          </div>

          <div className="daily-bars">
            {visibleDays.map((r) => {
              const isBest = ranked.some((x) => x.d === r.d);
              const upcoming = r.d > todayDay;
              const height = upcoming
                ? '100%'
                : r.total > 0
                ? Math.max(2, (r.total / top) * 100).toFixed(1) + '%'
                : '0%';

              return (
                <div
                  key={r.d}
                  className="daily-col"
                  title={
                    upcoming
                      ? `${r.d} ${shortMonth}: upcoming date`
                      : `${r.d} ${shortMonth}: ${formatRupees(r.total)}, ${r.count} bill(s)`
                  }
                >
                  <div className="daily-val">
                    {!upcoming && isBest ? shortRupee(r.total) : ''}
                  </div>
                  <div className="daily-track">
                    <div
                      className="bar"
                      style={{
                        width: '100%',
                        height,
                        background: upcoming
                          ? 'transparent'
                          : isBest
                          ? 'var(--pri)'
                          : 'var(--line2)',
                        border: upcoming ? '1px dashed var(--line)' : 'none',
                        borderRadius: '5px 5px 0 0',
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      marginTop: 4,
                      fontWeight: !upcoming && (isBest || r.d === todayDay) ? 800 : 400,
                      color: r.d === todayDay ? 'var(--pri)' : 'var(--ink)',
                    }}
                  >
                    {r.d}
                  </div>
                  <div className="mute" style={{ fontSize: 11 }}>
                    {r.week}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {!isWeek && ranked.length > 0 && (
        <div className="daily-best">
          {ranked.map((r, i) => (
            <div key={r.d} className="small">
              <span className="mute">
                {['Best day', '2nd best', '3rd best'][i]}
              </span>
              <br />
              <b>
                {r.d} {shortMonth} ({r.week})
              </b>{' '}
              {formatRupees(r.total)}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// Plain CSS conic-gradient donut chart.
export function DonutChart({ title, note = 'Share of sales value', totals, isMoney = true }) {
  const rows = Object.entries(totals)
    .filter((entry) => entry[1] > 0)
    .sort((a, b) => b[1] - a[1]);

  const sum = rows.reduce((acc, entry) => acc + entry[1], 0);
  let start = 0;
  const stops = rows.map((entry, i) => {
    const pct = (entry[1] / sum) * 100;
    const end = start + pct;
    const stop = `${DONUT_COLORS[i % DONUT_COLORS.length]} ${start.toFixed(2)}% ${end.toFixed(2)}%`;
    start = end;
    return stop;
  });

  return (
    <section className="card pad">
      <div className="head" style={{ marginBottom: 14 }}>
        <div>
          <h2>{title}</h2>
          <p className="small mute">{note}</p>
        </div>
      </div>

      {sum > 0 ? (
        <div className="donut-wrap">
          <div
            className="donut-ring"
            role="img"
            aria-label={title}
            style={{ background: `conic-gradient(${stops.join(',')})` }}
          >
            <div className="donut-hole">
              {isMoney ? formatRupees(Math.round(sum)) : sum}
            </div>
          </div>

          <div className="donut-legend small">
            {rows.map(([label, val], i) => (
              <div key={label} className="donut-item">
                <span
                  className="donut-dot"
                  style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }}
                />
                <span style={{ flex: 1 }}>{label}</span>
                <b>{Math.round((val / sum) * 100)}%</b>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="empty">
          <b>No data in this period</b>
          <span className="small mute">Choose a longer date range.</span>
        </div>
      )}
    </section>
  );
}

// Plain div + CSS horizontal bar chart.
export function HorizontalBarChart({
  title,
  note,
  totals,
  formatValue,
  toggleOptions,
  toggleValue,
  onToggle,
}) {
  const rows = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const top = Math.max(...rows.map((r) => r[1]), 1);

  return (
    <section className="card pad">
      <div className="head" style={{ marginBottom: 14 }}>
        <div>
          <h2>{title}</h2>
          <p className="small mute">{note}</p>
        </div>

        {toggleOptions && (
          <div className="seg">
            {toggleOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                className={toggleValue === opt ? 'on' : ''}
                onClick={() => onToggle(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>

      {rows.length > 0 ? (
        <div className="hbar-list small">
          {rows.map(([label, val]) => (
            <div key={label}>
              <div className="hbar-row">
                <span>{label}</span>
                <b>{formatValue(val)}</b>
              </div>
              <div className="hbar-track">
                <div
                  className="hbar-fill"
                  style={{
                    width: `${Math.round((val / top) * 100)}%`,
                    background: 'var(--pri)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">
          <b>No sales in this period</b>
          <span className="small mute">Choose a longer date range.</span>
        </div>
      )}
    </section>
  );
}
