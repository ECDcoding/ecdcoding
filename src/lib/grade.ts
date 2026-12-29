import { useSyncExternalStore } from "react";
// The mobile app's lesson content is the one source for each grade, so the website and the phone stay in step.
import { gradeLessons, gradesIn, vtsSets, type CountSet, type Grade, type GradeId, type Lesson } from "../../expo/lib/lessons";

export type { GradeId };
export type WebLesson = Lesson & { intro?: string };

const STORAGE_KEY = "ecdcoding.grade";
const DEFAULT_GRADE: GradeId = "r";

export const webGrades: Grade[] = gradesIn("en");

function isGradeId(value: unknown): value is GradeId {
  return webGrades.some((grade) => grade.id === value);
}

/** False until a grade has been picked on this device, so the workspace can ask on the very first visit. */
export function hasChosenGrade(): boolean {
  try {
    return isGradeId(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return true;
  }
}

export function gradeOf(id: GradeId): Grade {
  return webGrades.find((grade) => grade.id === id) ?? webGrades[0]!;
}

/** What Learning the Basics lists for a grade on the website: the mobile app's lessons, with the first one named Numeracy. */
export function webGradeLessons(id: GradeId): WebLesson[] {
  const grade = gradeOf(id);
  return gradeLessons(grade, "en").map((lesson) =>
    lesson.id.endsWith("-counting") ? { ...lesson, title: "Numeracy", intro: grade.explores } : lesson,
  );
}

export type CountingMode = "all" | "on" | "back";

export const countingModeNames: Record<CountingMode, string> = {
  all: "Counting All",
  on: "Counting On",
  back: "Counting Back",
};

const extraCountingOn: Partial<Record<GradeId, string[]>> = {
  r: ["5 – 10", "15 – 20", "25 – 30"],
};

/** The order the website shows a grade's Counting On ranges in, the mobile app's own range included. */
const countingOnOrder: Partial<Record<GradeId, string[]>> = {
  r: ["5 – 10", "15 – 20", "10 – 30", "25 – 30"],
};

function countSet(range: string): CountSet {
  const [from = 0, to = 0] = range.split("–").map((end) => Number(end.trim()));
  return { key: range, label: range, numbers: Array.from({ length: to - from + 1 }, (_, index) => from + index) };
}

/** The Numeracy → Counting menu for a grade: the mobile app's Counting All and Counting On ranges, and Counting Back as the Counting All ranges counted down. */
export function webCounting(id: GradeId): Record<CountingMode, CountSet[]> {
  const sets = vtsSets(gradeOf(id));
  // The website opens Counting All on the grade's whole range (Grade R: 1 – 30), with the shorter range beside it.
  const all = [...sets.all].sort((a, b) => b.numbers.length - a.numbers.length);
  // Website only: extra Counting On starting points beside the mobile app's own (Grade R: 10 – 30).
  const order = countingOnOrder[id] ?? [];
  const on = [...sets.on, ...(extraCountingOn[id] ?? []).map(countSet)].sort(
    (a, b) => order.indexOf(a.label) - order.indexOf(b.label),
  );
  const back = all.map((set) => {
    const numbers = [...set.numbers].reverse();
    const label = `${numbers[0]} – ${numbers[numbers.length - 1]}`;
    return { key: `back ${label}`, label, numbers };
  });
  return { all, on, back };
}

/** What the website lists under Learning the Basics, in the menu and on the dashboard: Numeracy and Literacy only. */
export function webBasicsLessons(id: GradeId): WebLesson[] {
  return webGradeLessons(id).filter((lesson) => lesson.id.endsWith("-counting") || lesson.id.endsWith("-literacy"));
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(): GradeId {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isGradeId(stored) ? stored : DEFAULT_GRADE;
  } catch {
    return DEFAULT_GRADE;
  }
}

export function setGrade(id: GradeId) {
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Private browsing: the choice still holds for listeners on this page.
  }
  listeners.forEach((listener) => listener());
}

/** The grade the visitor chose after CAPS Lessons, remembered in this browser. */
export function useGrade(): GradeId {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_GRADE);
}
