import { describe, expect, it } from "vitest";
import { calculateFinancialAnalysis, roundSizeFor } from "@/lib/finance/engine";
import { getFinancingBenchmark } from "@/lib/formd/benchmarks";

// A $15M check in a $25M round at $275M pre-money (the Interlace class case).
const interlace = {
  currentRevenue: 38_800_000,
  revenueGrowth: 0.4,
  annualBurn: 800_000,
  cashBalance: 25_000_000,
  investmentAmount: 15_000_000,
  totalRoundSize: 25_000_000,
  preMoneyValuation: 275_000_000,
  investmentHorizon: 3,
  expectedExitRevenueMultiple: 10,
  expectedFutureDilution: 0.25,
};

describe("total round size", () => {
  it("adds the whole round, not just the investor's check, to post-money", () => {
    const results = calculateFinancialAnalysis(interlace);
    expect(results.postMoneyValuation).toBe(300_000_000);
    expect(results.initialInvestorOwnership).toBeCloseTo(0.05, 10);
    expect(results.dilutedInvestorOwnership).toBeCloseTo(0.0375, 10);
    expect(results.moic).toBeCloseTo(2.66, 2);
  });

  it("treats the check as the whole round when round size is blank", () => {
    const { totalRoundSize: _unused, ...soleInvestor } = interlace;
    void _unused;
    expect(roundSizeFor(soleInvestor)).toBe(15_000_000);
    expect(calculateFinancialAnalysis(soleInvestor).postMoneyValuation).toBe(
      290_000_000,
    );
  });

  it("buckets the Form D benchmark by round size, not by the check", () => {
    const benchmark = getFinancingBenchmark({
      industry: "FinTech",
      roundSize: roundSizeFor(interlace),
      runwayMonths: 24,
    });
    expect(benchmark.bucket).toBe("$20M+");
  });
});
