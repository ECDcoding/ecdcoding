import { expect, test } from "bun:test";

import { findLesson, grades, gradeLessons } from "./lessons";

test("Grade R has no Literacy lesson; Grades 1 to 3 do", () => {
  const titles = (id: string) => gradeLessons(grades.find((g) => g.id === id)!).map((l) => l.title);
  expect(titles("r")).toEqual(["Counting Skills", "Life Skills", "Tech Skills"]);
  expect(titles("2")).toEqual(["Counting Skills", "Literacy", "Life Skills", "Tech Skills"]);
});

test("each grade counts its own range", () => {
  expect(grades.map((g) => g.range)).toEqual(["1 – 10", "1 – 100", "10 – 100", "100 – 1000"]);
});

test("every listed lesson opens", () => {
  for (const grade of grades) for (const lesson of gradeLessons(grade)) expect(findLesson(lesson.id)).toBeDefined();
  expect(findLesson("nope")).toBeUndefined();
});

test("Counting Skills opens Counting On, and Grade R carries the three counting assignments", () => {
  const lesson = findLesson("r-counting")!;
  expect(lesson.parts[0]).toEqual({ title: "Counting On", body: "Counting On from 10 – 20, 20 – 30." });
  expect(lesson.parts[1]!.parts!.map((p) => p.body)).toEqual([
    "Count from 1 – 10",
    "Count from 10 – 20",
    "Counting All from 1 – 30",
  ]);
  expect(JSON.stringify(grades.map(gradeLessons))).not.toContain("Place Value");
});
