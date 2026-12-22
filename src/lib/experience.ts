import type { ExperienceEntry } from '../data/portfolioData';

/** Dates and durations for the work history, shared by the Experience tab and the full profile. */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 'YYYY-MM' to a month count; no value means this month. */
const toMonthIndex = (ym?: string) => {
  if (!ym) {
    const now = new Date();
    return now.getFullYear() * 12 + now.getMonth();
  }
  const [y, m] = ym.split('-').map(Number);
  return y * 12 + (m - 1);
};

export const formatMonth = (ym: string) => {
  const i = toMonthIndex(ym);
  return `${MONTHS[i % 12]} ${Math.floor(i / 12)}`;
};

/** Months from start to end, counting both, as LinkedIn does. */
export const monthsBetween = (start: string, end?: string) =>
  toMonthIndex(end) - toMonthIndex(start) + 1;

/** 22 to '1 yr 10 mos', 6 to '6 mos'. */
export const formatSpan = (months: number) => {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
  if (rest) parts.push(`${rest} ${rest === 1 ? 'mo' : 'mos'}`);
  return parts.join(' ');
};

/** Total time at a company: its earliest start to its latest end (or now). */
export const companyDuration = (company: ExperienceEntry) => {
  const starts = company.roles.map((r) => toMonthIndex(r.start));
  const ends = company.roles.map((r) => toMonthIndex(r.end));
  return formatSpan(Math.max(...ends) - Math.min(...starts) + 1);
};
