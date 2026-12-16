export function DataTable({ columns, rows, emptyText = 'No records found.' }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-paper-border bg-surface">
      <table className="min-w-full divide-y divide-paper-border text-left text-sm">
        <thead className="bg-paper-subtle/70 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 whitespace-nowrap">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-paper-border/70">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-ink-muted">
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr key={row.id || idx} className="transition hover:bg-paper/60">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-ink">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
