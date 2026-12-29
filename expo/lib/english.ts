/** English for each grade, from the Department of Basic Education's workbooks. The books are in English, so their theme names stay in English in every app language. */
export type EnglishTheme = { id: string; number: number; title: string; page: number };
export type EnglishGrade = "r" | "1" | "2" | "3";
export type EnglishBook = { id: string; grade: EnglishGrade; book: string; term: string; themes: EnglishTheme[] };

export const englishTitle = "English";

export const englishBooks: EnglishBook[] = [
  {
    id: "book-1",
    grade: "r",
    book: "Book 1",
    term: "Term 1",
    themes: [
      { id: "about-me", number: 1, title: "About Me", page: 2 },
      { id: "my-body", number: 2, title: "My body", page: 12 },
      { id: "my-classroom", number: 3, title: "My classroom", page: 24 },
      { id: "healthy-living", number: 4, title: "Healthy living", page: 32 },
      { id: "friends", number: 5, title: "Friends", page: 42 },
    ],
  },
  {
    id: "book-2",
    grade: "r",
    book: "Book 2",
    term: "Term 2",
    themes: [
      { id: "senses", number: 1, title: "Senses", page: 2 },
      { id: "my-family", number: 2, title: "My family", page: 10 },
      { id: "my-home", number: 3, title: "My home", page: 20 },
      { id: "safety", number: 4, title: "Safety", page: 30 },
      { id: "seasons-and-the-weather", number: 5, title: "Seasons and the weather", page: 44 },
    ],
  },
  {
    // English Home Language, Grade 1: 64 worksheets, 16 to a theme.
    id: "grade-1-book-1",
    grade: "1",
    book: "Book 1",
    term: "Terms 1 & 2",
    themes: [
      { id: "g1-school", number: 1, title: "School", page: 2 },
      { id: "g1-playing-together", number: 2, title: "Playing together", page: 34 },
      { id: "g1-after-school", number: 3, title: "After school", page: 66 },
      { id: "g1-my-family", number: 4, title: "My family", page: 98 },
    ],
  },
];

/** The workbooks a grade learns English from; none until that grade's book is added. */
export function englishBooksFor(grade: EnglishGrade): EnglishBook[] {
  return englishBooks.filter((book) => book.grade === grade);
}

/** Each book's themes as one lesson part, for the screens that list a lesson's parts. */
export function englishParts(grade: EnglishGrade) {
  return englishBooksFor(grade).map((book) => ({
    title: `${englishTitle} · ${book.book}, ${book.term}`,
    body: book.themes.map((theme) => `${theme.number}. ${theme.title}`).join("\n"),
  }));
}
