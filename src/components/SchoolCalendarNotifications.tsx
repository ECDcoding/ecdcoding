import { useEffect, useState } from "react";
import { CalendarDays, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import calendarPdf from "@/assets/school-calendar-2027.pdf.asset.json";
import { formatCalendarDate, schoolHolidays2027, schoolTerms2027, upcomingSchoolEvents, type CalendarEvent } from "@/lib/schoolCalendar";

/** Opened from Notifications in the navigation bar menu: the 2027 school calendar as notifications for learners. */
export function SchoolCalendarNotifications({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [upcoming, setUpcoming] = useState<CalendarEvent[]>([]);

  // Today's date is only known in the browser.
  useEffect(() => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    setUpcoming(upcomingSchoolEvents(today));
  }, []);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" /> Notifications
            </DialogTitle>
            <DialogDescription>2027 School Calendar for public schools</DialogDescription>
          </DialogHeader>

          {upcoming.length > 0 && (
            <section aria-label="Coming up">
              <h3 className="mb-2 text-sm font-semibold">Coming up</h3>
              <ul className="space-y-2">
                {upcoming.map((event) => (
                  <li key={event.date + event.title} className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm">
                    <span className="font-medium">{event.title}</span>
                    <span className="shrink-0 text-muted-foreground">{formatCalendarDate(event.date)} 2027</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-label="School terms">
            <h3 className="mb-2 text-sm font-semibold">School terms</h3>
            <ul className="space-y-2">
              {schoolTerms2027.map((t) => (
                <li key={t.term} className="rounded-lg border bg-muted/40 px-3 py-2 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium">Term {t.term}</span>
                    <span className="shrink-0">
                      {formatCalendarDate(t.start)} – {formatCalendarDate(t.end)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t.weeks} weeks · {t.schoolDays} school days{"note" in t ? ` · ${t.note}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Public and school holidays">
            <h3 className="mb-2 text-sm font-semibold">Public and school holidays</h3>
            <ul className="divide-y rounded-lg border text-sm">
              {schoolHolidays2027.map((h) => (
                <li key={h.date} className="flex items-center justify-between gap-3 px-3 py-1.5">
                  <span>{h.title}</span>
                  <span className="shrink-0 text-muted-foreground">{formatCalendarDate(h.date)}</span>
                </li>
              ))}
            </ul>
          </section>

          <Button asChild variant="outline">
            <a href={calendarPdf.url} target="_blank" rel="noreferrer">
              <Download className="mr-2 h-4 w-4" /> Open the full calendar
            </a>
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
