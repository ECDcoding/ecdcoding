import type { ReactNode } from "react";
import { BookOpen, ChevronDown, Hash, Lightbulb, Mic, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { englishBooksFor } from "@/lib/english";
import { gradeOf, webBasicsLessons, webGrades, type CountingMode, type GradeId, type WebLesson } from "@/lib/grade";

function LessonIcon({ lesson }: { lesson: WebLesson }) {
  const className = "mr-2 h-4 w-4";
  if (lesson.vtsGrade) return <Mic className={className} />;
  if (lesson.id.endsWith("-counting")) return <Hash className={className} />;
  if (lesson.id.endsWith("-literacy")) return <Type className={className} />;
  return <Lightbulb className={className} />;
}

/** CAPS Lessons → Learning the Basics: the chosen grade's Numeracy and Literacy. */
/** Numeracy's planned sections; the entries without a screen yet show a "Coming soon" note. */
const numeracyPatterns = ["Space & Shapes", "Time", "Volume", "Number"];
const numeracySymbols = ["Addition", "Subtraction", "Multiplication", "Division"];
const numeracyCounting: { mode: CountingMode; label: string }[] = [
  { mode: "all", label: "Counting All" },
  { mode: "on", label: "Counting On" },
  { mode: "back", label: "Counting Backwards" },
];

export function GradeBasicsSubmenu({
  grade,
  onOpenLesson,
  onOpenVts,
  onOpenCounting,
  onOpenShapes,
  onComingSoon,
  onOpenEnglish,
}: {
  grade: GradeId;
  onOpenEnglish: () => void;
  onOpenLesson: (lesson: WebLesson) => void;
  onOpenVts: () => void;
  onOpenCounting: (mode: CountingMode) => void;
  onOpenShapes: () => void;
  onComingSoon: (title: string) => void;
}) {
  const section = (title: string, items: ReactNode) => (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>{title}</DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent className="w-56 bg-background z-50">{items}</DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  );
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <BookOpen className="mr-2 h-4 w-4" /> Learning the Basics
      </DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent className="w-64 bg-background z-50">
          {webBasicsLessons(grade).map((lesson) =>
            lesson.id.endsWith("-counting") ? (
              <DropdownMenuSub key={lesson.id}>
                <DropdownMenuSubTrigger>
                  <LessonIcon lesson={lesson} /> {lesson.title}
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent className="w-56 bg-background z-50">
                    {section(
                      "Counting",
                      numeracyCounting.map(({ mode, label }) => (
                        <DropdownMenuItem key={mode} onClick={() => onOpenCounting(mode)}>
                          {label}
                        </DropdownMenuItem>
                      )),
                    )}
                    {section(
                      "Patterns",
                      numeracyPatterns.map((name) => (
                        <DropdownMenuItem key={name} onClick={() => (name === "Space & Shapes" ? onOpenShapes() : onComingSoon(name))}>
                          {name}
                        </DropdownMenuItem>
                      )),
                    )}
                    {section(
                      "Symbols",
                      numeracySymbols.map((name) => (
                        <DropdownMenuItem key={name} onClick={() => onComingSoon(name)}>
                          {name}
                        </DropdownMenuItem>
                      )),
                    )}
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
            ) : lesson.id.endsWith("-literacy") && englishBooksFor(grade).length > 0 ? (
              // Literacy also holds the English workbook lesson, for the grades that have one.
              <DropdownMenuSub key={lesson.id}>
                <DropdownMenuSubTrigger>
                  <LessonIcon lesson={lesson} /> {lesson.title}
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent className="w-56 bg-background z-50">
                    <DropdownMenuItem onClick={onOpenEnglish}>English</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onOpenLesson(lesson)}>{lesson.inside}</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
            ) : (
              <DropdownMenuItem key={lesson.id} onClick={() => (lesson.vtsGrade ? onOpenVts() : onOpenLesson(lesson))}>
                <LessonIcon lesson={lesson} /> {lesson.title}
              </DropdownMenuItem>
            ),
          )}
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  );
}

/** One grade lesson, read in a window over the workspace. */
export function GradeLessonDialog({ lesson, onClose }: { lesson: WebLesson | null; onClose: () => void }) {
  return (
    <Dialog open={lesson !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        {lesson && (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl">{lesson.title}</DialogTitle>
              <DialogDescription>{lesson.group}</DialogDescription>
            </DialogHeader>
            <div className="space-y-5 text-base text-foreground">
              {lesson.intro && <p className="font-medium">{lesson.intro}</p>}
              {lesson.parts.map((part, index) => (
                <section key={part.title || index} className="space-y-2">
                  {part.title && <h3 className="text-lg font-semibold">{part.title}</h3>}
                  <p className="whitespace-pre-line">{part.body}</p>
                  {part.parts && (
                    <ol className="space-y-2">
                      {part.parts.map((step) => (
                        <li key={step.title} className="rounded-lg border border-border bg-muted/40 p-3">
                          <span className="block text-sm font-semibold text-muted-foreground">{step.title}</span>
                          {step.body}
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              ))}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Choosing a grade after CAPS Lessons, or changing it inside the workspace. */
export function GradePickerDialog({
  open,
  onOpenChange,
  current,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  current?: GradeId;
  onPick: (grade: GradeId) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">Choose a grade</DialogTitle>
          <DialogDescription className="text-center">
            The lessons you see will follow the grade you pick. You can change it later.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 pt-2">
          {webGrades.map((grade) => (
            <Button
              key={grade.id}
              size="lg"
              aria-pressed={current === grade.id}
              className={`h-auto flex-col gap-1 rounded-2xl py-4 font-bold text-white ${
                current === grade.id ? "bg-orange-600 ring-3 ring-orange-300" : "bg-orange-500 hover:bg-orange-600"
              }`}
              onClick={() => onPick(grade.id)}
            >
              <span className="text-lg">{grade.name}</span>
              <span className="text-xs font-normal whitespace-normal">Numbers {grade.range}</span>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** The chosen grade's own dropdown on the dashboard: Numeracy (counting) and Patterns. */
export function GradeChip({
  grade,
  onOpenCounting,
  onOpenShapes,
  onComingSoon,
}: {
  grade: GradeId;
  onOpenCounting: (mode: CountingMode) => void;
  onOpenShapes: () => void;
  onComingSoon: (title: string) => void;
}) {
  const name = gradeOf(grade).name;
  const section = (title: string, items: ReactNode) => (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>{title}</DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent className="w-56 bg-background z-50">{items}</DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={`${name} lessons`}
          className="mb-1 border-white/40 bg-transparent text-white hover:bg-white/15 hover:text-white"
        >
          {name} <ChevronDown className="ml-1 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56 bg-background z-50">
        {section(
          "Numeracy",
          numeracyCounting.map(({ mode, label }) => (
            <DropdownMenuItem key={mode} onClick={() => onOpenCounting(mode)}>
              {label}
            </DropdownMenuItem>
          )),
        )}
        {section(
          "Patterns",
          numeracyPatterns.map((item) => (
            <DropdownMenuItem key={item} onClick={() => (item === "Space & Shapes" ? onOpenShapes() : onComingSoon(item))}>
              {item}
            </DropdownMenuItem>
          )),
        )}
        {section(
          "Symbols",
          numeracySymbols.map((item) => (
            <DropdownMenuItem key={item} onClick={() => onComingSoon(item)}>
              {item}
            </DropdownMenuItem>
          )),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
