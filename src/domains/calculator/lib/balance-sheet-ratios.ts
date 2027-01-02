export function sumBalances(amounts: readonly number[]) {
  return amounts.every(value => Number.isFinite(value) && value >= 0 && value <= 1e12)
    ? amounts.reduce((sum, value) => sum + value, 0) : null;
}

export function debtToAssets(debts: readonly number[], assets: readonly number[]) {
  const totalDebt = sumBalances(debts);
  const totalAssets = sumBalances(assets);
  if (totalDebt === null || totalAssets === null || totalAssets < 0.01) return null;
  return { totalDebt, totalAssets, equity: totalAssets - totalDebt, ratio: totalDebt / totalAssets * 100 };
}
