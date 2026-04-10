const escapeCell = (value) => {
  if (value === null || value === undefined) return '';
  const text = String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
};

export const toCsv = (rows, columns) => {
  const header = columns.map((column) => escapeCell(column.label)).join(',');
  const lines = rows.map((row) =>
    columns.map((column) => escapeCell(column.get ? column.get(row) : row[column.key])).join(',')
  );

  return [header, ...lines].join('\n');
};

