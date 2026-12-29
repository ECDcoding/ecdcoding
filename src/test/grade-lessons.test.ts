import { describe, expect, it } from "vitest";
import { webCounting, webGradeLessons, webGrades } from "@/lib/grade";

describe("grade lessons on the website", () => {
  it("offers Grade R to Grade 3", () => {
    expect(webGrades.map((grade) => grade.name)).toEqual(["Grade R", "Grade 1", "Grade 2", "Grade 3"]);
  });

  it("lists the mobile app's lessons for every grade, with Numeracy first", () => {
    for (const grade of webGrades) {
      expect(webGradeLessons(grade.id).map((lesson) => lesson.title)).toEqual([
        "Numeracy",
        "Literacy",
        "Constructivism",
        "Verbal Testing Space",
      ]);
    }
  });

  it("gives Grade R its own counting assignments", () => {
    const numeracy = webGradeLessons("r")[0];
    const tasks = numeracy?.parts.find((part) => part.title === "Assignments")?.parts?.map((task) => task.body);
    expect(tasks).toEqual(["Count from 1 – 10", "Count from 10 – 20", "Counting All from 1 – 30"]);
  });

  it("gives Grade R the mobile app's counting ranges, with Counting Back counting down", () => {
    const counting = webCounting("r");
    expect(counting.all.map((set) => set.label)).toEqual(["1 – 30", "1 – 10"]);
    expect(counting.on.map((set) => set.label)).toEqual(["10 – 30", "5 – 10", "10 – 20", "20 – 30"]);
    expect(counting.on[1]?.numbers).toEqual([5, 6, 7, 8, 9, 10]);
    expect(counting.back.map((set) => set.label)).toEqual(["30 – 1", "10 – 1"]);
    expect(counting.back[1]?.numbers).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  });
});
