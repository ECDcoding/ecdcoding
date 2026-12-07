import { useState } from "react";
import Chatbot from "@/components/Chatbot";
import ExpoCopilot from "@/components/ExpoCopilot";
import { Bot, MessageCircle, X } from "lucide-react";

interface AssistantHubProps {
  /** Context passed to the ECD AI copilot */
  context?: string;
  /** Optional text shown under the ECD AI title instead of "Context: …" */
  contextLabel?: string;
  onVoiceModeChange?: (isActive: boolean) => void;
  /** Reception is available only on the public landing page. */
  showReception?: boolean;
}

/**
 * Two always-visible launchers side by side:
 * "Reception" (the live voice/text agent) and "ECD AI" (the child-development copilot).
 */
const AssistantHub = ({ context, contextLabel, onVoiceModeChange, showReception = false }: AssistantHubProps) => {
  const [receptionOpen, setReceptionOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);

  const openReception = () => {
    setCopilotOpen(false);
    setReceptionOpen(true);
  };

  const openCopilot = () => {
    setReceptionOpen(false);
    setCopilotOpen(true);
  };

  if (!showReception) {
    return <ExpoCopilot context={context} contextLabel={contextLabel} />;
  }

  return (
    <>
      <Chatbot
        hideLauncher
        open={receptionOpen}
        onOpenChange={setReceptionOpen}
        onVoiceModeChange={onVoiceModeChange}
      />
      <ExpoCopilot
        context={context}
        contextLabel={contextLabel}
        hideLauncher
        open={copilotOpen}
        onOpenChange={setCopilotOpen}
      />

      {/* Two side-by-side launchers, both always visible */}
      <div className="fixed bottom-6 left-6 z-50 flex items-center gap-3">
        <button
          type="button"
          aria-label={receptionOpen ? "Close Reception" : "Reception"}
          onClick={receptionOpen ? () => setReceptionOpen(false) : openReception}
          className="h-20 w-20 rounded-full bg-lime-500 hover:bg-lime-600 shadow-xl flex flex-col items-center justify-center gap-0.5"
        >
          {receptionOpen ? (
            <X className="h-8 w-8 text-white" />
          ) : (
            <>
              <div className="relative">
                <MessageCircle className="h-7 w-7 text-white" />
                <span className="absolute -top-2 -right-3 text-base animate-[wave_1s_ease-in-out_infinite]">
                  👋
                </span>
              </div>
              <span className="text-[10px] font-bold text-white">Reception</span>
            </>
          )}
        </button>

        <button
          type="button"
          aria-label={copilotOpen ? "Close ECD AI" : "ECD AI"}
          onClick={copilotOpen ? () => setCopilotOpen(false) : openCopilot}
          className="h-20 w-20 rounded-full bg-black hover:bg-black/80 shadow-xl flex flex-col items-center justify-center gap-0.5"
        >
          {copilotOpen ? (
            <X className="h-8 w-8 text-white" />
          ) : (
            <>
              <div className="relative">
                <Bot className="h-8 w-8 text-white" />
                <span className="absolute -top-2 -right-4 h-5 w-5 bg-orange-400 rounded-full flex items-center justify-center">
                  <span className="text-[7px] font-bold text-white">ASK</span>
                </span>
              </div>
              <span className="text-[10px] font-bold text-white">ECD AI</span>
            </>
          )}
        </button>
      </div>
    </>
  );
};

export default AssistantHub;
