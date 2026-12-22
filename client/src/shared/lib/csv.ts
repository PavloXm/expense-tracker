type Cell = string | number;

function toCell(value: Cell) {
  if (typeof value === 'number') return String(value);
  // Апостроф не дає табличному редактору виконати нотатку як формулу.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function downloadCsv(fileName: string, rows: Cell[][]) {
  // BOM потрібен, щоб Excel правильно прочитав кирилицю.
  const text = `\uFEFF${rows.map((row) => row.map(toCell).join(',')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
