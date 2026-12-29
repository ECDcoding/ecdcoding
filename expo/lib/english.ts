/** Grade R English, from the Department of Basic Education's workbook (Book 1, Term 1). The book is in English, so its theme names stay in English in every app language. */
export type EnglishTheme = { id: string; number: number; title: string; page: number };

export const englishBook = { title: "English", book: "Book 1", term: "Term 1" };

export const englishThemes: EnglishTheme[] = [
  { id: "about-me", number: 1, title: "About Me", page: 2 },
  { id: "my-body", number: 2, title: "My body", page: 12 },
  { id: "my-classroom", number: 3, title: "My classroom", page: 24 },
  { id: "healthy-living", number: 4, title: "Healthy living", page: 32 },
  { id: "friends", number: 5, title: "Friends", page: 42 },
];

/** The themes as one lesson part, for the screens that list a lesson's parts. */
export const englishPart = {
  title: `${englishBook.title} · ${englishBook.book}, ${englishBook.term}`,
  body: englishThemes.map((theme) => `${theme.number}. ${theme.title}`).join("\n"),
};
