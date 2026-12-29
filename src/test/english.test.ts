import { describe, expect, it } from "vitest";
import { boxesWith, countSolved, englishActivities, englishBooks, englishBooksFor, matchColumn } from "@/lib/english";
import { webGradeLessons } from "@/lib/grade";

describe("Grade R English", () => {
  it("follows the workbooks' themes in order: Book 1 for Term 1, Book 2 for Term 2", () => {
    expect(englishBooksFor("r").map((book) => `${book.book}, ${book.term}`)).toEqual(["Book 1, Term 1", "Book 2, Term 2"]);
    expect(englishBooks[0]?.themes.map((theme) => theme.title)).toEqual(["About Me", "My body", "My classroom", "Healthy living", "Friends"]);
    expect(englishBooks[1]?.themes.map((theme) => theme.title)).toEqual(["Senses", "My family", "My home", "Safety", "Seasons and the weather"]);
  });

  it("gives About Me the workbook's activities in page order", () => {
    expect(englishActivities("about-me").map((activity) => activity.ref)).toEqual(["1", "1.1", "1.2", "1.3", "1.4", "1.5", "1.6", "1.7", "1.8", "1.8"]);
    expect(englishActivities("friends")).toEqual([]);
  });

  it("accepts only the boxes that hold exactly 1 thing", () => {
    const only = englishActivities("about-me").find((activity) => activity.kind === "count");
    if (only?.kind !== "count") throw new Error("missing");
    expect(boxesWith(only.boxes, 1)).toEqual(["apple", "orange", "salad"]);
    expect(countSolved(only.boxes, 1, ["salad", "apple", "orange"])).toBe(true);
    expect(countSolved(only.boxes, 1, ["apple", "orange"])).toBe(false);
    expect(countSolved(only.boxes, 1, ["apple", "orange", "salad", "carrots"])).toBe(false);
  });

  it("shows the same pictures on both sides of the matching activity, in a different order", () => {
    const match = englishActivities("about-me").find((activity) => activity.kind === "match");
    if (match?.kind !== "match") throw new Error("missing");
    const right = matchColumn(match.items).map((item) => item.key);
    expect([...right].sort()).toEqual(match.items.map((item) => item.key).sort());
    expect(right).not.toEqual(match.items.map((item) => item.key));
  });

  it("gives Grade 1 its own book: Book 1 for Terms 1 & 2, with four themes", () => {
    expect(englishBooksFor("1").map((book) => `${book.book}, ${book.term}`)).toEqual(["Book 1, Terms 1 & 2"]);
    expect(englishBooksFor("1")[0]?.themes.map((theme) => theme.title)).toEqual(["School", "Playing together", "After school", "My family"]);
    expect(englishBooksFor("2")).toEqual([]);
    expect(englishBooksFor("3")).toEqual([]);
  });

  it("lists each grade's own themes inside its Literacy lesson", () => {
    const has = (grade: "r" | "1" | "2", theme: string) => webGradeLessons(grade)[1]?.parts.some((entry) => entry.body.includes(theme));
    expect(has("r", "Seasons and the weather")).toBe(true);
    expect(has("1", "Seasons and the weather")).toBe(false);
    expect(has("1", "After school")).toBe(true);
    expect(has("2", "After school")).toBe(false);
  });
});
