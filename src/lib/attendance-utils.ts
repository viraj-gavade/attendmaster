/**
 * Calculate attendance percentage
 * @param attended - Number of lectures attended
 * @param total - Total number of lectures
 * @returns Attendance percentage rounded to 1 decimal place
 */
export function calculatePercentage(attended: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((attended / total) * 1000) / 10; // Round to 1 decimal place
}

/**
 * Calculate how many classes can be safely skipped to maintain minimum percentage
 * @param attended - Number of lectures attended
 * @param total - Total number of lectures
 * @param threshold - Minimum percentage threshold (default: 75%)
 * @returns Number of classes that can be safely skipped
 */
export function calculateSafeToSkip(attended: number, total: number, threshold: number = 75): number {
  if (total === 0) return 0;
  
  const currentPercentage = calculatePercentage(attended, total);
  
  // If already below threshold, cannot skip any
  if (currentPercentage < threshold) return 0;
  
  // Formula: safe = floor(attended / (threshold/100)) - total
  const safe = Math.floor(attended / (threshold / 100)) - total;
  return Math.max(0, safe);
}

/**
 * Simulate skipping a certain number of classes and return the resulting percentage
 * @param attended - Number of lectures attended
 * @param total - Total number of lectures
 * @param skipCount - Number of classes to simulate skipping
 * @returns Resulting attendance percentage after skipping
 */
export function simulateSkip(attended: number, total: number, skipCount: number): number {
  const newTotal = total + skipCount;
  return calculatePercentage(attended, newTotal);
}

/**
 * Get color class based on attendance percentage
 * @param percentage - Attendance percentage
 * @returns Tailwind color classes for the percentage
 */
export function getPercentageColor(percentage: number): string {
  if (percentage >= 75) return 'text-green-600 bg-green-50';
  if (percentage >= 60) return 'text-yellow-600 bg-yellow-50';
  return 'text-red-600 bg-red-50';
}

/**
 * Get color class for percentage text only
 * @param percentage - Attendance percentage
 * @returns Tailwind text color classes
 */
export function getPercentageTextColor(percentage: number): string {
  if (percentage >= 75) return 'text-green-600';
  if (percentage >= 60) return 'text-yellow-600';
  return 'text-red-600';
}

/**
 * Calculate overall statistics from multiple subjects
 * @param subjects - Array of subjects with attendance data
 * @returns Overall attendance statistics
 */
export function calculateOverallStats(subjects: Array<{
  totalLectures: number;
  attendedLectures: number;
}>) {
  const totals = subjects.reduce(
    (acc, subject) => ({
      totalLectures: acc.totalLectures + subject.totalLectures,
      attendedLectures: acc.attendedLectures + subject.attendedLectures
    }),
    { totalLectures: 0, attendedLectures: 0 }
  );

  const percentage = calculatePercentage(totals.attendedLectures, totals.totalLectures);
  const safeToSkip = calculateSafeToSkip(totals.attendedLectures, totals.totalLectures);

  return {
    totalLectures: totals.totalLectures,
    attendedLectures: totals.attendedLectures,
    percentage,
    safeToSkip
  };
}

/**
 * Format attendance display text
 * @param attended - Number of lectures attended
 * @param total - Total number of lectures
 * @returns Formatted string like "18/23"
 */
export function formatAttendance(attended: number, total: number): string {
  return `${attended}/${total}`;
}

/**
 * Check if attendance is at risk (below 75%)
 * @param percentage - Current attendance percentage
 * @returns True if attendance is at risk
 */
export function isAttendanceAtRisk(percentage: number): boolean {
  return percentage < 75;
}

/**
 * Calculate how many classes need to be attended to reach target percentage
 * @param attended - Number of lectures attended
 * @param total - Total number of lectures
 * @param targetPercentage - Target percentage to achieve
 * @returns Number of consecutive classes to attend, or null if impossible
 */
export function calculateClassesToAttend(attended: number, total: number, targetPercentage: number = 75): number | null {
  if (total === 0) return 0;
  
  const currentPercentage = calculatePercentage(attended, total);
  if (currentPercentage >= targetPercentage) return 0;
  
  // We need to find x such that: (attended + x) / (total + x) >= targetPercentage/100
  // Solving: (attended + x) >= (targetPercentage/100) * (total + x)
  // attended + x >= (targetPercentage/100) * total + (targetPercentage/100) * x
  // attended + x - (targetPercentage/100) * x >= (targetPercentage/100) * total
  // attended + x * (1 - targetPercentage/100) >= (targetPercentage/100) * total
  // x * (1 - targetPercentage/100) >= (targetPercentage/100) * total - attended
  // x >= ((targetPercentage/100) * total - attended) / (1 - targetPercentage/100)
  
  const targetRatio = targetPercentage / 100;
  const numerator = targetRatio * total - attended;
  const denominator = 1 - targetRatio;
  
  if (denominator <= 0) return null; // Impossible to reach if target is 100%
  
  const classesNeeded = Math.ceil(numerator / denominator);
  return Math.max(0, classesNeeded);
}