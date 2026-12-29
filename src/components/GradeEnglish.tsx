import { useEffect, useRef, useState, type ComponentType, type PointerEvent as ReactPointerEvent } from "react";
import {
  Apple, Banana, Blocks, BookOpen, Bug, Cake, Carrot, Check, Circle, Citrus, Eraser, Mic, Music, Printer, Salad, Sandwich,
  Users, Volleyball, Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { VoiceRecorder } from "@/components/GradeCounting";
import workbook1 from "@/assets/english-grade-r-book-1.pdf.asset.json";
import workbook2 from "@/assets/english-grade-r-book-2.pdf.asset.json";
import workbookGrade1 from "@/assets/english-grade-1-book-1.pdf.asset.json";
import {
  boxesWith, countSolved, englishActivities, englishBooksFor, englishTitle, matchColumn,
  type Choice, type EnglishActivity, type EnglishBook, type EnglishIcon,
} from "@/lib/english";
import { gradeOf, type GradeId } from "@/lib/grade";

const workbooks: Record<string, { url: string }> = { "book-1": workbook1, "book-2": workbook2, "grade-1-book-1": workbookGrade1 };

type IconProps = { className?: string };
const icons: Record<Exclude<EnglishIcon, "one">, { icon: ComponentType<IconProps>; tone: string }> = {
  cake: { icon: Cake, tone: "text-pink-500" },
  music: { icon: Music, tone: "text-purple-500" },
  book: { icon: BookOpen, tone: "text-sky-600" },
  friends: { icon: Users, tone: "text-orange-500" },
  ball: { icon: Volleyball, tone: "text-blue-600" },
  blocks: { icon: Blocks, tone: "text-emerald-600" },
  sing: { icon: Mic, tone: "text-rose-500" },
  circle: { icon: Circle, tone: "fill-red-500 text-red-500" },
  bee: { icon: Bug, tone: "text-yellow-600" },
  apple: { icon: Apple, tone: "text-green-600" },
  orange: { icon: Citrus, tone: "text-orange-500" },
  carrot: { icon: Carrot, tone: "text-orange-600" },
  sandwich: { icon: Sandwich, tone: "text-amber-700" },
  banana: { icon: Banana, tone: "text-yellow-500" },
  salad: { icon: Salad, tone: "text-green-700" },
};

function Picture({ name, className = "h-10 w-10" }: { name: EnglishIcon; className?: string }) {
  if (name === "one") return <span aria-hidden className="text-4xl font-bold leading-none text-blue-600">1</span>;
  const { icon: Icon, tone } = icons[name];
  return <Icon aria-hidden className={`${className} ${tone}`} />;
}

/** Reads a sentence aloud with the browser's own voice. */
function speak(text: string) {
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-ZA";
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  } catch {
    // No voice on this device: the words are still on the screen.
  }
}

const done = "rounded-xl bg-lime-100 p-3 text-center text-lg font-bold text-lime-900";

function ChooseActivity({ activity }: { activity: Extract<EnglishActivity, { kind: "choose" }> }) {
  const [picked, setPicked] = useState<Record<number, string[]>>({});
  const pick = (group: number, choice: Choice) => {
    setPicked((before) => {
      const current = before[group] ?? [];
      const next = activity.many
        ? current.includes(choice.key) ? current.filter((key) => key !== choice.key) : [...current, choice.key]
        : [choice.key];
      return { ...before, [group]: next };
    });
    speak(choice.say);
  };
  return (
    <div className="space-y-4">
      {activity.groups.map((group, index) => {
        const chosen = group.choices.filter((choice) => (picked[index] ?? []).includes(choice.key));
        return (
          <section key={group.heading ?? index} className="space-y-2">
            {group.heading && <h4 className="text-base font-bold">{group.heading}</h4>}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {group.choices.map((choice) => {
                const on = chosen.includes(choice);
                return (
                  <button
                    key={choice.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pick(index, choice)}
                    className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center text-lg font-bold ${
                      on ? "border-lime-500 bg-lime-100 text-black" : "border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    {choice.swatch && <span aria-hidden className="h-10 w-10 rounded-full border border-black/20" style={{ backgroundColor: choice.swatch }} />}
                    {choice.icon && <Picture name={choice.icon} />}
                    <span className={choice.swatch || choice.icon ? "" : "text-3xl"}>{choice.label}</span>
                  </button>
                );
              })}
            </div>
            {chosen.length > 0 && (
              <p className={done} data-testid="english-sentence">{chosen.map((choice) => choice.say).join(" ")}</p>
            )}
          </section>
        );
      })}
      {activity.talk && <VoiceRecorder label="Record what I like to do" hint="Press the microphone and say what you like to do." />}
    </div>
  );
}

const crayons = ["#111827", "#dc2626", "#2563eb", "#16a34a", "#f59e0b", "#8b4513"];

function DrawActivity({ activity }: { activity: Extract<EnglishActivity, { kind: "draw" }> }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [colour, setColour] = useState(crayons[0] ?? "#111827");

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    element.width = element.clientWidth;
    element.height = element.clientHeight;
  }, []);

  const point = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const begin = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    const { x, y } = point(event);
    context.strokeStyle = colour;
    context.lineWidth = 6;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(x, y);
  };
  const move = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const context = event.currentTarget.getContext("2d");
    const { x, y } = point(event);
    context?.lineTo(x, y);
    context?.stroke();
  };
  const clear = () => {
    const element = canvas.current;
    element?.getContext("2d")?.clearRect(0, 0, element.width, element.height);
  };

  return (
    <div className="space-y-3">
      <div className="relative h-72 overflow-hidden rounded-2xl border-2 border-border bg-white">
        {activity.guide && (
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path
              d={activity.guide === "one" ? "M50 12 L50 88" : "M22 10 C 70 30, 10 60, 78 90"}
              fill="none"
              stroke="#9ca3af"
              strokeWidth={activity.guide === "one" ? 5 : 3}
              strokeDasharray="4 4"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
        <canvas
          ref={canvas}
          aria-label={`${activity.title} drawing space`}
          className="absolute inset-0 h-full w-full touch-none"
          onPointerDown={begin}
          onPointerMove={move}
          onPointerUp={() => { drawing.current = false; }}
          onPointerCancel={() => { drawing.current = false; }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {crayons.map((crayon) => (
          <button
            key={crayon}
            type="button"
            aria-label={`Crayon ${crayon}`}
            aria-pressed={crayon === colour}
            onClick={() => setColour(crayon)}
            className={`h-11 w-11 rounded-full border-2 ${crayon === colour ? "border-lime-500 ring-3 ring-lime-300" : "border-black/20"}`}
            style={{ backgroundColor: crayon }}
          />
        ))}
        <Button variant="outline" className="ml-auto" onClick={clear}>
          <Eraser className="mr-2 h-4 w-4" /> Start again
        </Button>
      </div>
    </div>
  );
}

function MatchActivity({ activity }: { activity: Extract<EnglishActivity, { kind: "match" }> }) {
  const [held, setHeld] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [miss, setMiss] = useState(false);
  const right = matchColumn(activity.items);
  const tapRight = (key: string) => {
    if (!held) return;
    if (held === key) {
      setMatched((before) => [...before, key]);
      setMiss(false);
      speak(activity.items.find((item) => item.key === key)?.label ?? "");
    } else {
      setMiss(true);
    }
    setHeld(null);
  };
  const cell = (on: boolean, solved: boolean) =>
    `flex min-h-16 items-center justify-center rounded-xl border-2 ${
      solved ? "border-lime-500 bg-lime-100" : on ? "border-orange-500 bg-orange-100" : "border-border bg-background hover:bg-muted"
    }`;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-x-10 gap-y-2">
        <div className="space-y-2">
          {activity.items.map((item) => (
            <button key={item.key} type="button" aria-label={`Left ${item.label}`} aria-pressed={held === item.key}
              disabled={matched.includes(item.key)} onClick={() => { setHeld(item.key); setMiss(false); }}
              className={`w-full ${cell(held === item.key, matched.includes(item.key))}`}>
              <Picture name={item.icon} />
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {right.map((item) => (
            <button key={item.key} type="button" aria-label={`Right ${item.label}`}
              disabled={matched.includes(item.key)} onClick={() => tapRight(item.key)}
              className={`w-full ${cell(false, matched.includes(item.key))}`}>
              <Picture name={item.icon} />
            </button>
          ))}
        </div>
      </div>
      <p role="status" className={matched.length === activity.items.length ? done : "text-center text-base text-muted-foreground"}>
        {matched.length === activity.items.length
          ? "Well done! You matched them all."
          : miss ? "Not the same. Try again." : `${matched.length} of ${activity.items.length} matched`}
      </p>
    </div>
  );
}

function CountActivity({ activity }: { activity: Extract<EnglishActivity, { kind: "count" }> }) {
  const [picked, setPicked] = useState<string[]>([]);
  const solved = countSolved(activity.boxes, activity.target, picked);
  const right = boxesWith(activity.boxes, activity.target);
  const wrong = picked.some((key) => !right.includes(key));
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {activity.boxes.map((box) => {
          const on = picked.includes(box.key);
          return (
            <button
              key={box.key}
              type="button"
              aria-pressed={on}
              aria-label={`${box.count} ${box.label}`}
              onClick={() => setPicked((before) => (on ? before.filter((key) => key !== box.key) : [...before, box.key]))}
              className={`relative flex min-h-24 flex-wrap items-center justify-center gap-1 rounded-2xl border-2 p-2 ${
                on ? (box.count === activity.target ? "border-lime-500 bg-lime-100" : "border-red-500 bg-red-50") : "border-border bg-background hover:bg-muted"
              }`}
            >
              {Array.from({ length: box.count }, (_, index) => <Picture key={index} name={box.icon} className="h-9 w-9" />)}
              {on && box.count === activity.target && <Check aria-hidden className="absolute right-1 top-1 h-5 w-5 text-lime-700" />}
            </button>
          );
        })}
      </div>
      <p role="status" className={solved ? done : "text-center text-base text-muted-foreground"}>
        {solved
          ? "Well done! Those boxes have only 1."
          : wrong ? "A red box has more than 1. Tap it again to take it away." : `${picked.length} of ${right.length} found`}
      </p>
    </div>
  );
}

function ActivityBody({ activity }: { activity: EnglishActivity }) {
  if (activity.kind === "choose") return <ChooseActivity activity={activity} />;
  if (activity.kind === "draw") return <DrawActivity activity={activity} />;
  if (activity.kind === "match") return <MatchActivity activity={activity} />;
  return <CountActivity activity={activity} />;
}

/** Literacy → English: the chosen grade's workbook themes as on-screen activities, with the workbook itself one click away. */
export function GradeEnglishDialog({ grade, open, onOpenChange }: { grade: GradeId; open: boolean; onOpenChange: (open: boolean) => void }) {
  const books = englishBooksFor(grade);
  const [bookId, setBookId] = useState("");
  const book = books.find((entry) => entry.id === bookId) ?? books[0];
  if (!book) return null;
  return <EnglishBookView key={book.id} grade={grade} books={books} book={book} onPickBook={setBookId} open={open} onOpenChange={onOpenChange} />;
}

function EnglishBookView({
  grade, books, book, onPickBook, open, onOpenChange,
}: {
  grade: GradeId;
  books: EnglishBook[];
  book: EnglishBook;
  onPickBook: (id: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [chosenTheme, setThemeId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  // A book opens on its first theme that has activities.
  const themeId = chosenTheme ?? book.themes.find((theme) => englishActivities(theme.id).length > 0)?.id ?? "";
  const activities = englishActivities(themeId);
  const workbook = workbooks[book.id];
  const activity = activities[index];

  useEffect(() => { if (!open) window.speechSynthesis?.cancel(); }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl">{englishTitle}</DialogTitle>
          <DialogDescription>{gradeOf(grade).name} · Literacy · {book.book}, {book.term}</DialogDescription>
        </DialogHeader>

        <div className="min-w-0 space-y-4">
          {books.length > 1 && (
          <div role="tablist" aria-label="Workbooks" className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
            {books.map((entry) => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={entry.id === book.id}
                onClick={() => onPickBook(entry.id)}
                className={`min-h-11 rounded-lg px-2 text-sm font-bold ${
                  entry.id === book.id ? "bg-lime-500 text-black" : "text-foreground hover:bg-background/60"
                }`}
              >
                {entry.book} · {entry.term}
              </button>
            ))}
          </div>
          )}

          <div className="flex flex-wrap gap-2" role="group" aria-label="Themes">
            {book.themes.map((theme) => {
              const ready = englishActivities(theme.id).length > 0;
              return (
                <button
                  key={theme.id}
                  type="button"
                  disabled={!ready}
                  aria-pressed={theme.id === themeId}
                  onClick={() => { setThemeId(theme.id); setIndex(0); }}
                  className={`min-h-11 rounded-lg border px-3 text-sm font-bold ${
                    theme.id === themeId
                      ? "border-orange-500 bg-orange-500 text-white"
                      : ready ? "border-border text-foreground hover:bg-muted" : "border-dashed border-border text-muted-foreground"
                  }`}
                >
                  {theme.number}. {theme.title}{ready ? "" : " (coming soon)"}
                </button>
              );
            })}
          </div>

          {activity && (
            <>
              <div className="rounded-2xl bg-[#395B50] p-4 text-white">
                <p className="text-sm font-bold text-lime-300">Activity {activity.ref}</p>
                <h3 className="text-2xl font-bold" data-testid="english-activity-title">{activity.title}</h3>
                <div className="mt-2 flex items-start gap-3">
                  <p className="flex-1 text-lg">{activity.instruction}</p>
                  <Button
                    size="icon"
                    aria-label="Hear the instruction"
                    className="shrink-0 bg-lime-500 text-black hover:bg-lime-400"
                    onClick={() => speak(activity.instruction)}
                  >
                    <Volume2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <ActivityBody key={activity.id} activity={activity} />

              <div className="flex items-center gap-3">
                <Button variant="outline" className="flex-1" disabled={index === 0} onClick={() => setIndex(index - 1)}>
                  Previous
                </Button>
                <span className="min-w-20 text-center text-sm text-muted-foreground tabular-nums" data-testid="english-position">
                  {index + 1} of {activities.length}
                </span>
                <Button
                  className="flex-1 bg-lime-500 font-bold text-black hover:bg-lime-400"
                  disabled={index >= activities.length - 1}
                  onClick={() => setIndex(index + 1)}
                >
                  Next
                </Button>
              </div>
            </>
          )}

          <div className="rounded-xl border border-border bg-muted/40 p-3 text-base">
            <p>
              {activity
                ? "These activities follow the Department of Basic Education's English workbook. Open the workbook to print the pages for crayons, scissors and stickers."
                : `The on-screen activities for ${book.book} are coming soon. Until then, open the workbook to read and print its pages.`}
            </p>
            {workbook && (
              <Button asChild variant="outline" className="mt-2">
                <a href={workbook.url} target="_blank" rel="noreferrer">
                  <Printer className="mr-2 h-4 w-4" /> Open {book.book}
                </a>
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
