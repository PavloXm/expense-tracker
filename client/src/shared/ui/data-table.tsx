interface Props {
  columns: string[];
  rows: { label: string; values: string[] }[];
}

/** Перша колонка містить назви рядків, решта містить числа. */
export function DataTable({ columns, rows }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm tabular-nums">
        <thead>
          <tr className="border-b border-slate-200 text-slate-600">
            {columns.map((column, index) => (
              <th
                key={column}
                scope="col"
                className={`py-2 font-medium ${index === 0 ? 'text-left' : 'pl-4 text-right'}`}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-slate-100 last:border-0">
              <th scope="row" className="py-2 text-left font-normal">
                {row.label}
              </th>
              {row.values.map((value, index) => (
                <td key={columns[index + 1]} className="py-2 pl-4 text-right whitespace-nowrap">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
