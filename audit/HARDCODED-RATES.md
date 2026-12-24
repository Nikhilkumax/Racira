# Hardcoded PMI/FHA/USDA/VA Rates — Source Audit

## 1. Conventional PMI Rate Matrix (pmiRates.ts:21-26)

**File:** `src/domains/calculator/components/pmiRates.ts`
**Lines:** 21-26
**Data Structure:** `CONV_PMI_MATRIX: number[][]`

| LTV Band \ Credit Tier | 620-639 (idx 0) | 640-679 (idx 1) | 680-719 (idx 2) | 720-759 (idx 3) | 760+ (idx 4) |
|------------------------|-----------------|-----------------|-----------------|-----------------|--------------|
| 80–85% (row 0) | 0.32% | 0.28% | 0.23% | 0.20% | 0.19% |
| 85–90% (row 1) | 0.49% | 0.40% | 0.33% | 0.28% | 0.26% |
| 90–95% (row 2) | 0.80% | 0.65% | 0.55% | 0.48% | 0.41% |
| 95–97% (row 3) | 1.15% | 0.95% | 0.80% | 0.70% | 0.60% |

**Adjustments (pmiRates.ts:48-49):**
- Investment property: +0.40%
- Second home: +0.15%

**15-Year Factor (pmiRates.ts:28):** `FIFTEEN_YR_FACTOR = 0.65` (applied to 15-year loans)

**Source Status:** **UNSOURCED** — No citation, no regulatory reference, no date. Appears to be a synthetic/internal rate card. MGIC, Radian, Essent, National MI, and Genworth publish rate cards but these exact values don't match any single public source.

---

## 2. FHA MIP Rates (pmiRates.ts:55-59)

**File:** `src/domains/calculator/components/pmiRates.ts`
**Lines:** 55-59
**Function:** `getFhaAnnualMipRate(ltv: number): number`

```typescript
export function getFhaAnnualMipRate(ltv: number): number {
  if (ltv <= 90) return 0.50;
  if (ltv <= 95) return 0.50;
  return 0.55;
}
```

**Rate Table:**
| LTV | Annual MIP Rate |
|-----|-----------------|
| ≤ 90% | 0.50% |
| ≤ 95% | 0.50% |
| > 95% | 0.55% |

**Source Status:** **PARTIALLY SOURCED** — FHA MIP rates are set by HUD and published in Mortgagee Letters. Current rates (as of 2024) for loans >15 years:
- LTV ≤ 90%: 0.50% (matches)
- LTV > 90% to ≤ 95%: 0.50% (matches)
- LTV > 95%: 0.55% (matches)

**Missing:** 15-year loan rates (different schedule), loan amounts > $726,200 (high-cost areas), and the distinction between ≤15yr and >15yr terms.

---

## 3. FHA Upfront MIP (pmiRates.ts:62)

**File:** `src/domains/calculator/components/pmiRates.ts`
**Line:** 62
**Constant:** `FHA_UPFRONT_MIP_RATE = 0.0175` (1.75%)

**Source Status:** **SOURCED** — Standard FHA upfront MIP rate per HUD regulations, consistent across all LTVs and loan terms.

---

## 4. USDA Annual Guarantee Fee (pmiLogic.ts:355)

**File:** `src/domains/calculator/components/pmiLogic.ts`
**Line:** 355
**Hardcoded Value:** `0.35` (0.35%)

```typescript
} else if (isUsda) {
  annualMipRate = 0.35;
  monthlyMip = (baseLa * 0.35 / 100) / 12;
}
```

**Source Status:** **SOURCED** — USDA guaranteed loan annual fee is 0.35% per USDA regulations (7 CFR 3555). This is the current standard rate.

---

## 5. VA Funding Fee (PmiCalculator.tsx:100, pmiLogic.ts:308)

**Files:** 
- `src/domains/calculator/components/PmiCalculator.tsx` line 100 (default state)
- `src/domains/calculator/components/pmiLogic.ts` line 308 (calculation)

**Default Value:** `2.15` (2.15%)

```typescript
// PmiCalculator.tsx:100
const [vaFundingFeeRate, setVaFundingFeeRate] = useState("2.15");

// pmiLogic.ts:308
vaFundingFee = baseLa * (inp.vaFundingFeeRate / 100);
```

**Source Status:** **PARTIALLY SOURCED** — VA funding fee varies by:
- First use vs. subsequent use
- Down payment percentage
- Service type (regular military, reserves, National Guard)
- Disability status (exempt if service-connected disability ≥10%)

The 2.15% default matches the **first-use, no down payment, regular military** rate. Other common rates:
- First use, 5% down: 1.50%
- First use, 10% down: 1.25%
- Subsequent use, no down: 3.30%

The calculator allows manual override but doesn't guide users to the correct tier.

---

## 6. Credit Score Tier Boundaries (pmiRates.ts:10-16)

**File:** `src/domains/calculator/components/pmiRates.ts`
**Lines:** 10-16
**Function:** `getCreditTierInfo(score: number)`

| Score Range | Tier Label | Tier Index |
|-------------|------------|------------|
| ≥ 760 | "Excellent: 760+" | 4 |
| 720–759 | "Good: 720–759" | 3 |
| 680–719 | "Fair-Good: 680–719" | 2 |
| 640–679 | "Fair: 640–679" | 1 |
| 620–639 | "Poor: 620–639" | 0 |
| < 620 | "Unavailable: <620" | -1 (rate = 0) |

**Source Status:** **UNSOURCED** — These tiers loosely follow GSE (Fannie/Freddie) pricing bands but don't match exactly. The <620 returning 0% PMI is misleading (should indicate "PMI unavailable" not "0% rate").

---

## 7. LTV Band Boundaries (pmiRates.ts:30-35)

**File:** `src/domains/calculator/components/pmiRates.ts`
**Lines:** 30-35
**Function:** `getLtvBandIndex(ltv: number)`

| LTV Range | Band Index |
|-----------|------------|
| ≤ 85% | 0 |
| ≤ 90% | 1 |
| ≤ 95% | 2 |
| > 95% | 3 |

**Source Status:** **UNSOURCED** — Standard industry bands but exact breakpoints vary by MI company.

---

## Summary Table

| Rate Type | File | Line(s) | Value(s) | Source Status |
|-----------|------|---------|----------|---------------|
| Conventional PMI Matrix | pmiRates.ts | 21-26 | 20 rates (4 LTV × 5 credit tiers) | **UNSOURCED** |
| 15-yr PMI Factor | pmiRates.ts | 28 | 0.65 | **UNSOURCED** |
| Investment Property Adj. | pmiRates.ts | 48 | +0.40% | **UNSOURCED** |
| Second Home Adj. | pmiRates.ts | 49 | +0.15% | **UNSOURCED** |
| FHA Annual MIP (≤90%) | pmiRates.ts | 56 | 0.50% | **SOURCED** (HUD) |
| FHA Annual MIP (≤95%) | pmiRates.ts | 57 | 0.50% | **SOURCED** (HUD) |
| FHA Annual MIP (>95%) | pmiRates.ts | 58 | 0.55% | **SOURCED** (HUD) |
| FHA Upfront MIP | pmiRates.ts | 62 | 1.75% | **SOURCED** (HUD) |
| USDA Annual Fee | pmiLogic.ts | 355 | 0.35% | **SOURCED** (USDA) |
| VA Funding Fee (default) | PmiCalculator.tsx | 100 | 2.15% | **PARTIAL** (VA tiered) |
| Credit Score Tiers | pmiRates.ts | 10-16 | 6 tiers | **UNSOURCED** |
| LTV Bands | pmiRates.ts | 30-35 | 4 bands | **UNSOURCED** |

**Total Hardcoded Rate Values:** 33 distinct numeric constants
- **Sourced:** 5 (FHA MIP rates, FHA Upfront, USDA, VA default tier)
- **Partially Sourced:** 2 (FHA annual - missing 15yr; VA - missing tier guidance)
- **Unsourced:** 26 (Conventional matrix, adjustments, 15yr factor, credit tiers, LTV bands)

---
*Generated at 2026-12-18*