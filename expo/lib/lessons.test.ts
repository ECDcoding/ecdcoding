import { expect, test } from "bun:test";

import { findLesson, grades, gradeLessons, gradesIn, languages, vtsSets } from "./lessons";

test("Grade R has no Literacy lesson; Grades 1 to 3 do; Verbal Testing Space replaces Life and Tech Skills", () => {
  const titles = (id: string) => gradeLessons(grades.find((g) => g.id === id)!).map((l) => l.title);
  expect(titles("r")).toEqual(["Counting Skills", "Verbal Testing Space"]);
  expect(titles("2")).toEqual(["Counting Skills", "Literacy", "Verbal Testing Space"]);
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
  expect(JSON.stringify(grades.map((g) => gradeLessons(g)))).not.toContain("Place Value");
});

test("Setswana and Afrikaans carry the same lessons as English, each in its own words", () => {
  const english = grades.map((g) => gradeLessons(g));
  for (const lang of ["tn", "af"] as const) {
    const local = gradesIn(lang).map((g) => gradeLessons(g, lang));
    expect(local.map((list) => list.map((l) => l.id))).toEqual(english.map((list) => list.map((l) => l.id)));
    local.forEach((list, g) =>
      list.forEach((lesson, i) => {
        if (!lesson.vtsGrade) expect(lesson.title).not.toBe(english[g]![i]!.title);
        expect(lesson.parts.length).toBe(english[g]![i]!.parts.length);
      }),
    );
    expect(findLesson("r-counting", lang)!.parts[1]!.parts!.map((p) => p.body.match(/\d+ – \d+/)![0])).toEqual(["1 – 10", "10 – 20", "1 – 30"]);
  }
  expect(languages.map((l) => l.label)).toEqual(["English", "Setswana", "Afrikaans"]);
});

test("Verbal Testing Space counts on and counts all in each grade's own numbers", () => {
  const ends = (numbers: number[]) => [numbers[0], numbers[numbers.length - 1]];
  const r = vtsSets(grades[0]!);
  expect(r.on.map((set) => ends(set.numbers))).toEqual([[1, 10], [10, 20], [20, 30]]);
  expect(r.all.numbers).toHaveLength(30);
  expect(ends(r.all.numbers)).toEqual([1, 30]);
  expect(grades.slice(1).map((g) => ends(vtsSets(g).all.numbers))).toEqual([[1, 100], [10, 100], [100, 1000]]);
  expect(vtsSets(grades[3]!).on.map((set) => ends(set.numbers))).toEqual([[100, 500], [600, 1000]]);
});

test("Grade R explores 1 – 10, 10 – 20, and 20 – 30 under Numeracy", () => {
  expect(grades[0]!.explores).toBe("Explore 1 – 10, 10 – 20, and 20 – 30");
});
