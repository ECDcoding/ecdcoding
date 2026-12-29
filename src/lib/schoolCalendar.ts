// The 2027 calendar for South African public schools (Government Gazette No. 52178, 25 February 2025).
export type CalendarEvent = { date: string; title: string; kind: "term" | "holiday" };

export const schoolTerms2027 = [
  { term: 1, start: "2027-01-13", end: "2027-03-19", weeks: 10, schoolDays: 48, note: "Teachers start on 11 January" },
  { term: 2, start: "2027-04-06", end: "2027-06-25", weeks: 12, schoolDays: 56 },
  { term: 3, start: "2027-07-20", end: "2027-09-22", weeks: 10, schoolDays: 46 },
  { term: 4, start: "2027-10-05", end: "2027-12-08", weeks: 10, schoolDays: 47, note: "Teachers finish on 10 December" },
] as const;

export const schoolHolidays2027: CalendarEvent[] = [
  { date: "2027-01-01", title: "New Year’s Day", kind: "holiday" },
  { date: "2027-03-21", title: "Human Rights Day", kind: "holiday" },
  { date: "2027-03-22", title: "Public holiday", kind: "holiday" },
  { date: "2027-03-26", title: "Good Friday", kind: "holiday" },
  { date: "2027-03-29", title: "Family Day", kind: "holiday" },
  { date: "2027-04-26", title: "Special School Holiday", kind: "holiday" },
  { date: "2027-04-27", title: "Freedom Day", kind: "holiday" },
  { date: "2027-05-01", title: "Workers’ Day", kind: "holiday" },
  { date: "2027-06-16", title: "Youth Day", kind: "holiday" },
  { date: "2027-08-09", title: "National Women’s Day", kind: "holiday" },
  { date: "2027-09-24", title: "Heritage Day", kind: "holiday" },
  { date: "2027-12-16", title: "Day of Reconciliation", kind: "holiday" },
  { date: "2027-12-25", title: "Christmas Day", kind: "holiday" },
  { date: "2027-12-26", title: "Day of Goodwill", kind: "holiday" },
  { date: "2027-12-27", title: "Public holiday", kind: "holiday" },
];

export const schoolEvents2027: CalendarEvent[] = [
  ...schoolTerms2027.flatMap((t): CalendarEvent[] => [
    { date: t.start, title: `Term ${t.term} starts`, kind: "term" },
    { date: t.end, title: `Term ${t.term} ends`, kind: "term" },
  ]),
  ...schoolHolidays2027,
].sort((a, b) => a.date.localeCompare(b.date));

/** The next calendar dates on or after a day (YYYY-MM-DD), soonest first. */
export function upcomingSchoolEvents(today: string, limit = 3): CalendarEvent[] {
  return schoolEvents2027.filter((event) => event.date >= today).slice(0, limit);
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2027-01-13" → "13 January". */
export function formatCalendarDate(date: string): string {
  const [, month = "1", day = "1"] = date.split("-");
  return `${Number(day)} ${months[Number(month) - 1] ?? ""}`;
}
