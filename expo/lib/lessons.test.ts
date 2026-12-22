import { expect, test } from "bun:test";

import { findLesson, grades, gradeLessons, gradesIn, languages, vtsLetters, vtsSets } from "./lessons";

test("every grade lists Counting Skills, Literacy and Constructivism, then the Verbal Testing Space; no Life or Tech Skills", () => {
  for (const grade of grades) {
    expect(gradeLessons(grade).map((l) => l.title)).toEqual(["Counting Skills", "Literacy", "Constructivism", "Verbal Testing Space"]);
  }
  expect(findLesson("r-constructivism")!.parts[0]!.body.match(/\([a-d]\)/g)).toEqual(["(a)", "(b)", "(c)", "(d)"]);
  expect(JSON.stringify(grades.map((g) => gradeLessons(g)))).not.toMatch(/Life Skills|Tech Skills/);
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

test("Verbal Testing Space puts Counting All first: Grade R counts all 1 – 10 and 1 – 30, then counts on 10 – 30", () => {
  const ends = (numbers: number[]) => [numbers[0], numbers[numbers.length - 1]];
  const r = vtsSets(grades[0]!);
  expect(Object.keys(r)).toEqual(["all", "on"]);
  expect(r.all.map((set) => ends(set.numbers))).toEqual([[1, 10], [1, 30]]);
  expect(r.on.map((set) => ends(set.numbers))).toEqual([[10, 30]]);
  expect(grades.slice(1).map((g) => vtsSets(g).all.map((set) => ends(set.numbers)))).toEqual([[[1, 100]], [[10, 100]], [[100, 1000]]]);
  expect(vtsSets(grades[3]!).on.map((set) => ends(set.numbers))).toEqual([[100, 500], [600, 1000]]);
});

test("Grade R explores 1 – 10, 10 – 20, and 20 – 30 under Numeracy", () => {
  expect(grades[0]!.explores).toBe("Explore 1 – 10, 10 – 20, and 20 – 30");
});

test("Verbal Testing Space Literacy says the five vowels and the alphabet from A to Z", () => {
  expect(vtsLetters.vowels).toEqual(["a", "e", "i", "o", "u"]);
  expect(vtsLetters.alphabet).toHaveLength(26);
  expect([vtsLetters.alphabet[0], vtsLetters.alphabet[25]]).toEqual(["A", "Z"]);
});
