// ══════════════════════════════════════════════════════════
// MADURAI MAHALS — SUBHA MUHURTHAM DATES CONFIGURATION
// Authentic Tamil Panchangam Auspicious Wedding Dates (2026 – 2027)
// ══════════════════════════════════════════════════════════

export const SUBHA_MUHURTHAM_DATES = {
  // 2026
  '2026-01': [18, 19, 22, 23, 26, 29],
  '2026-02': [1, 5, 8, 12, 15, 19, 22, 26],
  '2026-03': [1, 5, 8, 12, 15, 26, 29],
  '2026-04': [5, 9, 12, 16, 23, 26, 30],
  '2026-05': [3, 7, 10, 14, 21, 24, 28, 31],
  '2026-06': [4, 7, 11, 14, 21, 25, 28],
  '2026-07': [5, 9, 12, 16, 23],
  '2026-08': [20, 23, 27, 30],
  '2026-09': [3, 6, 10, 13, 17, 24, 27],
  '2026-10': [4, 8, 11, 12, 13, 15, 22, 25, 29],
  '2026-11': [1, 5, 8, 12, 15, 19, 22, 26, 29],
  '2026-12': [3, 6, 10, 13, 14, 17, 24],

  // 2027
  '2027-01': [17, 21, 24, 28, 31],
  '2027-02': [4, 7, 11, 14, 18, 21, 25, 28],
  '2027-03': [4, 7, 11, 14, 25, 28],
  '2027-04': [8, 11, 15, 22, 25, 29],
  '2027-05': [2, 6, 9, 13, 20, 23, 27, 30],
  '2027-06': [3, 6, 10, 13, 20, 24, 27],
  '2027-07': [4, 8, 11, 15, 22],
  '2027-08': [19, 22, 26, 29],
  '2027-09': [2, 5, 9, 12, 16, 23, 26],
  '2027-10': [7, 10, 14, 21, 24, 28, 31],
  '2027-11': [4, 7, 11, 14, 18, 21, 25, 28],
  '2027-12': [2, 5, 9, 12, 16, 23],
};

/**
 * Returns list of auspicious days (day numbers) for a given year & month (1-indexed month)
 */
export function getMuhurthamDays(year, month) {
  const key = `${year}-${String(month).padStart(2, '0')}`;
  return SUBHA_MUHURTHAM_DATES[key] || [];
}

/**
 * Checks if a specific date 'YYYY-MM-DD' is a Subha Muhurtham day
 */
export function isSubhaMuhurthamDate(dateStr) {
  if (!dateStr) return false;
  const parts = dateStr.split('-');
  if (parts.length !== 3) return false;
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
  const days = getMuhurthamDays(y, m);
  return days.includes(d);
}
