import { useSyncExternalStore } from "react";
// The mobile app's lesson content is the one source for each grade, so the website and the phone stay in step.
import { gradeLessons, gradesIn, type Grade, type GradeId, type Lesson } from "../../expo/lib/lessons";

export type { GradeId };
export type WebLesson = Lesson & { intro?: string };

const STORAGE_KEY = "ecdcoding.grade";
const DEFAULT_GRADE: GradeId = "r";

export const webGrades: Grade[] = gradesIn("en");

function isGradeId(value: unknown): value is GradeId {
  return webGrades.some((grade) => grade.id === value);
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

/** The grade the visitor chose after CAPS Grade R-1-2-3, remembered in this browser. */
export function useGrade(): GradeId {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_GRADE);
}
