// English on the website: the workbooks' themes, with our own on-screen activities for each page of a theme.
import { englishBooks, englishBooksFor, englishTitle, type EnglishBook, type EnglishTheme } from "../../expo/lib/english";

export { englishBooks, englishBooksFor, englishTitle };
export type { EnglishBook, EnglishTheme };

export type EnglishIcon =
  | "cake" | "music" | "book" | "friends" | "ball" | "blocks" | "sing"
  | "circle" | "bee" | "one" | "apple" | "orange" | "carrot" | "sandwich" | "banana" | "salad";

export type Choice = { key: string; label: string; say: string; swatch?: string; icon?: EnglishIcon };
export type CountBox = { key: string; label: string; icon: EnglishIcon; count: number };
export type MatchItem = { key: string; label: string; icon: EnglishIcon };

type Base = { id: string; ref: string; title: string; instruction: string };
export type EnglishActivity =
  | (Base & { kind: "choose"; many?: boolean; talk?: boolean; groups: { heading?: string; choices: Choice[] }[] })
  | (Base & { kind: "draw"; guide?: "path" | "one" })
  | (Base & { kind: "match"; items: MatchItem[] })
  | (Base & { kind: "count"; target: number; boxes: CountBox[] });

const ages = ["three", "four", "five", "six"];

const aboutMe: EnglishActivity[] = [
  {
    id: "i-am", ref: "1", kind: "choose", title: "I am a…", instruction: "Tap the word that is true for you, then say the sentence.",
    groups: [{ choices: [
      { key: "girl", label: "girl", say: "I am a girl." },
      { key: "boy", label: "boy", say: "I am a boy." },
    ] }],
  },
  { id: "draw-me", ref: "1.1", kind: "draw", title: "This is me", instruction: "Draw a picture of yourself." },
  {
    id: "age", ref: "1.2", kind: "choose", title: "How old are you?", instruction: "Tap the cake with your number of candles.",
    groups: [{ choices: ages.map((word, index) => ({ key: word, label: String(index + 3), say: `I am ${word} years old.`, icon: "cake" as const })) }],
  },
  { id: "path", ref: "1.3", kind: "draw", guide: "path", title: "Follow the path", instruction: "Trace the path with your finger, from the top to the bottom." },
  {
    id: "colours", ref: "1.4", kind: "choose", title: "My eyes and my hair", instruction: "Tap the colour of your eyes and the colour of your hair.",
    groups: [
      { heading: "The colour of my eyes", choices: [
        { key: "eyes-brown", label: "brown", say: "My eyes are brown.", swatch: "#6b3f1d" },
        { key: "eyes-dark", label: "dark brown", say: "My eyes are dark brown.", swatch: "#2e1a0f" },
        { key: "eyes-blue", label: "blue", say: "My eyes are blue.", swatch: "#4a90c2" },
        { key: "eyes-green", label: "green", say: "My eyes are green.", swatch: "#5f8f3a" },
        { key: "eyes-hazel", label: "hazel", say: "My eyes are hazel.", swatch: "#9a6a2f" },
      ] },
      { heading: "The colour of my hair", choices: [
        { key: "hair-black", label: "black", say: "My hair is black.", swatch: "#1a1a1a" },
        { key: "hair-dark", label: "dark brown", say: "My hair is dark brown.", swatch: "#3a2212" },
        { key: "hair-brown", label: "brown", say: "My hair is brown.", swatch: "#8a5a2b" },
        { key: "hair-blonde", label: "blonde", say: "My hair is blonde.", swatch: "#f2e08a" },
        { key: "hair-red", label: "red", say: "My hair is red.", swatch: "#c2401f" },
      ] },
    ],
  },
  { id: "draw-face", ref: "1.5", kind: "draw", title: "My face", instruction: "Draw your face." },
  {
    id: "like", ref: "1.6", kind: "choose", many: true, talk: true, title: "What I like to do", instruction: "Tap the things you like to do, then say what you like.",
    groups: [{ choices: [
      { key: "dance", label: "dancing", say: "I like dancing.", icon: "music" },
      { key: "read", label: "reading", say: "I like reading.", icon: "book" },
      { key: "friends", label: "playing with friends", say: "I like playing with friends.", icon: "friends" },
      { key: "ball", label: "playing ball", say: "I like playing ball.", icon: "ball" },
      { key: "blocks", label: "building with blocks", say: "I like building with blocks.", icon: "blocks" },
      { key: "sing", label: "singing", say: "I like singing.", icon: "sing" },
    ] }],
  },
  {
    id: "match", ref: "1.7", kind: "match", title: "Let's match", instruction: "Tap a picture on the left, then tap the same picture on the right.",
    items: [
      { key: "circle", label: "red circle", icon: "circle" },
      { key: "ball", label: "ball", icon: "ball" },
      { key: "bee", label: "bee", icon: "bee" },
      { key: "one", label: "number 1", icon: "one" },
      { key: "apple", label: "apple", icon: "apple" },
      { key: "cake", label: "cake", icon: "cake" },
    ],
  },
  {
    id: "only-one", ref: "1.8", kind: "count", target: 1, title: "Only 1", instruction: "Tap every box that has only 1 thing in it.",
    boxes: [
      { key: "apple", label: "apple", icon: "apple", count: 1 },
      { key: "orange", label: "orange", icon: "orange", count: 1 },
      { key: "carrots", label: "carrots", icon: "carrot", count: 2 },
      { key: "sandwiches", label: "sandwiches", icon: "sandwich", count: 2 },
      { key: "bananas", label: "bananas", icon: "banana", count: 3 },
      { key: "salad", label: "bowl of salad", icon: "salad", count: 1 },
    ],
  },
  { id: "trace-one", ref: "1.8", kind: "draw", guide: "one", title: "Trace 1", instruction: "Trace the number 1 with your finger, from the top down." },
];

const activities: Record<string, EnglishActivity[]> = { "about-me": aboutMe };

/** A theme's on-screen activities, in the workbook's page order; empty until the theme is built. */
export function englishActivities(themeId: string): EnglishActivity[] {
  return activities[themeId] ?? [];
}

/** The boxes a learner must tap: those holding exactly the target number of things. */
export function boxesWith(boxes: CountBox[], target: number): string[] {
  return boxes.filter((box) => box.count === target).map((box) => box.key);
}

/** True once the learner has tapped every right box and no wrong one. */
export function countSolved(boxes: CountBox[], target: number, picked: string[]): boolean {
  const right = boxesWith(boxes, target);
  return right.length === picked.length && right.every((key) => picked.includes(key));
}

/** The right-hand column of a matching activity: the same pictures in a different, fixed order. */
export function matchColumn(items: MatchItem[]): MatchItem[] {
  const half = Math.ceil(items.length / 2);
  return [...items.slice(half), ...items.slice(0, half)].reverse();
}
