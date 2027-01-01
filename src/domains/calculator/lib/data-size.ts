export const DATA_SIZE_UNITS = {
  B: 1,
  kB: 1000,
  MB: 1000 ** 2,
  GB: 1000 ** 3,
  TB: 1000 ** 4,
  PB: 1000 ** 5,
  KiB: 1024,
  MiB: 1024 ** 2,
  GiB: 1024 ** 3,
  TiB: 1024 ** 4,
  PiB: 1024 ** 5,
} as const;

export type DataSizeUnit = keyof typeof DATA_SIZE_UNITS;

export function convertDataSize(value: number, from: DataSizeUnit, to: DataSizeUnit) {
  const bytes = value * DATA_SIZE_UNITS[from];
  const converted = bytes / DATA_SIZE_UNITS[to];
  const bits = bytes * 8;
  if (value < 0 || !Number.isFinite(bits) || !Number.isFinite(converted) ||
      (value > 0 && (bytes < 1e-100 || converted === 0))) return null;
  return { bytes, converted, bits };
}
