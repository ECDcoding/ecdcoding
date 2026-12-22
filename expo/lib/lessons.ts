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
  exploresNext: (a: string, b: string) => string;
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
  lifeSkills: string;
  insideLifeSkills: string;
  lifeSkillsBody: string;
  tech: string;
  insideTech: string;
  coding: [string, string];
  ai: [string, string];
  crypto: [string, string];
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
    exploresNext: (a, b) => `Then explores ${a} and ${b}`,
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
    lifeSkills: "Life Skills",
    insideLifeSkills: "Performing arts, music and sport",
    lifeSkillsBody: "Performing arts, making music and sports fields.",
    tech: "Tech Skills",
    insideTech: "Coding, AI and Cryptography",
    coding: [
      "Coding",
      "Writing step-by-step instructions a computer can follow, using blocks in Scratch or Blockly.\n\nThe most effective way to develop the mental models and fluency to become skilled human programmers.",
    ],
    ai: ["AI", "How computers learn from examples, and how learners can ask an AI useful questions and check its answers."],
    crypto: [
      "Cryptography",
      "Learners explore (a) Decoding in Alphabets from Number, and (b) Decoding in Numbers from Alphabets.\n\nHere we provide a relationship that numbers have with letters and vice versa, and the long term goal is to enable learners to be able to perform encryption of sensitive information through cryptography and creating one time passwords (OTPs).",
    ],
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
    exploresNext: (a, b) => `Morago o sekaseka ${a} le ${b}`,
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
    lifeSkills: "Dikgono tsa Botshelo",
    insideLifeSkills: "Botaki jwa go diragatsa, mmino le metshameko",
    lifeSkillsBody: "Botaki jwa go diragatsa, go dira mmino le mabala a metshameko.",
    tech: "Dikgono tsa Thekenoloji",
    insideTech: "Go Khouta, AI le Cryptography",
    coding: [
      "Go Khouta (Coding)",
      "Go kwala ditaelo tsa kgato ka kgato tse khomphiutha e ka di latelang, go dirisiwa dibloke mo Scratch kgotsa Blockly.\n\nTsela e e nonofileng go gaisa ya go aga dikakanyo le thelelo ya go nna badiri ba mananeo ba ba nang le bokgoni.",
    ],
    ai: ["AI", "Kafa dikhomphiutha di ithutang ka teng go tswa mo dikaong, le kafa baithuti ba ka botsang AI dipotso tse di mosola le go tlhola dikarabo tsa yona."],
    crypto: [
      "Cryptography",
      "Baithuti ba sekaseka (a) go ranola Dialefabete go tswa mo Dipalong, le (b) go ranola Dipalo go tswa mo Dialefabeteng.\n\nFano re bontsha kamano e dipalo di nang le yona le ditlhaka, le ditlhaka le dipalo; maikaelelo a paka e telele ke go kgontsha baithuti go sireletsa tshedimosetso e e masisi ka cryptography le go dira diphasewete tsa nako e le nngwe (OTPs).",
    ],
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
    exploresNext: (a, b) => `Verken daarna ${a} en ${b}`,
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
    lifeSkills: "Lewensvaardighede",
    insideLifeSkills: "Uitvoerende kunste, musiek en sport",
    lifeSkillsBody: "Uitvoerende kunste, musiek maak en sportvelde.",
    tech: "Tegnologievaardighede",
    insideTech: "Kodering, KI en Kriptografie",
    coding: [
      "Kodering",
      "Om stap-vir-stap-instruksies te skryf wat 'n rekenaar kan volg, met blokke in Scratch of Blockly.\n\nDie doeltreffendste manier om die denkmodelle en vlotheid te ontwikkel om vaardige menslike programmeerders te word.",
    ],
    ai: ["KI (AI)", "Hoe rekenaars uit voorbeelde leer, en hoe leerders nuttige vrae aan 'n KI kan stel en die antwoorde kan nagaan."],
    crypto: [
      "Kriptografie",
      "Leerders verken (a) Dekodering in Alfabetletters vanaf Getalle, en (b) Dekodering in Getalle vanaf Alfabetletters.\n\nHier wys ons die verband wat getalle met letters het en omgekeerd; die langtermyndoel is om leerders in staat te stel om sensitiewe inligting deur kriptografie te enkripteer en eenmalige wagwoorde (OTP's) te skep.",
    ],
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
    explores: (grade.id === "r" ? c.exploresNext : c.explores)(...grade.countingOn),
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
    parts: [part(c.sayIt), part(c.writeIt)],
  };
  const lifeSkills: Lesson = {
    id: `${grade.id}-life-skills`,
    title: c.lifeSkills,
    inside: c.insideLifeSkills,
    group,
    symbol: "figure.run",
    android: "directions_run",
    parts: [{ title: c.lifeSkills, body: c.lifeSkillsBody }],
  };
  const tech: Lesson = {
    id: `${grade.id}-tech-skills`,
    title: c.tech,
    inside: c.insideTech,
    group,
    symbol: "chevron.left.forwardslash.chevron.right",
    android: "code",
    parts: [part(c.coding), part(c.ai), part(c.crypto)],
  };
  return grade.id === "r" ? [counting, lifeSkills, tech] : [counting, literacy, lifeSkills, tech];
}

export function findLesson(id: string, lang: Lang = "en"): Lesson | undefined {
  for (const grade of gradesIn(lang)) {
    const lesson = gradeLessons(grade, lang).find((entry) => entry.id === id);
    if (lesson) return lesson;
  }
  return undefined;
}
