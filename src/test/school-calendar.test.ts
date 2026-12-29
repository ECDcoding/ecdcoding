import { describe, expect, it } from "vitest";
import { formatCalendarDate, schoolHolidays2027, schoolTerms2027, upcomingSchoolEvents } from "@/lib/schoolCalendar";

describe("2027 school calendar", () => {
  it("has the four gazetted terms", () => {
    expect(schoolTerms2027.map((t) => `${formatCalendarDate(t.start)} – ${formatCalendarDate(t.end)}`)).toEqual([
      "13 January – 19 March",
      "6 April – 25 June",
      "20 July – 22 September",
      "5 October – 8 December",
    ]);
    expect(schoolHolidays2027).toHaveLength(15);
  });

  it("lists the next dates from a given day", () => {
    expect(upcomingSchoolEvents("2026-12-29").map((e) => e.title)).toEqual(["New Year’s Day", "Term 1 starts", "Term 1 ends"]);
    expect(upcomingSchoolEvents("2027-06-17", 2).map((e) => e.title)).toEqual(["Term 2 ends", "Term 3 starts"]);
    expect(upcomingSchoolEvents("2027-12-28")).toEqual([]);
  });
});
