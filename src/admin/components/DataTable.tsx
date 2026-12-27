export interface TableColumn {
  key: string;
  label: string;
}

export function Table({ columns, data }: { columns: TableColumn[]; data: any[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm border-collapse">
        <thead>
          <tr className="border-b border-border-subtle bg-surface">
            {columns.map((c) => (
              <th key={c.key} className="p-3 text-text-muted font-medium">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id} className="border-b border-border-subtle hover:bg-surface/50 transition">
              {columns.map((c) => (
                <td key={c.key} className="p-3 text-ink">
                  {row[c.key]}
                </td>
              ))}
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="p-4 text-center text-text-muted">
                No records.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
