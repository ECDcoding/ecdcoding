import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export type GradeId = "r" | "1" | "2" | "3";

export type LessonPart = { title: string; body: string; parts?: LessonPart[] };

export type Lesson = {
  id: string;
  title: string;
  /** What is inside, in a few words, for the row. */
  inside: string;
  /** Where the lesson belongs, shown above its first part. */
  group: string;
  symbol: SFSymbol;
  /** The same mark on Android and in the browser, where the name above draws nothing. */
  android: AndroidSymbol;
  parts: LessonPart[];
};

export type Grade = {
  id: GradeId;
  name: string;
  short: string;
  /** The range the grade counts, as it is said. */
  range: string;
  /** The first and last number of the row to count along. */
  from: number;
  to: number;
  /** Numbers past this one are the ones the grade explores next. */
  countsTo: number;
  /** How the grade counts, after its name. */
  counts: string;
  explores: string;
  placeValue: LessonPart;
};

export const grades: Grade[] = [
  {
    id: "r",
    name: "Grade R",
    short: "R",
    range: "1 – 10",
    from: 1,
    to: 30,
    countsTo: 10,
    counts: "counts in single units",
    explores: "Then explores 10 – 20 and 20 – 30",
    placeValue: {
      title: "Place Value Digits: Single Units",
      body: "The ability to count from 1 – 10, while exploring the possibility to move on to larger numbers, e.g. 10 – 20, 20 – 30.",
    },
  },
  {
    id: "1",
    name: "Grade 1",
    short: "1",
    range: "1 – 100",
    from: 1,
    to: 100,
    countsTo: 100,
    counts: "counts in single units",
    explores: "Explores 1 – 50, then 60 – 100",
    placeValue: {
      title: "Place Value Digits: Single Units",
      body: "The ability to count from 1 – 100, while exploring the possibility to move on to larger numbers, e.g. 1 – 50, 60 – 100.",
    },
  },
  {
    id: "2",
    name: "Grade 2",
    short: "2",
    range: "10 – 100",
    from: 10,
    to: 100,
    countsTo: 100,
    counts: "counts in tens and units",
    explores: "Explores 10 – 50, then 60 – 100",
    placeValue: {
      title: "Place Value Digits: Tens & Units",
      body: "The ability to count from 10 – 100, while exploring the possibility to move on to larger numbers, e.g. 10 – 50, 60 – 100.",
    },
  },
  {
    id: "3",
    name: "Grade 3",
    short: "3",
    range: "100 – 1000",
    from: 100,
    to: 1000,
    countsTo: 1000,
    counts: "counts in hundreds, tens and units",
    explores: "Explores 100 – 500, then 600 – 1000",
    placeValue: {
      title: "Place Value Digits: Hundreds, Tens & Units",
      body: "The ability to count from 100 – 1000, while exploring the possibility to move on to larger numbers, e.g. 100 – 500, 600 – 1000.",
    },
  },
];

const techSkills: LessonPart[] = [
  {
    title: "Coding",
    body: "Writing step-by-step instructions a computer can follow, using blocks in Scratch or Blockly.\n\nThe most effective way to develop the mental models and fluency to become skilled human programmers.",
  },
  {
    title: "AI",
    body: "How computers learn from examples, and how learners can ask an AI useful questions and check its answers.",
  },
  {
    title: "Cryptography",
    body: "Learners explore (a) Decoding in Alphabets from Number, and (b) Decoding in Numbers from Alphabets.\n\nHere we provide a relationship that numbers have with letters and vice versa, and the long term goal is to enable learners to be able to perform encryption of sensitive information through cryptography and creating one time passwords (OTPs).",
  },
];

export function gradeLessons(grade: Grade): Lesson[] {
  const group = `${grade.name} · Learning the Basics`;
  const counting: Lesson = {
    id: `${grade.id}-counting`,
    title: "Counting",
    inside: "Place Value",
    group,
    symbol: "number",
    android: "123",
    parts: [
      {
        title: "Place Value",
        body: "The value a digit has because of where it sits in a number — ones, then tens, then hundreds.",
        parts: [grade.placeValue],
      },
    ],
  };
  const literacy: Lesson = {
    id: `${grade.id}-literacy`,
    title: "Literacy",
    inside: "Vowels and the alphabet",
    group,
    symbol: "textformat.abc",
    android: "abc",
    parts: [
      { title: "Say it", body: "Verbal practice and repetition of vowels and the alphabet." },
      { title: "Write it", body: "Writing and repetition of vowels and the alphabet." },
    ],
  };
  const lifeSkills: Lesson = {
    id: `${grade.id}-life-skills`,
    title: "Life Skills",
    inside: "Performing arts, music and sport",
    group,
    symbol: "figure.run",
    android: "directions_run",
    parts: [{ title: "Life Skills", body: "Performing arts, making music and sports fields." }],
  };
  const tech: Lesson = {
    id: `${grade.id}-tech-skills`,
    title: "Tech Skills",
    inside: "Coding, AI and Cryptography",
    group,
    symbol: "chevron.left.forwardslash.chevron.right",
    android: "code",
    parts: techSkills,
  };
  return grade.id === "r" ? [counting, lifeSkills, tech] : [counting, literacy, lifeSkills, tech];
}

export function findLesson(id: string): Lesson | undefined {
  for (const grade of grades) {
    const lesson = gradeLessons(grade).find((entry) => entry.id === id);
    if (lesson) return lesson;
  }
  return undefined;
}
