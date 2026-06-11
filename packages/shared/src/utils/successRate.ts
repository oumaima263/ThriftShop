/**
 * Shared Success Rate Calculator
 *
 * Eliminates duplicated success-rate computation found in:
 * - feedback.ts (POST / and POST /quick endpoints)
 * - codes.ts (POST /usage endpoint)
 */

export interface FeedbackRecord {
  worked: boolean;
}

export interface SuccessRateResult {
  successRate: number;
  successCount: number;
  failCount: number;
}

/**
 * Compute success rate from a collection of feedback records.
 */
export function computeSuccessRate(feedback: FeedbackRecord[]): SuccessRateResult {
  const successCount = feedback.filter(f => f.worked).length;
  const failCount = feedback.length - successCount;
  const successRate = feedback.length > 0 ? successCount / feedback.length : 0;
  return { successRate, successCount, failCount };
}
