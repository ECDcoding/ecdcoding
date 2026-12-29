import { englishParts } from "./english";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export type GradeId = "r" | "1" | "2" | "3";

export type Lang = "en" | "tn" | "af";

export const languages: { value: Lang; label: string }[] = [
  { value: "en", label: "English" },
  { value: "tn", label: "Setswana" },
  { value: "af", label: "Afrikaans" },
];

export function isLang(value: unknown): value is Lang {
  return languages.some((entry) => entry.value === value);
}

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
  /** The grade whose Verbal Testing Space this row opens, instead of a lesson to read. */
  vtsGrade?: GradeId;
};

type Units = "single" | "tens" | "hundreds";

/** A counting task: counting a range, or Counting All of it. */
type Assignment = { kind: "count" | "all"; range: string };

type GradeFacts = {
  id: GradeId;
  short: string;
  /** The range the grade counts, as it is said. */
  range: string;
  /** The first and last number of the row to count along. */
  from: number;
  to: number;
  /** Numbers past this one are the ones the grade explores next. */
  countsTo: number;
  units: Units;
  /** The two ranges the grade counts on through. */
  countingOn: [string, string];
  /** Counting assignments for the grade, in order. */
  assignments: Assignment[];
  /** A range explored before the Counting On ranges, named in the Explore line. */
  vtsFirst?: string;
  /** What Counting On covers in the Verbal Testing Space, when it is not the two ranges above. */
  vtsOn?: string[];
  /** What Counting All covers there, when it is more than the whole row of numbers. */
  vtsAll?: string[];
};

export type Grade = GradeFacts & {
  name: string;
  /** How the grade counts, after its name. */
  counts: string;
  explores: string;
};

const gradeFacts: GradeFacts[] = [
  {
    id: "r",
    short: "R",
    range: "1 – 10",
    from: 1,
    to: 30,
    countsTo: 10,
    units: "single",
    countingOn: ["10 – 20", "20 – 30"],
    vtsFirst: "1 – 10",
    vtsOn: ["10 – 30"],
    vtsAll: ["1 – 10", "1 – 30"],
    assignments: [
      { kind: "count", range: "1 – 10" },
      { kind: "count", range: "10 – 20" },
      { kind: "all", range: "1 – 30" },
    ],
  },
  { id: "1", short: "1", range: "1 – 100", from: 1, to: 100, countsTo: 100, units: "single", countingOn: ["1 – 50", "60 – 100"], assignments: [] },
  { id: "2", short: "2", range: "10 – 100", from: 10, to: 100, countsTo: 100, units: "tens", countingOn: ["10 – 50", "60 – 100"], assignments: [] },
  { id: "3", short: "3", range: "100 – 1000", from: 100, to: 1000, countsTo: 1000, units: "hundreds", countingOn: ["100 – 500", "600 – 1000"], assignments: [] },
];

type Copy = {
  /** Screen words. */
  lessons: string;
  lesson: string;
  account: string;
  language: string;
  basics: string;
  missing: string;
  numbersLabel: (from: number, to: number) => string;
  rangeWord: string;
  /** Grade words. */
  grade: (short: string) => string;
  counts: Record<Units, string>;
  numeracy: string;
  exploreAll: (ranges: string[]) => string;
  explores: (a: string, b: string) => string;
  /** Lesson words. */
  counting: string;
  countingOn: string;
  countingOnBody: (ranges: string) => string;
  assignments: string;
  assignmentsBody: string;
  assignment: (n: number) => string;
  task: Record<Assignment["kind"], (range: string) => string>;
  insideCounting: string;
  insideCountingTasks: string;
  literacy: string;
  insideLiteracy: string;
  sayIt: [string, string];
  writeIt: [string, string];
  constructivism: string;
  insideConstructivism: string;
  constructivismPoints: [string, string, string, string];
  /** Verbal Testing Space words. */
  vts: string;
  insideVts: string;
  countAll: string;
  sayAloud: string;
  startAt: (start: number) => string;
  countEvery: (from: number, to: number) => string;
  vowels: string;
  alphabet: string;
  sayLetter: string;
  sayVowels: string;
  sayAlphabet: string;
  lettersLabel: string;
  previous: string;
  next: string;
  position: (at: number, of: number) => string;
  /** Voice recording words. */
  record: string;
  stop: string;
  recording: string;
  listen: string;
  micWhy: string;
  goOn: string;
  micOff: string;
  noRecording: string;
};

const copy: Record<Lang, Copy> = {
  en: {
    lessons: "Lessons",
    lesson: "Lesson",
    account: "Account",
    language: "Language",
    basics: "Learning the Basics",
    missing: "This lesson is no longer in the library. Go back to pick another.",
    numbersLabel: (from, to) => `Numbers ${from} to ${to} to count along`,
    rangeWord: "to",
    grade: (short) => `Grade ${short}`,
    counts: {
      single: "counts in single units",
      tens: "counts in tens and units",
      hundreds: "counts in hundreds, tens and units",
    },
    numeracy: "Numeracy",
    exploreAll: (ranges) => `Explore ${ranges.slice(0, -1).join(", ")}, and ${ranges[ranges.length - 1]}`,
    explores: (a, b) => `Explores ${a}, then ${b}`,
    counting: "Counting Skills",
    countingOn: "Counting On",
    countingOnBody: (ranges) => `Counting On from ${ranges}.`,
    assignments: "Assignments",
    assignmentsBody: "Work through these in order.",
    assignment: (n) => `Assignment ${n}`,
    task: { count: (range) => `Count from ${range}`, all: (range) => `Counting All from ${range}` },
    insideCounting: "Counting On",
    insideCountingTasks: "Counting On and assignments",
    literacy: "Literacy",
    insideLiteracy: "Vowels and the alphabet",
    sayIt: ["Say it", "Verbal practice and repetition of vowels and the alphabet."],
    writeIt: ["Write it", "Writing and repetition of vowels and the alphabet."],
    constructivism: "Constructivism",
    insideConstructivism: "Building new ideas from what learners know",
    constructivismPoints: [
      "(a) Using the learners' prior knowledge to construct new ideas.",
      "(b) Constructivism from Play, where learners experiment with the objects around them.",
      "(c) Helping learners to become critical thinkers who are proficient in Mathematics.",
      "(d) Forming their internal Mathematical ideas, leading to conceptual understanding and strategic competence.",
    ],
    vts: "Verbal Testing Space",
    insideVts: "Numbers and letters aloud",
    countAll: "Counting All",
    sayAloud: "Say each number aloud, then swipe to the next.",
    startAt: (start) => `Start at ${start} and count on.`,
    countEvery: (from, to) => `Count every number from ${from} to ${to}.`,
    vowels: "Vowels",
    alphabet: "Alphabet",
    sayLetter: "Say each letter aloud, then swipe to the next.",
    sayVowels: "Say the five vowels, one after the other.",
    sayAlphabet: "Say every letter from A to Z.",
    lettersLabel: "Letters to say aloud",
    previous: "Previous",
    next: "Next",
    position: (at, of) => `${at} of ${of}`,
    record: "Record",
    stop: "Stop",
    recording: "Recording",
    listen: "Listen back",
    micWhy: "The microphone records the learner counting, so they can listen back. The recording stays on this phone.",
    goOn: "Continue",
    micOff: "The microphone is off for ECDcoding. Turn it on in the phone's settings to record.",
    noRecording: "Recording isn't available on this phone yet.",
  },
  tn: {
    lessons: "Dithuto",
    lesson: "Thuto",
    account: "Akhaonto",
    language: "Puo",
    basics: "Learning the Basics",
    missing: "Thuto e ga e sa tlhole e le mo laeboraring. Boela morago o tlhophe e nngwe.",
    numbersLabel: (from, to) => `Dipalo ${from} go ya go ${to} tse o ka balang le tsona`,
    rangeWord: "go ya go",
    grade: (short) => `Mophato ${short}`,
    counts: {
      single: "o bala ka di-unit",
      tens: "o bala ka masome le di-unit",
      hundreds: "o bala ka makgolo, masome le di-unit",
    },
    numeracy: "Numeracy",
    exploreAll: (ranges) => `Sekaseka ${ranges.slice(0, -1).join(", ")}, le ${ranges[ranges.length - 1]}`,
    explores: (a, b) => `O sekaseka ${a}, morago ${b}`,
    counting: "Bokgoni jwa go Bala Dipalo",
    countingOn: "Go Bala go Tswelela (Counting On)",
    countingOnBody: (ranges) => `Go bala go tswelela go tloga ka ${ranges}.`,
    assignments: "Ditiro",
    assignmentsBody: "Di dire ka tatelano.",
    assignment: (n) => `Tiro ${n}`,
    task: {
      count: (range) => `Bala go tloga ka ${range}`,
      all: (range) => `Go Bala Tsotlhe (Counting All) go tloga ka ${range}`,
    },
    insideCounting: "Go Bala go Tswelela",
    insideCountingTasks: "Go Bala go Tswelela le ditiro",
    literacy: "Go Buisa le go Kwala",
    insideLiteracy: "Ditumanosi le alefabete",
    sayIt: ["E bue", "Go ikatisa ka molomo le go boeletsa ditumanosi le alefabete."],
    writeIt: ["E kwale", "Go kwala le go boeletsa ditumanosi le alefabete."],
    constructivism: "Kago ya Kitso (Constructivism)",
    insideConstructivism: "Go aga dikakanyo tse dintšhwa ka kitso e baithuti ba nang le yone",
    constructivismPoints: [
      "(a) Go dirisa kitso e baithuti ba nang le yone go aga dikakanyo tse dintšhwa.",
      "(b) Kago ya kitso ka Motshameko, fa baithuti ba leka ka dilo tse di ba dikologileng.",
      "(c) Go thusa baithuti go nna batlhatlhanyi ba ba bokgoni mo Dipalong.",
      "(d) Go bopa dikakanyo tsa bone tsa Dipalo, go isa kwa go tlhaloganyeng le bokgoni jwa maano.",
    ],
    vts: "Verbal Testing Space",
    insideVts: "Dipalo le ditlhaka ka lentswe",
    countAll: "Go Bala Tsotlhe",
    sayAloud: "Bua palo nngwe le nngwe ka lentswe, morago o fetele go e e latelang.",
    startAt: (start) => `Simolola ka ${start} mme o bale go tswelela.`,
    countEvery: (from, to) => `Bala palo nngwe le nngwe go tloga ka ${from} go ya go ${to}.`,
    vowels: "Ditumanosi",
    alphabet: "Alefabete",
    sayLetter: "Bua tlhaka nngwe le nngwe ka lentswe, morago o fetele go e e latelang.",
    sayVowels: "Bua ditumanosi tse tlhano, nngwe morago ga e nngwe.",
    sayAlphabet: "Bua tlhaka nngwe le nngwe go tloga ka A go ya go Z.",
    lettersLabel: "Ditlhaka tse di buiwang ka lentswe",
    previous: "E e fetileng",
    next: "E e latelang",
    position: (at, of) => `${at} mo go ${of}`,
    record: "Gatisa lentswe",
    stop: "Emisa",
    recording: "E a gatisa",
    listen: "Reetsa gape",
    micWhy: "Maekorofouno e gatisa moithuti fa a bala, gore a kgone go ireetsa gape. Kgatiso e sala mo founong e.",
    goOn: "Tswelela",
    micOff: "Maekorofouno e timilwe mo ECDcoding. E tshube mo dithulaganyong tsa founo gore o kgone go gatisa.",
    noRecording: "Go gatisa ga go ise go nne teng mo founong e.",
  },
  af: {
    lessons: "Lesse",
    lesson: "Les",
    account: "Rekening",
    language: "Taal",
    basics: "Leer die Basiese",
    missing: "Hierdie les is nie meer in die biblioteek nie. Gaan terug en kies 'n ander een.",
    numbersLabel: (from, to) => `Getalle ${from} tot ${to} om saam te tel`,
    rangeWord: "tot",
    grade: (short) => `Graad ${short}`,
    counts: {
      single: "tel in enkele eenhede",
      tens: "tel in tiene en eenhede",
      hundreds: "tel in honderde, tiene en eenhede",
    },
    numeracy: "Gesyferdheid",
    exploreAll: (ranges) => `Verken ${ranges.slice(0, -1).join(", ")}, en ${ranges[ranges.length - 1]}`,
    explores: (a, b) => `Verken ${a}, dan ${b}`,
    counting: "Telvaardighede",
    countingOn: "Aantel (Counting On)",
    countingOnBody: (ranges) => `Aantel van ${ranges}.`,
    assignments: "Opdragte",
    assignmentsBody: "Werk in volgorde daardeur.",
    assignment: (n) => `Opdrag ${n}`,
    task: { count: (range) => `Tel van ${range}`, all: (range) => `Tel Alles (Counting All) van ${range}` },
    insideCounting: "Aantel",
    insideCountingTasks: "Aantel en opdragte",
    literacy: "Geletterdheid",
    insideLiteracy: "Klinkers en die alfabet",
    sayIt: ["Sê dit", "Mondelinge oefening en herhaling van klinkers en die alfabet."],
    writeIt: ["Skryf dit", "Skryf en herhaling van klinkers en die alfabet."],
    constructivism: "Konstruktivisme",
    insideConstructivism: "Bou nuwe idees uit wat leerders reeds weet",
    constructivismPoints: [
      "(a) Gebruik die leerders se voorkennis om nuwe idees te bou.",
      "(b) Konstruktivisme deur Spel, waar leerders eksperimenteer met die voorwerpe rondom hulle.",
      "(c) Help leerders om kritiese denkers te word wat vaardig is in Wiskunde.",
      "(d) Vorm hul eie innerlike Wiskundige idees, wat lei tot konseptuele begrip en strategiese bevoegdheid.",
    ],
    vts: "Verbal Testing Space",
    insideVts: "Getalle en letters hardop",
    countAll: "Tel Alles",
    sayAloud: "Sê elke getal hardop en swiep dan na die volgende.",
    startAt: (start) => `Begin by ${start} en tel aan.`,
    countEvery: (from, to) => `Tel elke getal van ${from} tot ${to}.`,
    vowels: "Klinkers",
    alphabet: "Alfabet",
    sayLetter: "Sê elke letter hardop en swiep dan na die volgende.",
    sayVowels: "Sê die vyf klinkers, een na die ander.",
    sayAlphabet: "Sê elke letter van A tot Z.",
    lettersLabel: "Letters om hardop te sê",
    previous: "Vorige",
    next: "Volgende",
    position: (at, of) => `${at} van ${of}`,
    record: "Neem op",
    stop: "Stop",
    recording: "Neem tans op",
    listen: "Luister terug",
    micWhy: "Die mikrofoon neem die leerder op terwyl hulle tel, sodat hulle kan terugluister. Die opname bly op hierdie foon.",
    goOn: "Gaan voort",
    micOff: "Die mikrofoon is af vir ECDcoding. Skakel dit aan in die foon se instellings om op te neem.",
    noRecording: "Opname is nog nie op hierdie foon beskikbaar nie.",
  },
};

/** The screen words in a language. */
export function words(lang: Lang) {
  return copy[lang];
}

export const gradeIds = gradeFacts.map((grade) => grade.id);

/** The grades as they read in a language. */
export function gradesIn(lang: Lang): Grade[] {
  const c = copy[lang];
  return gradeFacts.map((grade) => ({
    ...grade,
    name: c.grade(grade.short),
    counts: c.counts[grade.units],
    explores: grade.vtsFirst ? c.exploreAll([grade.vtsFirst, ...grade.countingOn]) : c.explores(...grade.countingOn),
  }));
}

export const grades = gradesIn("en");

export function gradeLessons(grade: Grade, lang: Lang = "en"): Lesson[] {
  const c = copy[lang];
  const group = `${c.grade(grade.short)} · ${c.basics}`;
  const hasTasks = grade.assignments.length > 0;
  const parts: LessonPart[] = [{ title: c.countingOn, body: c.countingOnBody(grade.countingOn.join(", ")) }];
  if (hasTasks) {
    parts.push({
      title: c.assignments,
      body: c.assignmentsBody,
      parts: grade.assignments.map((task, index) => ({ title: c.assignment(index + 1), body: c.task[task.kind](task.range) })),
    });
  }
  const part = ([title, body]: [string, string]): LessonPart => ({ title, body });
  const counting: Lesson = {
    id: `${grade.id}-counting`,
    title: c.counting,
    inside: hasTasks ? c.insideCountingTasks : c.insideCounting,
    group,
    symbol: "number",
    android: "123",
    parts,
  };
  const literacy: Lesson = {
    id: `${grade.id}-literacy`,
    title: c.literacy,
    inside: c.insideLiteracy,
    group,
    symbol: "textformat.abc",
    android: "abc",
    // A grade also follows the Department's English workbooks, once they are added for it.
    parts: [part(c.sayIt), part(c.writeIt), ...englishParts(grade.id)],
  };
  const constructivism: Lesson = {
    id: `${grade.id}-constructivism`,
    title: c.constructivism,
    inside: c.insideConstructivism,
    group,
    symbol: "lightbulb",
    android: "lightbulb",
    // The screen's title already names it, so the points stand without a second heading.
    parts: [{ title: "", body: c.constructivismPoints.join("\n\n") }],
  };
  const vts: Lesson = {
    id: `${grade.id}-vts`,
    title: c.vts,
    inside: c.insideVts,
    group,
    symbol: "waveform",
    android: "graphic_eq",
    parts: [],
    vtsGrade: grade.id,
  };
  // The same three as the website's ECD AI grade lists, then the Verbal Testing Space.
  return [counting, literacy, constructivism, vts];
}

export function findLesson(id: string, lang: Lang = "en"): Lesson | undefined {
  for (const grade of gradesIn(lang)) {
    const lesson = gradeLessons(grade, lang).find((entry) => entry.id === id);
    if (lesson) return lesson;
  }
  return undefined;
}

export type CountSet = { key: string; label: string; numbers: number[] };

function span(range: string): number[] {
  const [from, to] = range.split("–").map((end) => Number(end.trim())) as [number, number];
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

/** What a grade counts aloud in the Verbal Testing Space: Counting All first (Grade R: 1 – 10, then 1 – 30), then its Counting On ranges (Grade R: 10 – 30). */
export function vtsSets(grade: Grade): { all: CountSet[]; on: CountSet[] } {
  const set = (range: string): CountSet => ({ key: range, label: range, numbers: span(range) });
  const all = grade.vtsAll ?? [`${grade.from} – ${grade.to}`];
  const on = grade.vtsOn ?? grade.countingOn;
  return { all: all.map(set), on: on.map(set) };
}

/** What a learner says aloud under Literacy in the Verbal Testing Space, the same in every grade. */
export const vtsLetters = {
  // Vowels are shown as they are naturally written, in small letters.
  vowels: ["a", "e", "i", "o", "u"],
  alphabet: Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index)),
};
