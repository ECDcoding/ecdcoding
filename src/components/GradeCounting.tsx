import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { countingModeNames, gradeOf, webCounting, type CountingMode, type GradeId } from "@/lib/grade";

function say(number: number) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(String(number));
  utterance.rate = 0.8;
  utterance.pitch = 1.2;
  window.speechSynthesis.speak(utterance);
}

/** Numeracy → Counting: the chosen grade's numbers for Counting All, Counting On or Counting Back. */
export function GradeCountingDialog({
  grade,
  mode,
  onClose,
}: {
  grade: GradeId;
  mode: CountingMode | null;
  onClose: () => void;
}) {
  const sets = mode ? webCounting(grade)[mode] : [];
  const [setKey, setSetKey] = useState<string | null>(null);
  useEffect(() => setSetKey(null), [mode, grade]);
  const current = sets.find((set) => set.key === setKey) ?? sets[0];

  return (
    <Dialog open={mode !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">{mode ? countingModeNames[mode] : ""}</DialogTitle>
          <DialogDescription>
            {gradeOf(grade).name}. Say each number aloud in order. Press a number to hear it.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          {sets.map((set) => (
            <button
              key={set.key}
              type="button"
              aria-pressed={set.key === current?.key}
              onClick={() => setSetKey(set.key)}
              className={`min-h-11 rounded-full border px-4 text-sm font-bold ${
                set.key === current?.key
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-border bg-transparent text-foreground hover:bg-muted"
              }`}
            >
              {set.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10" data-testid="counting-numbers">
          {current?.numbers.map((number) => (
            <button
              key={number}
              type="button"
              onClick={() => say(number)}
              className="flex aspect-square items-center justify-center rounded-lg bg-lime-500 text-base font-bold text-black hover:bg-lime-400"
            >
              {number}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
