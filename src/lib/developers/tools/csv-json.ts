import Papa from "papaparse";

export function csvToJsonExact(input: string): { output: string; info: string } {
  if (!input.length) throw new Error("CSV needs a nonempty header row");
  const parsed = Papa.parse<string[]>(input, {
    header: false, dynamicTyping: false, skipEmptyLines: false,
    delimitersToGuess: [",", "\t", ";", "|"],
  });
  const error = parsed.errors.find(e => e.code !== "UndetectableDelimiter");
  if (error) throw new Error(`Invalid CSV: ${error.message}${error.row === undefined ? "" : ` (record ${error.row + 1})`}`);
  const records = parsed.data;
  // Papa includes a synthetic empty record after a final record separator.
  if (/[\r\n]$/.test(input) && records.at(-1)?.length === 1 && records.at(-1)![0] === "") records.pop();
  const headers = records.shift();
  if (!headers?.length || headers.some(h => !h.trim())) throw new Error("CSV headers must not be blank");
  if (new Set(headers).size !== headers.length) throw new Error("Duplicate CSV headers are not supported; give every column a unique name");
  const rows = records.map((cells, index) => {
    if (cells.length !== headers.length) throw new Error(`CSV record ${index + 2} has ${cells.length} fields; expected ${headers.length}. No data was converted.`);
    const row: Record<string, string> = Object.create(null);
    headers.forEach((h, i) => { row[h] = cells[i]; });
    return row;
  });
  return { output: JSON.stringify(rows, null, 2), info: `${rows.length} rows · ${headers.length} columns · delimiter ${JSON.stringify(parsed.meta.delimiter)} · all cells retained as strings` };
}
