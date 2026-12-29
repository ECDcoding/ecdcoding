import { useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import RegisterDialog from "@/components/RegisterDialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { GradePickerDialog } from "@/components/GradeLessons";
import { setGrade, useGrade, type GradeId } from "@/lib/grade";
import { useAuth } from "@/hooks/useAuth";

const CallToAction = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [registerOpen, setRegisterOpen] = useState(false);
  const [chosenAgeGroup, setChosenAgeGroup] = useState<"04-07" | "08-12" | null>(null);
  const [gradePickerOpen, setGradePickerOpen] = useState(false);
  const grade = useGrade();

  // CAPS Lessons asks for a grade first; the workspace then follows it.
  const handleGradePick = (id: GradeId) => {
    setGrade(id);
    setGradePickerOpen(false);
    if (user) navigate("/lesson-vault-04-06");
    else setChosenAgeGroup("04-07");
  };

  

  const handleButtonClick = (ageGroup: "04-07" | "08-12") => {
    // Wait for auth to resolve to avoid flashing the trial splash for signed-in users
    if (authLoading) return;
    if (ageGroup === "04-07") {
      setGradePickerOpen(true);
      return;
    }
    if (user) {
      // Signed-in users go directly to lesson vault
      navigate("/lesson-vault-07-10");
    } else {
      // Non-signed-in users choose between Sign In and Register (no slide show).
      setChosenAgeGroup(ageGroup);
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
        <Button 
          size="lg"
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-4 text-lg rounded-2xl"
          onClick={() => handleButtonClick("04-07")}
        >
          CAPS Lessons
        </Button>
        <Button 
          size="lg"
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-4 text-lg rounded-2xl"
          onClick={() => handleButtonClick("08-12")}
        >
          STEM Lessons & Projects
        </Button>
      </div>

      <Dialog open={chosenAgeGroup !== null} onOpenChange={(open) => { if (!open) setChosenAgeGroup(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">
              {chosenAgeGroup === "08-12" ? "Learner STEM Lessons and Projects" : "CAPS Lessons"}
            </DialogTitle>
            <DialogDescription className="text-center">
              Sign in if you already have an ECDcoding account, or register to get started.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Button
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl flex-1"
              onClick={() => {
                // Signing in lands straight on the chosen dashboard, not back on the landing page.
                const next = chosenAgeGroup === "08-12" ? "/lesson-vault-07-10" : "/lesson-vault-04-06";
                setChosenAgeGroup(null);
                navigate(`/sign-in?next=${encodeURIComponent(next)}`);
              }}
            >
              Sign In
            </Button>
            <Button
              size="lg"
              className="bg-lime-500 hover:bg-lime-600 text-black font-bold rounded-2xl flex-1"
              onClick={() => { setChosenAgeGroup(null); setRegisterOpen(true); }}
            >
              Register
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <GradePickerDialog open={gradePickerOpen} onOpenChange={setGradePickerOpen} current={grade} onPick={handleGradePick} />

      <RegisterDialog open={registerOpen} onOpenChange={setRegisterOpen} />
    </>
  );
};

export default CallToAction;
