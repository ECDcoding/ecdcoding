import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { countingModeNames, gradeOf, webCounting, type CountingMode, type GradeId } from "@/lib/grade";

const MODES: CountingMode[] = ["all", "on", "back"];

/** Records the learner counting aloud and plays it back; the recording stays in this browser, as on the phone. */
export function VoiceRecorder({ label = "Record my counting", hint = "Press the microphone and count aloud." }: { label?: string; hint?: string }) {
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    recorder.current?.stop();
    recorder.current = null;
    setRecording(false);
  }, []);

  useEffect(() => () => recorder.current?.stream.getTracks().forEach((track) => track.stop()), []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const next = new MediaRecorder(stream);
      next.ondataavailable = (event) => chunks.push(event.data);
      next.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        setUrl(URL.createObjectURL(new Blob(chunks, { type: next.mimeType })));
      };
      recorder.current = next;
      setBlocked(false);
      setUrl(null);
      next.start();
      setRecording(true);
    } catch {
      setBlocked(true);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label={recording ? "Stop recording" : label}
          onClick={() => (recording ? stop() : void start())}
          className={`flex h-16 w-16 items-center justify-center rounded-full text-white ${
            recording ? "animate-pulse bg-red-600" : "bg-orange-500 hover:bg-orange-600"
          }`}
        >
          {recording ? <Square className="h-6 w-6" /> : <Mic className="h-7 w-7" />}
        </button>
        {url ? (
          <Button variant="outline" onClick={() => void audio.current?.play()}>
            <Play className="mr-2 h-4 w-4" /> Listen
          </Button>
        ) : null}
        {url ? <audio ref={audio} src={url} className="hidden" /> : null}
      </div>
      <p className="text-center text-sm text-muted-foreground">
        {blocked
          ? "The microphone is off. Allow it in your browser to record."
          : recording
            ? "Recording… press again to stop."
            : hint}
      </p>
    </div>
  );
}

/** Numeracy → Counting: the Verbal Testing Space for the chosen grade, as the mobile app shows it. */
export function GradeCountingDialog({
  grade,
  mode,
  onModeChange,
  onClose,
}: {
  grade: GradeId;
  mode: CountingMode | null;
  onModeChange: (mode: CountingMode) => void;
  onClose: () => void;
}) {
  const counting = webCounting(grade);
  const sets = mode ? counting[mode] : [];
  const [setKey, setSetKey] = useState<string | null>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const current = sets.find((set) => set.key === setKey) ?? sets[0];
  const numbers = current?.numbers ?? [];
  const first = numbers[0];
  const last = numbers[numbers.length - 1];

  useEffect(() => setSetKey(null), [mode, grade]);
  useEffect(() => {
    if (!api) return;
    setIndex(api.selectedScrollSnap());
    const onSelect = () => setIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => { api.off("select", onSelect); };
  }, [api]);

  const prompt =
    mode === "on"
      ? `Start at ${first} and count on to ${last}.`
      : mode === "back"
        ? `Start at ${first} and count back to ${last}.`
        : `Count every number from ${first} to ${last}.`;

  return (
    <Dialog open={mode !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl">Verbal Testing Space</DialogTitle>
          <DialogDescription>{gradeOf(grade).name} · Numeracy · Counting Assignments</DialogDescription>
        </DialogHeader>

        {/* The window is a grid: without min-w-0 the carousel's long row stretches it past the screen. */}
        <div className="min-w-0 space-y-4">
        <div role="tablist" aria-label="Counting" className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
          {MODES.map((entry) => (
            <button
              key={entry}
              type="button"
              role="tab"
              aria-selected={entry === mode}
              onClick={() => onModeChange(entry)}
              className={`min-h-11 rounded-lg px-2 text-sm font-bold ${
                entry === mode ? "bg-lime-500 text-black" : "text-foreground hover:bg-background/60"
              }`}
            >
              {countingModeNames[entry]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {sets.map((set) => (
            <button
              key={set.key}
              type="button"
              aria-pressed={set.key === current?.key}
              onClick={() => setSetKey(set.key)}
              className={`min-h-11 rounded-lg border px-4 text-sm font-bold tabular-nums ${
                set.key === current?.key
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-border bg-transparent text-foreground hover:bg-muted"
              }`}
            >
              {set.label}
            </button>
          ))}
        </div>

        <p className="text-base">{prompt}</p>

        <Carousel key={`${grade}-${mode}-${current?.key}`} setApi={setApi} opts={{ align: "center" }} aria-label={`Numbers ${first} to ${last}`}>
          <CarouselContent>
            {numbers.map((number) => (
              <CarouselItem key={number} className="basis-3/4">
                <div
                  data-testid="counting-card"
                  className={`flex h-48 items-center justify-center rounded-2xl border border-border bg-[#395B50] text-8xl font-bold tabular-nums ${
                    number % 10 === 0 ? "text-lime-400" : "text-white"
                  }`}
                >
                  {number}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        <p className="text-center text-sm text-muted-foreground">Say the number aloud, then swipe to the next one.</p>

        <VoiceRecorder />

        <div className="flex items-center gap-3">
          <Button variant="outline" className="flex-1" disabled={index === 0} onClick={() => api?.scrollPrev()}>
            Previous
          </Button>
          <span className="min-w-20 text-center text-sm text-muted-foreground tabular-nums" data-testid="counting-position">
            {numbers.length ? `${index + 1} of ${numbers.length}` : ""}
          </span>
          <Button
            className="flex-1 bg-lime-500 font-bold text-black hover:bg-lime-400"
            disabled={index >= numbers.length - 1}
            onClick={() => api?.scrollNext()}
          >
            Next
          </Button>
        </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
