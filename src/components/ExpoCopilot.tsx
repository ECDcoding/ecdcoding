import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bot, X, Send, Loader2, Minimize2, Maximize2, ThumbsUp, ThumbsDown, Copy, Check, Mic, MicOff, Paperclip, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message as AiMessage, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { PromptInput, PromptInputButton, PromptInputFooter, PromptInputSubmit, PromptInputTextarea, PromptInputTools } from "@/components/ai-elements/prompt-input";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useGuestAiCredits, GUEST_CREDITS_PER_PURCHASE } from "@/hooks/useGuestAiCredits";
import AiCreditsPaywallDialog from "@/components/AiCreditsPaywallDialog";
import EcdVisualResponse from "@/components/EcdVisualResponse";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

const WELCOME_BONUS = 5;

type Message = { role: "user" | "assistant"; content: string; topic?: CopilotTopic; summaryTitle?: string; followUp?: boolean; promptFor?: string; headingless?: boolean; items?: GuideItem[] };
type GuideItem = { title: string; detail?: string; children?: GuideItem[] };

/** Dark green panel behind ECD AI definitions/sub-topic explanations for easier reading */
const GUIDE_PANEL_CLASS = "rounded-lg bg-[#3c6e71] px-3 py-2.5 text-sm leading-relaxed text-white";
/** Slightly darker green surface for an opened sub-topic definition inside the panel */
const GUIDE_DETAIL_CLASS = "whitespace-pre-line rounded-lg bg-black/20 px-3 py-2 text-white";

const GRADE_TITLES = ["Grade R", "Grade 1", "Grade 2", "Grade 3"];
/** Place Value Digits: the counting ability expected from learners in each grade. */
const PLACE_VALUE_DIGITS: Record<string, GuideItem> = {
  "Grade R": { title: "Place Value Digits: Single Units", detail: "The ability to count from 1 – 10, while exploring the possibility to move on to larger numbers, e.g. 10 – 20, 20 – 30." },
  "Grade 1": { title: "Place Value Digits: Single Units", detail: "The ability to count from 1 – 100, while exploring the possibility to move on to larger numbers, e.g. 1 – 50, 60 – 100." },
  "Grade 2": { title: "Place Value Digits: Tens & Units", detail: "The ability to count from 10 – 100, while exploring the possibility to move on to larger numbers, e.g. 10 – 50, 60 – 100." },
  "Grade 3": { title: "Place Value Digits: Hundreds, Tens & Units", detail: "The ability to count from 100 – 1000, while exploring the possibility to move on to larger numbers, e.g. 100 – 500, 600 – 1000." },
};
/** Sub-list that opens when a learner clicks Numeration in a grade. */
const numerationChildren = (grade: string): GuideItem[] => [
  {
    title: "Place Value",
    detail: "The value a digit has because of where it sits in a number — ones, then tens, then hundreds.",
    children: [PLACE_VALUE_DIGITS[grade]],
  },
];
/** Sub-list that opens when a learner clicks Tech Skills in any grade. */
const TECH_SKILLS_CHILDREN: GuideItem[] = [
  { title: "Coding", detail: "Writing step-by-step instructions a computer can follow, using blocks in Scratch or Blockly.\n\nThe most effective way to develop the mental models and fluency to become skilled human programmers." },
  { title: "AI", detail: "How computers learn from examples, and how learners can ask an AI useful questions and check its answers." },
  {
    title: "Cryptography",
    detail: "Learners explore (a) Decoding in Alphabets from Number, and (b) Decoding in Numbers from Alphabets.\n\nHere we provide a relationship that numbers have with letters and vice versa, and the long term goal is to enable learners to be able to perform encryption of sensitive information through cryptography and creating one time passwords (OTPs).",
  },
];
/** Learning the Basics list for a grade; Grade R also covers Transport and Road Safety. */
const gradeLessons = (grade: string): GuideItem[] =>
  grade === "Grade R"
    ? [
        { title: "Numeration", children: numerationChildren(grade) },
        { title: "Life Skills" },
        { title: "Tech Skills", children: TECH_SKILLS_CHILDREN },
      ]
    : [
        { title: "Numeration", children: numerationChildren(grade) },
        { title: "Literacy" },
        { title: "Life Skills" },
        { title: "Tech Skills", children: TECH_SKILLS_CHILDREN },
      ];
/** Sub-list that opens when a user expands Procedural Fluency inside Lessons Library. */
const PROCEDURAL_FLUENCY_ITEMS: Record<"en" | "tn", GuideItem[]> = {
  en: [
    {
      title: "Numeracy",
      detail: "(a) Verbal Counting Sequence through Practice & Repetition.\n(b) Writing Numbers 1–10.\n(c) Learning Symbols: + − × ÷ =.\n(d) Drawing Shapes: ○ △ □ ▭ (circle, triangle, square, rectangle).",
    },
    {
      title: "Mathematical Areas",
      detail: "(a) Measuring & Calculating Distances.\n(b) Calculating the Area Inside Space.\n(c) Predicting Patterns in terms of Time, Direction, Location, Position, Volume, Length, etc.",
    },
    {
      title: "Effective Communication",
      detail: "Helping learners to verbalise what they see in detail using the ECDcoding VTS — e.g. Alphabets, Letters, Pictures, Numbers & Videos.",
    },
    {
      title: "Constructivism",
      detail: "(a) Using the learners' prior knowledge to construct new ideas.\n(b) Constructivism from Play, where learners experiment with the objects around them.\n(c) Helping learners to become critical thinkers who are proficient in Mathematics.\n(d) Forming their internal Mathematical ideas, leading to conceptual understanding and strategic competence.",
    },
  ],
  tn: [
    {
      title: "Dipalo (Numeracy)",
      detail: "(a) Go bala tatelano ya dipalo ka molomo ka go ikatisa le go boaboeletsa.\n(b) Go kwala dipalo 1–10.\n(c) Go ithuta ditshupetso: + − × ÷ =.\n(d) Go thala dibopego: ○ △ □ ▭ (sediko, khutlotharo, khutlonnetshethata, khutlonnetsepa).",
    },
    {
      title: "Dikarolo tsa Dipalo (Mathematical Areas)",
      detail: "(a) Go lekanya le go bala bokgakala.\n(b) Go bala sebaka se se ka mo gare ga lefelo.\n(c) Go bolelela pele dipaterone ka Nako, Tsela, Lefelo, Maemo, Bogolo jwa se se tsenang (Volume), Boleele, le tse dingwe.",
    },
    {
      title: "Puisano e e Nonofileng (Effective Communication)",
      detail: "Go thusa baithuti go tlhalosa ka molomo le ka botlalo se ba se bonang ba dirisa ECDcoding VTS — sekai: Dialfhabete, Ditlhaka, Ditshwantsho, Dipalo le Dividio.",
    },
    {
      title: "Kago ya Kitso (Constructivism)",
      detail: "(a) Go dirisa kitso e baithuti ba nang le yone go aga dikakanyo tse dintšhwa.\n(b) Kago ya kitso ka Motshameko, fa baithuti ba leka ka dilo tse di ba dikologileng.\n(c) Go thusa baithuti go nna batlhatlhanyi ba ba bokgoni mo Dipalong.\n(d) Go bopa dikakanyo tsa bone tsa Dipalo, go isa kwa go tlhaloganyeng le bokgoni jwa maano.",
    },
  ],
};
type CopilotLanguage = "en" | "tn" | "af" | "zu" | "xh" | "ts" | "nso" | "st" | "ve" | "nr" | "ss";

const LANGUAGES: { code: CopilotLanguage; label: string; voiceLang: string }[] = [
  { code: "en", label: "English", voiceLang: "en-ZA" },
  { code: "tn", label: "Setswana", voiceLang: "tn-ZA" },
  { code: "af", label: "Afrikaans", voiceLang: "af-ZA" },
  { code: "zu", label: "isiZulu", voiceLang: "zu-ZA" },
  { code: "xh", label: "isiXhosa", voiceLang: "xh-ZA" },
  { code: "ts", label: "Xitsonga", voiceLang: "ts-ZA" },
  { code: "nso", label: "Sepedi", voiceLang: "nso-ZA" },
  { code: "st", label: "Sesotho", voiceLang: "st-ZA" },
  { code: "ve", label: "Tshivenda", voiceLang: "ve-ZA" },
  { code: "nr", label: "IsiNdebele", voiceLang: "nr-ZA" },
  { code: "ss", label: "siSwati", voiceLang: "ss-ZA" },
];
type CopilotTopic = "library" | "maths" | "flo" | "gli" | "behaviour" | "ecology" | "dbe" | "science";

interface ExpoCopilotProps {
  /** The currently hovered/active section context, e.g. "Sponsorship", "Speakers" */
  context?: string;
  /** Optional header text shown under the ECD AI title instead of "Context: …" */
  contextLabel?: string;
  /** Hide the built-in floating launcher (when an external launcher controls it) */
  hideLauncher?: boolean;
  /** Controlled open state */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const COPILOT_COPY = {
  en: {
    welcomeTitle: "👋 Hi! I'm your ECD AI",
    welcome: "Choose any of the above topics if you have any queries or issues.",
    tryAsking: "Frequently asked questions:",
    placeholder: "Ask more info about this issue or lesson…",
    listening: "Listening…",
    thinking: "Thinking…",
    listenError: "Couldn't hear that — please try again.",
    voiceUnsupported: "Voice input isn't supported in this browser.",
    topicLabels: {
      library: "Lessons Library",
      maths: "Knowledge Base Construction",
      flo: "Foundational Learning Outcomes",
      gli: "General Learner Index",
      behaviour: "Child Behavior",
      ecology: "Domestic Ecology Stories",
      dbe: "Policy, Assessment, and References",
      science: "Science and Discovery",
    },
    topicHints: {
      behaviour: "Ages and stages, individuality, moods, routines and school readiness.",
      maths: "How children build physical, social and conceptual knowledge.",
      lessons: "Literacy, numeracy, coding, road safety, science and life skills.",
    },
    overviewAction: "Ask ECD AI about this",
    replyWithin: "Reply within",
    restartLabel: "Ask a new question",
    topicGuides: {
      library: [
        { title: "Procedural Fluency", summary: "Numeracy, Mathematical Areas and Effective Communication.", question: "What does Procedural Fluency cover in the Lessons Library?" },
        { title: "Learning the Basics", summary: "Under Numeracy, learners explore (a) verbal counting sequence practice and repetition, (b) writing cardinal numbers 1–10, 11–20 and 21–30, (c) writing the symbols + − × % and =, and (d) drawing the basic shapes: circle, rectangle, square and triangle. Under Literacy, learners explore (a) verbal practice and repetition of vowels and the alphabet, and (b) writing and repetition of vowels and the alphabet.", question: "What will my 04–07 year old explore in Learning the Basics? Please explain Literacy and Numeracy separately." },
      ],
      flo: [
        { title: "Learner Progress Report", summary: "Age-band reports for 04–05 and 06–07 bring play and number-sense observations together in one view.", question: "How do I read and use my child's Learner Progress Report?" },
        { title: "FLC Report", summary: "A 1–10 learning outcome summarises available evidence and suggests an appropriate way forward.", question: "How should I understand and use the FLC Report?" },
      ],
      gli: [
        { title: "Inter-Play", summary: "", headingless: true, question: "How should I use the Inter-Play index to observe my child?", items: [
          { title: "Exploratory Play", detail: "Children use their senses to touch, look, listen and handle objects to find out what they are and how they work. Watch how they sort, compare and count what they discover." },
          { title: "Construction Play", detail: "Children build with blocks, boxes, shapes and reusable materials. It shows how they use shape, size, balance, measuring and counting to plan and make structures." },
          { title: "Creative Play", detail: "Children draw, paint, model, sing and make things in their own way. It shows how they use colour, pattern, shape and number to express their ideas." },
          { title: "Physical & Locomotive Play", detail: "Children run, jump, hop, climb, kick and throw. Counting steps, jumps or kicks — for example in multiples of 2 — builds rhythm, sequence and number sense through movement." },
          { title: "Fantasy Play", detail: "Children pretend and take on roles, such as running a small shop or a house. It shows how they use quantities, money, time and turn-taking in everyday situations." },
          { title: "Word Play", detail: "Children play with sounds, rhymes, songs and number words. It shows how fluently they use counting words, number sequences and the language of mathematics." },
        ] },
        { title: "Styles of Learning", summary: "", headingless: true, question: "How can I tell which style of learning suits my child best?", items: [
          { title: "Visual", detail: "Learns best by seeing pictures, colours, shapes and demonstrations." },
          { title: "Auditory", detail: "Learns best by listening, talking, songs and rhymes." },
          { title: "Kinaesthetic", detail: "Learns best by touching, moving, building and doing." },
        ] },
        { title: "Multiple-Intelligences", summary: "", headingless: true, question: "How does the Multiple-Intelligences index describe my child's strengths?", items: [
          { title: "A. Understanding of Technology Processes", detail: "• Tools — using tools to accomplish tasks more easily and quickly.\n• Energy & Control — Electricity: the ability to generate energy wherever it can be found around us. Mechanism: the ability to make machines move in order to do work for us." },
          { title: "B. Literacy", children: [
            { title: "Fix the Order of Alphabets", detail: "The ability to fix the order of the alphabets and numbers." },
            { title: "Ability to Read and Write", detail: "The ability to read and write." },
          ] },
          { title: "C. Number Sense", children: [
            { title: "Counting", detail: "The ability to add, subtract, multiply and divide numbers. Counting herein refers to: Verbal Counting, Object Counting, Counting All, Counting On, Counting Backwards, Counting in Groups, Subitising, and Ordinal Counting." },
          ] },
          { title: "D. Coding", detail: "We track learners' effective use of Scratch, Blockly, Cryptography and Micro:bit — how often they apply Loops, Variables, Functions, Math and other coding ideas.", children: [
            { title: "Coding with Scratch", detail: "A block-based coding environment where learners snap coloured instruction blocks together to create stories, games and animations. It builds sequencing, events and loops without typing code." },
            { title: "Coding with Blockly", detail: "A block-based coding editor where learners drag and snap blocks to build a program — the built-in editor needs no internet. It makes sequences, loops, variables and functions visible so learners can read, change and explain their program." },
            { title: "Cryptography", detail: "Decoding Alphabets from Numbers and Decoding Numbers from Alphabets — the relationship numbers have with letters and vice versa. The long-term goal is to enable learners to encrypt sensitive information and create one-time passwords (OTPs)." },
            { title: "Using a Micro:bit", detail: "The BBC micro:bit is a pocket-sized computer learners program with blocks or JavaScript. Its 5×5 LED grid, buttons A and B, microphone, speaker, sensors and radio let learners see their code control real hardware." },
          ] },
          { title: "E. Problem Solving", children: [
            { title: "Inquiry", detail: "The ability to apply technological processes and skills ethically and responsibly, using appropriate information and communication strategies." },
          ] },
        ] },
        { title: "Smart Skills", summary: "", headingless: true, question: "How can I recognise and support my child's Smart Skills?", items: [
          { title: "Picture Smart", detail: "The ability to paint a picture through storytelling." },
          { title: "Body Smart", detail: "The ability to use and control one's hand or body to express meaning." },
          { title: "Music Smart", detail: "The ability to enjoy and replicate music, recognise musical patterns, remember them and transform them, compose songs, sing and play instruments." },
          { title: "Word Smart", detail: "The ability to use language effectively, either in oral or written form, or to express ideas to others." },
          { title: "Number Smart", detail: "The ability to work with numbers, solve problems, reason logically, calculate and perform logical thinking." },
          { title: "Self Smart", detail: "The ability to understand and work with oneself, to access one's inner feelings, know one's strengths and limitations, and act in accordance with this self-knowledge." },
          { title: "People Smart", detail: "The ability to relate to, understand and work with other kids." },
          { title: "Nature Smart", detail: "The ability to discriminate among living things and show sensitivity to one's natural surroundings." },
        ] },
        { title: "Inquiry", summary: "The overall process of coming up with ideas about the natural world and testing ideas through experimentation — or \"Science in Practice\". In the early years, children should be involved with investigation about science inquiry.", headingless: true, question: "What is the Inquiry index and how does science inquiry work in the early years?" },
        { title: "Child Behavior", summary: "", headingless: true, question: "How does the Child Behavior index link to my child's behaviour observations?", items: [
          { title: "Individuality", detail: "The ability to show a unique temperament, interests, strengths, pace and preferred ways of learning. Notice what your child keeps returning to and what they avoid." },
          { title: "Mood Swings", detail: "The ability to notice and name changing emotions, and to settle with calm, supportive help. Observe what tends to trigger a shift, when it happens and what helps your child settle." },
          { title: "School Readiness", detail: "The ability to manage the physical, emotional, attention, social and early number-sense demands of school, with family and school support." },
        ] },
      ],
      behaviour: [
        { title: "Ages and Stages", summary: "A brief look at age-linked growth, communication, emotions and independence while recognising that every child develops differently.", question: "Please explain Ages and Stages for my child and help me understand what I may observe." },
        { title: "Individuality", summary: "Understand a child's unique temperament, interests, strengths, pace and preferred ways of learning.", question: "How can I understand and support my child's individuality?" },
        { title: "Body Types", summary: "Explore physical differences respectfully without using body shape to judge ability, health or development.", question: "How should I talk about body types and child development in a respectful way?" },
        { title: "Eating Habits", summary: "Review routines, food exploration and supportive ways to respond to common eating concerns.", question: "How can I support healthy eating habits without creating pressure?" },
        { title: "Sleeping", summary: "Consider age-appropriate routines, consistency and environmental factors that may affect sleep.", question: "How can I build a supportive sleeping routine for my child?" },
        { title: "Relationships", summary: "Strengthen parent–child connection through listening, play, care and gentle boundaries, including cooperation, independence and comfort at ages 2–3.", question: "How can I strengthen my relationship with my child? Please include the Mother–Child Relationship guidance for ages 2–3 on cooperation, independence and comfort." },
        { title: "Mood Swings", summary: "Understand changing emotions as observations and learn calm, supportive responses without diagnosing.", question: "How should I respond to my child's mood swings?" },
        { title: "School Readiness", summary: "Look at physical, emotional, attention, social and early number-sense readiness alongside family and school support.", question: "Please help me understand my child's school readiness and suggest a way forward." },
        { title: "Starting School — Part 1", summary: "Settling into school: behaviour, preferred play, reassuring routines and working with the teacher when a child struggles.", question: "Please explain Starting School Part 1: how can parents and teachers support a child who struggles with behaviour and settling into school?" },
        { title: "Starting School — Part 2", summary: "Reading readiness: language, stories, letters, drawing and playful practice at the child's pace, without labels or pressure.", question: "Please explain Starting School Part 2: how can I support my child's reading readiness and respond to reading difficulties?" },
        { title: "Starting School — Part 3", summary: "Getting the right support: notice persistent learning, emotional, vision or hearing concerns and agree next steps with the school and qualified professionals.", question: "Please explain Starting School Part 3: what should parents and teachers observe, and when should they seek professional support for school difficulties?" },
      ],
      ecology: [
        { title: "Real-World Play Based Experience", summary: "Kids' construction skills development where:\n\na) They select all the play items by themselves.\n\nb) They agree on the theme arrangement of the entire event.\n\nc) Including the mutual understanding in terms of the role players.\n\nd) A clear number sense in terms of how long the event will take.\n\ne) The core objective they all want to achieve in the end.\n\nf) Instinctively, the general number sense cultivated from the entire experience from start to finish.", question: "How does Real-World Play Based Experience develop kids' construction skills?" },
      ],
      dbe: [
        { title: "Policy Document", summary: "", headingless: true, question: "Which policy documents guide ECDcoding activities for young learners?", items: [
          { title: "Policy and CAPS", detail: "How ECDcoding activities align with Department of Basic Education and CAPS expectations for the early grades." },
          { title: "Coding and Robotics for Grade R - 3", detail: "The policy governing Information Technology, Coding, and Robotics for Grades R – 3 in South Africa is structured under the Foundation Phase of the Curriculum and Assessment Policy Statement (CAPS) managed by the Department of Basic Education." },
        ] },
        { title: "Qualification Assessment Benchmark", summary: "How a learner's progress is assessed against the CAPS expectations for Grade R – 3, using observation in play and the Learner Progress Report and FLC Report.", question: "How is a learner's progress assessed against the benchmark for their grade?" },
        { title: "References", summary: "", headingless: true, question: "Which references does ECD AI use for its guidance?", items: [
          { title: "CAPS Mathematics Grade R – 3", detail: "The Department of Basic Education's Curriculum and Assessment Policy Statement for Foundation Phase Mathematics." },
          { title: "DBE Numeracy Handbook for Foundation Phase Teachers", detail: "The Department of Basic Education's handbook for teaching numeracy in Grades R – 3." },
          { title: "Draft CAPS Coding and Robotics Grade R – 3", detail: "The Department of Basic Education's draft curriculum for Coding and Robotics in the Foundation Phase (March 2021)." },
          { title: "Plan and Conduct Assessment", detail: "The Department of Basic Education's guide to planning and carrying out learner assessment." },
          { title: "Why Kids Still Need to Learn to Code in the Age of AI", detail: "A Raspberry Pi Foundation position paper by Philip Colligan, Mark Griffiths and Veronica Cucuiat (June 2025)." },
        ] },
      ],
      science: [
        { title: "Using Basic Tools", summary: "Learners explore basic tools and related materials to design something useful, or to change and improve an existing product. Use age-appropriate tools with adult supervision.", question: "How do learners use basic tools to design or improve something useful?" },
        { title: "Individual & Group Inquiries", summary: "Encourage learners' cognitive engagement both individually and in groups, making thoughtful use of the environment in which they grow up. Hands-on experiences with different properties of shapes help them construct Physical and Social Knowledge.", question: "How do individual and group inquiries develop Physical and Social Knowledge?" },
        { title: "Critical & Creative Thinking", summary: "Help learners construct and reconstruct their own knowledge through varied hands-on experiences. Encourage them to process information fluently and flexibly, work independently and elaborate on their ideas.", question: "How can hands-on experiences encourage critical and creative thinking?" },
        { title: "Aligning Knowing & Doing", summary: "Connect what learners know with what they do. Encourage meaningful cognitive engagement with one another and with their parents or teachers through the ECDcoding platform.", question: "How does ECDcoding connect learners' knowledge with practical activity?" },
        { title: "Animals", summary: "", headingless: true, question: "What does my child explore in Animals under Science and Discovery?", items: [
          { title: "Domestic Animals", detail: "Animals that live with people, such as dogs, cats, cows, goats and chickens. Children learn to name them, describe how they look and say how they are cared for." },
          { title: "Wild Animals", detail: "Animals that live in nature, such as lions, elephants and zebras. Children compare them with domestic animals and notice where each one lives." },
          { title: "The Young and Old", detail: "Baby animals and their parents. Children match the young one with the old one and see how animals grow. The Generate Young activity can supply a baby-animal picture that is missing from the collection." },
        ] },
        { title: "Human Being", summary: "", headingless: true, question: "What does my child explore in Human Being under Science and Discovery?", items: [
          { title: "Five Senses", detail: "Seeing, hearing, smelling, tasting and touching. Children use their senses to explore the objects around them and say what they notice." },
          { title: "My Body", detail: "The parts of the body and what each one does, explored respectfully with a boy's body and a girl's body.", children: [
            { title: "Boy's Body", detail: "A body visual children use to name the parts of a boy's body and what each part helps them do." },
            { title: "Girl's Body", detail: "A body visual children use to name the parts of a girl's body and what each part helps them do." },
          ] },
        ] },
        { title: "Videos", summary: "", headingless: true, question: "Which videos does my child watch in Science and Discovery?", items: [
          { title: "Biology & Nature", detail: "Short films about living things and the natural world, used to start a conversation about what the child saw." },
          { title: "Domestic Ecology Videos", detail: "Films about the garden, grass and pond life close to home, so children can compare what they watch with what they can find outside." },
        ] },
      ],
      maths: [
        { title: "Physical Knowledge", summary: "Knowledge children construct through direct, playful, hands-on experiences with objects and their environment.", headingless: true, question: "Please explain Physical Knowledge in Knowledge Base Construction — how do children construct knowledge through hands-on play?", items: [
          { title: "Counting Objects", detail: "Learners engage their senses and bodies by touching, feeling and seeing objects as they count, and by jumping or clapping once for each count." },
          { title: "Applying Procedural Fluency", detail: "Grade 1 – 3 learners explore Addition, Subtraction, Multiplication and Division informally through play." },
          { title: "Experimenting with Different Properties of Shapes", detail: "Learners collect information from their own environment, experiment with the properties of shapes and discover new things about the world around them." },
          { title: "Place Value", detail: "The value a digit has because of where it sits in a number — ones, then tens, then hundreds — explored with Base Ten Blocks.", children: [
            { title: "Grade R", detail: "Units or single digits only — the ability to count from 1 – 10, while exploring the possibility to move on to larger numbers, e.g. 10 – 20, 20 – 30." },
            { title: "Grade 1", detail: "Units or single digits only — the ability to count from 1 – 100, while exploring the possibility to move on to larger numbers, e.g. 1 – 50, 60 – 100." },
            { title: "Grade 2", detail: "Tens and Units only — grouping and regrouping of tens and units, with the ability to count from 10 – 100." },
            { title: "Grade 3", detail: "Hundreds, Tens and Units — grouping and regrouping of hundreds, tens and units, with the ability to count from 100 – 1000." },
          ] },
        ] },
        { title: "Social Knowledge", summary: "Knowledge children construct through shared experiences, communication, and conventions learned from other children, teachers and their environment.", headingless: true, question: "Please explain Social Knowledge in Knowledge Base Construction and its four learning areas.", items: [
          { title: "Number Names & Counting Sequence", detail: "Learners learn number names and the counting sequence through practice and repetition, using counting rhymes, songs and games." },
          { title: "Vocabulary, Symbols & Conventions", detail: "Learners encounter and use the language of addition, subtraction, multiplication, division and equality in daily activities. They learn the +, −, ×, ÷ and = symbols through regular encounters with numbers, and use calculators when appropriate, especially for larger numbers." },
          { title: "Acquisition of the Number Range Vocabulary", detail: "Learners acquire vocabulary such as grouping, regrouping, hundreds, tens, units, place value, two-digit numbers, single digits, compose and decompose. They practise identifying and writing the hundreds, tens and units in numbers." },
          { title: "Inter-dependency Among Learners", detail: "Learners learn from one another; recognise and name two-dimensional shapes such as circles, triangles, squares and rectangles; and communicate ideas, thoughts and findings about constructive knowledge through innovation and storytelling." },
        ] },
        { title: "Conceptual Knowledge", summary: "Where kids (a) reflect on what they know, (b) verbalise their mathematical thinking, and (c) are able to tell others how they know what they know. Kids need to have already acquired both Physical and Social Knowledge to reach this level.", headingless: true, question: "Please explain Conceptual Knowledge in Knowledge Base Construction and its five learning areas.", items: [
          { title: "Inter-relationships", detail: "Learners understand the different interpretations and inter-relationships of addition, subtraction, multiplication and division." },
          { title: "Planning Mathematical Writing Tasks", detail: "Ensuring learners are ready to write mathematics.", children: [
            { title: "Writing Space", detail: "Writing utensils are all in place, learners are seated comfortably with clean hands, they have a proper and well-organised space to work, and the correct amount of light is available." },
            { title: "Writing Symbols", detail: "Learners write legibly so that others can clearly see, and use every opportunity to write symbols." },
            { title: "Learning Through Attempts", detail: "Learners are not expected to have it all correct the first time, and neatness of symbol formation is not overemphasised." },
            { title: "Writing in the Air", detail: "Learners write the numeral “in the air” with a finger while verbalising the written technique." },
          ] },
          { title: "Counting Principles & Strategies", detail: "Knowledge of counting principles and strategies, such as counting on and counting back, gained from physical and social interaction with the environment." },
          { title: "Single and Multiple Digits", detail: "Learners identify the value of single and multiple digits in the number range specified for the grade." },
          { title: "The Use of Prior Knowledge", detail: "Internal knowledge learners construct for themselves: they acquire information from what they observe, invent answers to explain what they have witnessed, reflect on what they are doing, communicate their thoughts and interpret the ideas of others." },
        ] },
      ],
      lessons: [
        { title: "Verbal Testing Space", summary: "Learners describe carousel items to practise observation, communication, confidence and following instructions.", question: "How should my child use the Verbal Testing Space?" },
        { title: "Assignments", summary: "Age-appropriate tasks help learners apply ideas while parents and ECD managers observe understanding.", question: "How can Assignments help me understand and support my child's learning?" },
        { title: "FLC Report", summary: "A 1–10 learning outcome summarises available evidence and suggests an appropriate way forward.", question: "How should I understand and use the FLC Report?" },
        { title: "Coding and Technology", summary: "Coding, Blockly, Scratch and Micro:bit activities develop logic, creativity and future-focused problem solving.", question: "Which ECDcoding technology lesson is appropriate for my child's age?" },
        { title: "Users' Reviews", summary: "Parents, teachers and the ECD community share observations and constructive guidance around learner progress.", question: "How should I use Users' Reviews to support my child's progress?" },
        { title: "Learning the Basics", summary: "Explore literacy, numeracy, road safety, transport, science, life skills and age-appropriate technology. For 08–12 learners, Numeracy covers the Verbal Testing Space for addition, subtraction, multiplication and division, plus solving number-word exercises; Literacy covers reading and writing.", question: "Which Learning the Basics lesson should my child start with, and why?" },
      ],
    },
    faqs: {
      library: [
        "What will my 04–07 year old be exposed to in Numeracy and Literacy?",
        "Where do I find the Knowledge Base Carousel?",
      ],
      flo: [
        "How do the 04–05 and 06–07 progress reports differ?",
        "How is the FLC Report put together?",
      ],
      gli: [
        "What does the General Learner Index track?",
        "How do I use the Inter-Play index to observe my child?",
        "What is the Inquiry index and why does science inquiry matter in the early years?",
      ],
      behaviour: [
        "What developmental milestones should I expect at my child's age?",
        "How can I understand my child's individuality and behaviour patterns?",
        "How can I support healthy eating and sleeping habits?",
        "Are mood swings normal at my child's age?",
        "How can I strengthen our parent-child relationship?",
        "How can I tell if my child is ready for school?",
        "Do body types affect a child's development?",
      ],
      ecology: [
        "What are Domestic Ecology Stories?",
        "How does Real-World Play Based Experience develop construction skills?",
        "How does planning a play event cultivate number sense?",
      ],
      dbe: [
        "Does ECDcoding follow the CAPS curriculum?",
        "How does the programme prepare children for Grade R and Grade 1?",
        "Where can I learn more about DBE policy for early childhood?",
      ],
      science: [
        "What can my child explore in Science and Discovery?",
        "How does my child learn about the five senses?",
        "Which animals does my child meet in this lesson?",
        "How does the Human Being lesson work?",
      ],
      maths: [
        "How do children build knowledge through their senses and hands-on play?",
        "How do children learn socially from other kids and from teachers?",
        "How do children use objects, like basic shapes, to show what they know?",
        "What is conceptual knowledge and how do children verbalise their thinking?",
        "Why must Physical and Social Knowledge come before Conceptual Knowledge?",
        "How can I support my child's knowledge construction at home?",
      ],
    },
  },
  tn: {
    welcomeTitle: "👋 Dumela! Ke ECD AI ya gago",
    welcome: "Tlhopha e nngwe ya ditlhogo tse di fa godimo fa o na le dipotso kgotsa mathata a mangwe.",
    tryAsking: "Dipotso tse di botswang gantsi:",
    placeholder: "Botsa tshedimosetso e nngwe ka bothata kgotsa thuto…",
    listening: "Ke reeditse…",
    thinking: "Ke a akanya…",
    listenError: "Ga ke a go utlwa — tsweetswee leka gape.",
    voiceUnsupported: "Go bua ka lentswe ga go tshegediwe mo sebatling seno.",
    topicLabels: {
      library: "Laeborari ya Dithuto",
      maths: "Kago ya Kitso ya Motheo",
      flo: "Diphitlhelelo tsa Thuto ya Motheo",
      gli: "Sekekanyi sa Kakaretso sa Moithuti",
      behaviour: "Boitshwaro",
      ecology: "Dinane tsa Ikoekelo ya Selegae",
      dbe: "Melawana, Tlhatlhobo, le Metswedi",
      science: "Saense le Diphitlhelelo",
    },
    topicHints: {
      behaviour: "Dingwaga le dikgato, botho, maikutlo, mekgwa le go siamela sekolo.",
      maths: "Kamano ya gore bana ba aga jang kitso ya mmele, ya loago le ya tlhaloganyo.",
      lessons: "Go bala, dipalo, khouto, pabalesego mo tseleng, saense le dikgono tsa botshelo.",
    },
    overviewAction: "Botsa ECD AI ka seno",
    replyWithin: "Araba mo metsotsoaneng e",
    restartLabel: "Botsa potso e ntšha",
    topicGuides: {
      library: [
        { title: "Procedural Fluency", summary: "Dipalo (Numeracy), Dikarolo tsa Dipalo (Mathematical Areas) le Puisano e e Nonofileng (Effective Communication).", question: "Procedural Fluency e akaretsa eng mo Laeboraring ya Dithuto?" },
        { title: "Learning the Basics", summary: "Ka Numeracy, baithuti ba ithuta (a) go bala dipalo ka molomo le go ikatisa gape, (b) go kwala dipalo tsa motheo 1–10, 11–20 le 21–30, (c) go kwala ditshupetso + − × % le =, le (d) go thala dibopego tsa motheo: sediko, khutlonnetsepa, khutlonnetshethata le khutlotharo. Ka Literacy, baithuti ba ithuta (a) go bala ka molomo le go ikatisa gape ditumanosi le alfhabete, le (b) go kwala le go ikatisa gape ditumanosi le alfhabete.", question: "Ngwana wa me wa dingwaga 04–07 o tla ithuta eng mo Learning the Basics? Tsweetswee tlhalosa go bala le go kwala le dipalo ka go farologana." },
      ],
      flo: [
        { title: "Pego ya Kgatelopele ya Ngwana", summary: "Dipego tsa dingwaga tsa 04–05 le 06–07 di kopanya temogo ya motshameko le kutlwisiso ya dipalo.", question: "Nka buisana jang le Pego ya Kgatelopele ya ngwana wa me?" },
        { title: "Pego ya FLC", summary: "Sephetho sa 1–10 se sobokanya bosupi jo bo leng teng mme se tshitshinya tsela e e maleba ya go ya pele.", question: "Ke tshwanetse go tlhaloganya le go dirisa jang Pego ya FLC?" },
      ],
      gli: [
        { title: "Inter-Play", summary: "", headingless: true, question: "Nka dirisa jang sekekanyi sa Inter-Play go lemoga ngwana wa me?", items: [
          { title: "Exploratory Play", detail: "Bana ba dirisa dikutlo tsa bone go ama, go leba, go reetsa le go tshwara dilo go itse gore ke eng le gore di dira jang. Lemoga ka fa ba rulaganyang, ba bapisang le ba balang se ba se fitlhelang ka teng." },
          { title: "Construction Play", detail: "Bana ba aga ka dibloke, mabokose, dibopego le didiriswa tse di dirisiwang gape. Go bontsha ka fa ba dirisang sebopego, bogolo, tekatekano, go lekanya le go bala ka teng go rulaganya le go aga." },
          { title: "Creative Play", detail: "Bana ba thala, ba penta, ba bopa, ba opela mme ba dira dilo ka tsela ya bone. Go bontsha ka fa ba dirisang mebala, dipaterone, dibopego le dipalo go tlhalosa dikakanyo tsa bone ka teng." },
          { title: "Physical & Locomotive Play", detail: "Bana ba taboga, ba tlola, ba palama, ba raga mme ba latlhela. Go bala dikgato, ditlolo kgotsa diraga — sekai ka bobedi — go aga morethetho, tatelano le kutlwisiso ya dipalo ka go tsamaya." },
          { title: "Fantasy Play", detail: "Bana ba itira mme ba tsaya dikarolo, jaaka go tsamaisa lebenkele le lennye kgotsa ntlo. Go bontsha ka fa ba dirisang bontsi, madi, nako le go emela ditshono ka teng mo botshelong jwa letsatsi le letsatsi." },
          { title: "Word Play", detail: "Bana ba tshameka ka medumo, diraeme, dipina le maina a dipalo. Go bontsha ka fa ba dirisang mafoko a go bala, tatelano ya dipalo le puo ya dipalo ka bonolo ka teng." },
        ] },
        { title: "Mekgwa ya go Ithuta (Styles of Learning)", summary: "", headingless: true, question: "Nka itse jang mokgwa wa go ithuta o o tshwanelang ngwana wa me?", items: [
          { title: "Visual", detail: "O ithuta botoka ka go bona ditshwantsho, mebala, dibopego le dipontsho." },
          { title: "Auditory", detail: "O ithuta botoka ka go reetsa, go bua, dipina le diraeme." },
          { title: "Kinaesthetic", detail: "O ithuta botoka ka go ama, go tsamaya, go aga le go dira." },
        ] },
        { title: "Botlhale jo bo Farologaneng (Multiple-Intelligences)", summary: "", headingless: true, question: "Sekekanyi sa Botlhale jo bo Farologaneng se tlhalosa jang bokgoni jwa ngwana wa me?", items: [
          { title: "A. Kutlwisiso ya Ditsamaiso tsa Thekenoloji", detail: "• Didiriswa (Tools) — go dirisa didiriswa go fetsa ditiro bonolo le ka bonako.\n• Maatla le Taolo (Energy & Control) — Motlakase: bokgoni jwa go tlhagisa maatla gongwe le gongwe fa a ka bonwang gone mo go rona. Mechanism: bokgoni jwa go tsamaisa metšhini gore e re direle tiro." },
          { title: "B. Go Bala le go Kwala (Literacy)", children: [
            { title: "Go Baakanya Tatelano ya Ditlhaka (Fix the Order of Alphabets)", detail: "Bokgoni jwa go baakanya tatelano ya ditlhaka le dipalo." },
            { title: "Bokgoni jwa go Bala le go Kwala (Ability to Read and Write)", detail: "Bokgoni jwa go bala le go kwala." },
          ] },
          { title: "C. Kutlwisiso ya Dipalo (Number Sense)", children: [
            { title: "Go Bala Dipalo (Counting)", detail: "Bokgoni jwa go oketsa, go ntsha, go atisa le go kgaoganya dipalo. 'Go bala' mo go kaya: Verbal Counting, Object Counting, Counting All, Counting On, Counting Backwards, Counting in Groups, Subitising le Ordinal Counting." },
          ] },
          { title: "D. Khouto (Coding)", detail: "Re latela tiriso e e nonofileng ya Scratch, Blockly, Cryptography le Micro:bit — le gore bana ba dirisa diloop, diphetogo (variables), difankshene, Math le dikakanyo tse dingwe tsa khoutu kgapetsakgapetsa.", children: [
            { title: "Go Khouta ka Scratch (Coding with Scratch)", detail: "Tikologo ya go khouta ka dibloke mo bana ba manyang dibloke tsa mebala go dira dipolelo, metshameko le dianimeshene. E aga bokgoni jwa tatelano, ditiragalo le diloop ntle le go kwala khoutu." },
            { title: "Go Khouta ka Blockly (Coding with Blockly)", detail: "Morulaganyi wa khoutu ka dibloke mo bana ba gogang le go mannya dibloke go aga lenaneo — morulaganyi o o tsentsweng ga o tlhoke inthanete. E dira gore ditatelano, diloop, diphetogo (variables) le difankshene di bonale gore ngwana a di bale, a di fetole mme a di tlhalose." },
            { title: "Cryptography", detail: "Go Tharabolola Ditlhaka go tswa mo Dipalong le Go Tharabolola Dipalo go tswa mo Ditlhakeng — kamano e dipalo di nang le yona le ditlhaka. Maikaelelo a nako e telele ke go kgontsha bana go fitlha tshedimosetso e e botlhokwa le go dira one-time passwords (OTPs)." },
            { title: "Go Dirisa Micro:bit (Using a Micro:bit)", detail: "BBC micro:bit ke khomphiutha e nnye e bana ba e khoutang ka dibloke kgotsa JavaScript. Gridi ya yona ya LED ya 5×5, konopo A le B, maekorofouno, speaker, disentara le radio di kgontsha bana go bona khoutu ya bone e laola didiriswa tsa nnete." },
          ] },
          { title: "E. Go Rarabolola Mathata (Problem Solving)", children: [
            { title: "Patlisiso (Inquiry)", detail: "Bokgoni jwa go dirisa ditsamaiso le bokgoni jwa thekenoloji ka maitsholo le boikarabelo, ka maano a a maleba a tshedimosetso le puisano." },
          ] },
        ] },
        { title: "Bokgoni jwa Botlhale (Smart Skills)", summary: "", headingless: true, question: "Nka lemoga le go tshegetsa jang Bokgoni jwa Botlhale jwa ngwana wa me?", items: [
          { title: "Picture Smart", detail: "Bokgoni jwa go taka setshwantsho ka go anela dinaane." },
          { title: "Body Smart", detail: "Bokgoni jwa go dirisa le go laola seatla kgotsa mmele go tlhalosa bokao." },
          { title: "Music Smart", detail: "Bokgoni jwa go itumelela le go etsisa mmino, go lemoga dipaterone tsa mmino, go di gopola le go di fetola, go kwala dipina, go opela le go letsa diletso." },
          { title: "Word Smart", detail: "Bokgoni jwa go dirisa puo sentle, ka molomo kgotsa ka go kwala, kgotsa go tlhalosetsa ba bangwe dikakanyo." },
          { title: "Number Smart", detail: "Bokgoni jwa go dira ka dipalo, go rarabolola mathata, go akanya ka thulaganyo, go bala le go dira dikakanyo tse di nang le thulaganyo." },
          { title: "Self Smart", detail: "Bokgoni jwa go itlhaloganya le go dira le wena ka bowena, go fitlhelela maikutlo a gago a ka teng, go itse dinonofo le ditekanyetso tsa gago, le go dira go ya ka kitso eno ya bowena." },
          { title: "People Smart", detail: "Bokgoni jwa go tsalana, go tlhaloganya le go dira mmogo le bana ba bangwe." },
          { title: "Nature Smart", detail: "Bokgoni jwa go farologanya dilo tse di tshelang le go nna kelotlhoko ka tikologo ya tlhago e o leng mo go yone." },
        ] },
        { title: "Patlisiso (Inquiry)", summary: "Tsamaiso ya kakaretso ya go tla ka dikakanyo ka lefatshe la tlholego le go leka dikakanyo ka diteko — kgotsa \"Saense mo Tirong\". Mo bongwaneng, bana ba tshwanetse go akarediwa mo dipatlisisong tsa saense.", headingless: true, question: "Sekekanyi sa Patlisiso ke eng, mme patlisiso ya saense e dira jang mo bongwaneng?" },
        { title: "Boitshwaro jwa Ngwana", summary: "", headingless: true, question: "Sekekanyi sa Boitshwaro jwa Ngwana se golaganyang jang le ditemogo tsa boitshwaro jwa ngwana wa me?", items: [
          { title: "Botho (Individuality)", detail: "Bokgoni jwa go bontsha botho jo bo farologaneng, dilo tse a di ratang, maatla a gagwe, lebelo la gagwe le mekgwa ya go ithuta e a e ratang. Lemoga se ngwana a boelang go sone le se a se tilang." },
          { title: "Maikutlo a a Fetofetogang (Mood Swings)", detail: "Bokgoni jwa go lemoga le go bitsa maikutlo a a fetofetogang, le go ritibala ka thuso e e ritibetseng. Lemoga se se simololang phetogo, nako ya yona le se se thusang ngwana go ritibala." },
          { title: "Go Siamela Sekolo (School Readiness)", detail: "Bokgoni jwa go lekalekanya ditlhokego tsa mmele, maikutlo, tlhokomelo, setšhaba le kutlwisiso ya ntlha ya dipalo tsa sekolo, ka tshehetso ya lelapa le sekolo." },
        ] },
      ],
      behaviour: [
        { title: "Dingwaga le Dikgato", summary: "Tebokakaretso ya kgolo, puisano, maikutlo le boikemelo go ya ka dingwaga, go dumela gore ngwana mongwe le mongwe o gola ka tsela ya gagwe.", question: "Tsweetswee tlhalosa Dingwaga le Dikgato tsa ngwana wa me le se nka se lemogang." },
        { title: "Botho jo bo Kgethegileng", summary: "Tlhaloganya botho, dikgatlhego, bokgoni, lebelo le tsela e ngwana a ratang go ithuta ka yone.", question: "Nka tlhaloganya le go tshegetsa jang botho jo bo kgethegileng jwa ngwana wa me?" },
        { title: "Mefuta ya Mmele", summary: "Bua ka dipharologano tsa mmele ka tlotlo, ntle le go atlhola bokgoni kgotsa kgolo ka sebopego.", question: "Nka bua jang ka mefuta ya mmele le kgolo ya ngwana ka tlotlo?" },
        { title: "Mekgwa ya go Ja", summary: "Sekaseka mekgwa, go leka dijo le ditsela tse di bonolo tsa go araba matshwenyego a go ja.", question: "Nka tshegetsa jang mekgwa e e siameng ya go ja ntle le go gatelela ngwana?" },
        { title: "Go Robala", summary: "Akanya ka mekgwa e e maleba ya dingwaga, go tlhomama le tikologo e e ka amang boroko.", question: "Nka aga jang mokgwa o o tshegetsang wa go robala wa ngwana wa me?" },
        { title: "Dikamano", summary: "Nonotsha kamano ya motsadi le ngwana ka go reetsa, motshameko, tlhokomelo le melelwane e e bonolo, go akaretsa tirisanommogo, boikemelo le kgomotso mo dingwageng di le 2–3.", question: "Nka nonotsha jang kamano ya me le ngwana? Tsweetswee akaretsa kaelo ya Kamano ya Mme le Ngwana mo dingwageng di le 2–3 ka tirisanommogo, boikemelo le kgomotso." },
        { title: "Go Fetofetoga ga Maikutlo", summary: "Tlhaloganya maikutlo a a fetogang jaaka dilo tse di lemogwang, mme o arabe ka kagiso ntle le go dira tlhatlhobo ya bolwetse.", question: "Ke tshwanetse go araba jang go fetofetoga ga maikutlo ga ngwana wa me?" },
        { title: "Go Siamela Sekolo", summary: "Leba mmele, maikutlo, tlhokomelo, botsalano le kitso ya dipalo mmogo le tshegetso ya lelapa le sekolo.", question: "Nthuse go tlhaloganya go siamela sekolo ga ngwana wa me le tsela e re ka tswelelang ka yone." },
        { title: "Go Simolola Sekolo — Karolo 1", summary: "Go tlwaela sekolo: boitshwaro, motshameko, mekgwa e e gomotsang le go dirisana le morutabana.", question: "Tsweetswee tlhalosa Go Simolola Sekolo Karolo 1: batsadi le barutabana ba ka tshegetsa jang ngwana yo o sokolang ka boitshwaro le go tlwaela sekolo?" },
        { title: "Go Simolola Sekolo — Karolo 2", summary: "Go siamela go bala: puo, mainane, ditlhaka, go thala le go ikatisa ka motshameko ntle le kgatelelo.", question: "Tsweetswee tlhalosa Go Simolola Sekolo Karolo 2: nka thusa jang ngwana wa me go siamela go bala le fa a sokola go bala?" },
        { title: "Go Simolola Sekolo — Karolo 3", summary: "Tshegetso e e maleba: lemoga matshwenyego a thuto, maikutlo, pono kgotsa kutlo mme o dirisane le sekolo le baitseanape.", question: "Tsweetswee tlhalosa Go Simolola Sekolo Karolo 3: batsadi le barutabana ba tshwanetse go lemoga eng, mme ba batle thuso ya baitseanape leng?" },
      ],
      ecology: [
        { title: "Maitemogelo a Motshameko mo Botshelong jwa Nnete", summary: "Kgolo ya dikgono tsa bana tsa go aga, fa:\n\na) Ba itlhophela dilo tsotlhe tsa motshameko.\n\nb) Ba dumalana ka thulaganyo ya setlhogo sa tiragalo yotlhe.\n\nc) Ba tlhaloganya mmogo dikarolo tsa ba ba tsayang karolo.\n\nd) Ba na le kutlwisiso e e bonalang ya dipalo malebana le nako e tiragalo e tla e tsayang.\n\ne) Ba itse maikaelelo a konokono a botlhe ba batlang go a fitlhelela kwa bokhutlong.\n\nf) Kutlwisiso ya kakaretso ya dipalo e gola ka tlholego go tswa mo maitemogelong otlhe, go simolola go fitlha kwa bokhutlong.", question: "Maitemogelo a Motshameko mo Botshelong jwa Nnete a godisa jang dikgono tsa bana tsa go aga?" },
      ],
      dbe: [
        { title: "Tokomane ya Melawana", summary: "", headingless: true, question: "Ke ditokomane dife tsa melawana tse di kaelang ditiro tsa ECDcoding tsa bana?", items: [
          { title: "Melawana le CAPS", detail: "Kamano ya ditiro tsa ECDcoding le melawana ya Lefapha la Thuto ya Motheo le CAPS mo dikeregeng tsa ntlha." },
          { title: "Khouto le Robotiki ya Grade R – 3", detail: "Melawana e e laolang Information Technology, Coding le Robotics ya Grade R – 3 mo Aforika Borwa e rulagantswe ka fa tlase ga Foundation Phase ya Curriculum and Assessment Policy Statement (CAPS) e e tsamaywang ke Lefapha la Thuto ya Motheo." },
        ] },
        { title: "Selekanyo sa Tlhatlhobo ya Borutegi", summary: "Ka fa kgatelopele ya morutwana e tlhatlhobiwang ka teng go ya ka ditebelelo tsa CAPS tsa Grade R – 3, go dirisiwa temogo mo motshamekong le Pegelo ya Kgatelopele ya Morutwana le Pegelo ya FLC.", question: "Kgatelopele ya morutwana e tlhatlhobiwa jang go ya ka selekanyo sa kereiti ya gagwe?" },
        { title: "Metswedi", summary: "", headingless: true, question: "ECD AI e dirisa metswedi efe mo kaelong ya yona?", items: [
          { title: "CAPS Mathematics Grade R – 3", detail: "Curriculum and Assessment Policy Statement ya Lefapha la Thuto ya Motheo ya Dipalo tsa Foundation Phase." },
          { title: "DBE Numeracy Handbook for Foundation Phase Teachers", detail: "Buka ya Lefapha la Thuto ya Motheo ya go ruta dipalo mo Grade R – 3." },
          { title: "Draft CAPS Coding and Robotics Grade R – 3", detail: "Thutopoelelo ya sekao ya Lefapha la Thuto ya Motheo ya Coding le Robotics mo Foundation Phase (Mopitlwe 2021)." },
          { title: "Plan and Conduct Assessment", detail: "Kaedi ya Lefapha la Thuto ya Motheo ya go rulaganya le go dira tlhatlhobo ya barutwana." },
          { title: "Why Kids Still Need to Learn to Code in the Age of AI", detail: "Pampiri ya Raspberry Pi Foundation ka Philip Colligan, Mark Griffiths le Veronica Cucuiat (Seetebosigo 2025)." },
        ] },
      ],
      science: [
        { title: "Go Dirisa Didirisiwa tsa Motheo (Using Basic Tools)", summary: "Baithuti ba dirisa didirisiwa tsa motheo le didiriswa tse di amanang le tsone go tlhama sengwe se se mosola, kgotsa go fetola le go tokafatsa se se setseng se le teng. Dirisa didirisiwa tse di tshwanetseng dingwaga tsa ngwana ka tlhokomelo ya mogolo.", question: "Baithuti ba dirisa jang didirisiwa tsa motheo go tlhama kgotsa go tokafatsa sengwe se se mosola?" },
        { title: "Dipatlisiso tsa Motho le Setlhopha (Individual & Group Inquiries)", summary: "Rotloetsa baithuti go akanya le go dira ka bobone kgotsa ka ditlhopha, ba dirisa tikologo e ba goletseng mo go yone ka kelotlhoko. Maitemogelo a go dira ka diatla le go leka dipharologano tsa dibopego a ba thusa go aga Kitso ya Mmele le Kitso ya Loago.", question: "Dipatlisiso tsa motho le tsa setlhopha di aga jang Kitso ya Mmele le Kitso ya Loago?" },
        { title: "Go Akanya ka Kelotlhoko le ka Boitlhamedi (Critical & Creative Thinking)", summary: "Thusa baithuti go aga le go aga gape kitso ya bone ka maitemogelo a a farologaneng a go dira ka diatla. Ba rotloetse go sekaseka tshedimosetso ka thelelo le ka ditsela tse di farologaneng, go dira ka bobone le go tlhalosa dikakanyo tsa bone ka botlalo.", question: "Maitemogelo a go dira ka diatla a rotloetsa jang go akanya ka kelotlhoko le ka boitlhamedi?" },
        { title: "Go Kopanya Kitso le Tiragatso (Aligning Knowing & Doing)", summary: "Kopanya se baithuti ba se itseng le se ba se dirang. Rotloetsa go akanya le go dira mmogo le baithuti ba bangwe, batsadi kgotsa barutabana ka ECDcoding.", question: "ECDcoding e kopanya jang kitso ya baithuti le tiragatso?" },
        { title: "Diphologolo", summary: "", headingless: true, question: "Ngwana wa me o ithuta eng ka Diphologolo mo Saense le Diphitlhelelo?", items: [
          { title: "Diphologolo tsa Mo Gae", detail: "Diphologolo tse di nnang le batho, jaaka matšape, dikatse, dikgomo, diphooku le dikoko. Bana ba ithuta go di bitsa ka maina, go tlhalosa se di lebegang ka teng le gore di tlhokomelwa jang." },
          { title: "Diphologolo tsa Naga", detail: "Diphologolo tse di nnang mo nageng, jaaka ditau, ditlou le diphofu. Bana ba di bapisa le tsa mo gae mme ba lemoga gore nngwe le nngwe e nna kae." },
          { title: "Bana le Bagolo", detail: "Dinyoronyana le batsadi ba tsona. Bana ba tlhakanya e monnye le e mogolo mme ba bona kamano ya diphologolo di golang ka teng. Karolo ya Generate Young e ka tlatsa setshwantsho sa nyoronyana se se tlhaelang mo pokelong." },
        ] },
        { title: "Motho", summary: "", headingless: true, question: "Ngwana wa me o ithuta eng ka Motho mo Saense le Diphitlhelelo?", items: [
          { title: "Dikutlo tse Dtlhano", detail: "Go bona, go reetsa, go nkha, go laka le go ama. Bana ba dirisa dikutlo tsa bona go sekaseka dilo tse di ba dikologileng mme ba bolele se ba se lemogang." },
          { title: "Mmele wa Me", detail: "Dikarolo tsa mmele le gore nngwe le nngwe e re thusa eng, go buiwa ka tlotlo go dirisa mmele wa mosimane le wa mosetsana.", children: [
            { title: "Mmele wa Mosimane", detail: "Setshwantsho sa mmele wa mosimane se bana ba se dirisang go bitsa dikarolo tsa mmele le gore nngwe le nngwe e ba thusa eng." },
            { title: "Mmele wa Mosetsana", detail: "Setshwantsho sa mmele wa mosetsana se bana ba se dirisang go bitsa dikarolo tsa mmele le gore nngwe le nngwe e ba thusa eng." },
          ] },
        ] },
        { title: "Dividio", summary: "", headingless: true, question: "Ke dife dibidio tse ngwana wa me a di lebileng mo Saense le Diphitlhelelo?", items: [
          { title: "Boloji le Tlhago", detail: "Dibidio tse di khutshwane ka dilo tse di tshelang le ka tlhago, tse di dirisiwang go simolola puisanyo ka se ngwana a se bonyeng." },
          { title: "Dividio tsa Tikologo ya Mo Gae", detail: "Dibidio ka jang, bojang le botshelo jwa mo metsing gaufi le gae, gore bana ba bapise se ba se bileng le se ba ka se fumanang kwa ntle." },
        ] },
      ],
      maths: [
        { title: "Kitso ya Mmele", summary: "Kitso e bana ba e agang ka maitemogelo a a tlhomamileng a motshameko le go dira ka diatla ka dilo le tikologo ya bona.", headingless: true, question: "Tsweetswee tlhalosa Kitso ya Mmele mo Kago ya Kitso ya Motheo — bana ba aga jang kitso ka motshameko wa diatla?", items: [
          { title: "Go Bala Dilo (Counting Objects)", detail: "Baithuti ba dirisa dikutlo le mmele ka go ama, go kgoma le go bona dilo fa ba di bala, le go tlola kgotsa go letsa diatla gangwe mo palong nngwe le nngwe." },
          { title: "Go Dirisa Procedural Fluency", detail: "Baithuti ba Grade 1 – 3 ba sekaseka go Tlhakanya, go Ntsha, go Atisa le go Kgaoganya dipalo ka motshameko o o sa rulaganeng." },
          { title: "Go Dirisa Dipharologano tsa Dibopego", detail: "Baithuti ba kokoanya tshedimosetso mo tikologong ya bona, ba leka dipharologano tsa dibopego mme ba fitlhela dilo tse disha ka lefatshe le le ba dikologileng." },
          { title: "Bogolo jwa Lefelo (Place Value)", detail: "Bogolo jwa digit go ya ka lefelo le e leng mo go lone mo palong — units, tens le hundreds — go dirisiwa Base Ten Blocks.", children: [
            { title: "Grade R", detail: "Units kgotsa single digits fela — bokgoni jwa go bala go tswa go 1 – 10, le go sekaseka dipalo tse dikgolo, sekai 10 – 20 le 20 – 30." },
            { title: "Grade 1", detail: "Units kgotsa single digits fela — bokgoni jwa go bala go tswa go 1 – 100, le go sekaseka dipalo tse dikgolo, sekai 1 – 50 le 60 – 100." },
            { title: "Grade 2", detail: "Tens le Units fela — go rulaganya le go rulaganya gape tens le units, le bokgoni jwa go bala go tswa go 10 – 100." },
            { title: "Grade 3", detail: "Hundreds, Tens le Units — go rulaganya le go rulaganya gape hundreds, tens le units, le bokgoni jwa go bala go tswa go 100 – 1000." },
          ] },
        ] },
        { title: "Kitso ya Loago", summary: "Kitso e bana ba e agang ka maitemogelo a ba a arolelanang, puisano le mekgwa e ba e ithutang go tswa mo baneng ba bangwe, barutabana le tikologo ya bona.", headingless: true, question: "Tsweetswee tlhalosa Kitso ya Loago le dikarolo tsa yone tse nne tsa go ithuta.", items: [
          { title: "Maina a Dipalo le Tatelano ya go Bala", detail: "Baithuti ba ithuta maina a dipalo le tatelano ya go bala ka go ikatisa le go boeletsa, ba dirisa diraeme tsa go bala, dipina le metshameko." },
          { title: "Puo ya Dipalo, Matshwao le Mekgwa", detail: "Baithuti ba dirisa puo ya go tlhakanya, go ntsha, go atisa, go kgaoganya le tekatekano mo ditirong tsa letsatsi le letsatsi. Ba ithuta matshwao a +, −, ×, ÷ le = ka go kopana le dipalo kgapetsakgapetsa, mme ba dirisa calculaters fa go le maleba, bogolo jang mo dipalong tse dikgolo." },
          { title: "Go Ithuta Puo ya Selekanyo sa Dipalo", detail: "Baithuti ba ithuta mafoko a jaaka grouping, regrouping, hundreds, tens, units, place value, two-digit numbers, single digits, compose le decompose. Ba ikatisa go lemoga le go kwala hundreds, tens le units mo dipalong." },
          { title: "Go Ithuta le go Ikolaganya le Baithuti ba Bangwe", detail: "Baithuti ba ithuta go tswa go ba bangwe; ba lemoga le go bitsa dibopego tsa two-dimensional jaaka circles, triangles, squares le rectangles; mme ba buisana ka dikakanyo le diphitlhelelo ka innovation le go anela dinaane." },
        ] },
        { title: "Kitso ya Tlhaloganyo", summary: "Fa bana (a) ba akanya ka se ba se itseng, (b) ba tlhalosa mokgwa wa bone wa dipalo ka molomo, mme (c) ba kgona go bolelela ba bangwe gore ba itsa jang se ba se itseng. Bana tshwanetse go nna ba kgonne Kitso ya Mmele le Kitso ya Loago pele ga ba fitlha mo maemong a.", question: "Totsa ntlhalosa Kitso ya Tlhaloganyo — ke neng fa bana ba tshwanetse go nna ba kgonne Kitso ya Mmele le Kitso ya Loago?", headingless: true, items: [
          { title: "Dikamano", detail: "Barutwana ba tlhaloganya ditlhaloso tse di farologaneng le dikamano magareng ga go oketsa, go ntsha, go atisa le go kgaoganya." },
          { title: "Go Rulaganyetsa Ditiro tsa go Kwala Dipalo", detail: "Go netefatsa gore barutwana ba siametse go kwala dipalo.", children: [
            { title: "Lefelo la go Kwala", detail: "Didirisiwa tsa go kwala di teng, barutwana ba ntse sentle ka diatla tse di phepa, ba na le lefelo le le rulaganeng la go dira, mme go na le lesedi le le lekaneng." },
            { title: "Go Kwala Matshwao", detail: "Barutwana ba kwala ka tsela e e balegang gore ba bangwe ba bone sentle, mme ba dirisa sebaka sengwe le sengwe go kwala matshwao." },
            { title: "Go Ithuta ka go Leka", detail: "Barutwana ga ba solofelwe go nepa tsotlhe ka lekgetlo la ntlha, mme bothakga jwa go bopa matshwao ga bo gatelelwe thata." },
            { title: "Go Kwala mo Moyeng", detail: "Barutwana ba kwala palo “mo moyeng” ka monwana ba ntse ba tlhalosa mokgwa wa go e kwala ka molomo." },
          ] },
          { title: "Melao le Maano a go Bala", detail: "Kitso ya melao le maano a go bala, jaaka go bala go tswelela le go bala morago, e e bonwang ka tirisano ya mmele le ya loago le tikologo." },
          { title: "Dinomoro tse di Nosi le tse Dintsi", detail: "Barutwana ba lemoga boleng jwa dinomoro tse di nosi le tse dintsi mo mophatong wa dipalo o o beetsweng mophato." },
          { title: "Tiriso ya Kitso e e Leng Teng", detail: "Kitso ya ka gare e barutwana ba e itirelang: ba bona tshedimosetso go tswa mo go se ba se bonang, ba itlhamela dikarabo go tlhalosa se ba se boneng, ba akanya ka se ba se dirang, ba bolela dikakanyo tsa bone mme ba tlhaloganya dikakanyo tsa ba bangwe." },
        ] },
      ],
      lessons: [
        { title: "Verbal Testing Space", summary: "Baithuti ba tlhalosa ditshwantsho go ikatisa go lemoga, puisano, boitshepo le go latela ditaelo.", question: "Ngwana wa me o tshwanetse go dirisa jang Verbal Testing Space?" },
        { title: "Assignments", summary: "Ditiro tse di maleba tsa dingwaga di thusa bana go dirisa dikakanyo fa bagolo ba lemoga tlhaloganyo.", question: "Assignments di ka nthusa jang go tlhaloganya le go tshegetsa go ithuta ga ngwana?" },
        { title: "Pego ya FLC", summary: "Sephetho sa 1–10 se sobokanya bosupi jo bo leng teng mme se tshitshinya tsela e e maleba ya go ya pele.", question: "Ke tshwanetse go tlhaloganya le go dirisa jang Pego ya FLC?" },
        { title: "Khouto le Thekenoloji", summary: "Khouto, Blockly, Scratch le Micro:bit di godisa tlhaloganyo, boitlhamedi le tharabololo ya mathata.", question: "Ke thuto efe ya thekenoloji ya ECDcoding e e siametseng dingwaga tsa ngwana wa me?" },
        { title: "Users' Reviews", summary: "Batsadi, barutabana le baagi ba ECD ba arolelana ditemogo le kaelo e e agang ka kgatelopele.", question: "Nka dirisa jang Users' Reviews go tshegetsa kgatelopele ya ngwana wa me?" },
        { title: "Learning the Basics", summary: "Sekaseka go bala, dipalo, pabalesego mo tseleng, dipalangwa, saense, dikgono tsa botshelo le thekenoloji. Go bana ba dingwaga 08–12, Numeracy e akaretsa Verbal Testing Space ya go tlhakanya, go ntsha, go atisa le go kgaoganya dipalo, le go rarabolola mafoko a dipalo (number words); Literacy e akaretsa go bala le go kwala.", question: "Ngwana wa me o tshwanetse go simolola ka thuto efe ya Learning the Basics, mme ka ntlha yang?" },
      ],
    },
    faqs: {
      library: [
        "Ngwana wa me wa dingwaga 04–07 o tla tlhaganediwa ka eng mo Dipalong le Go Bala le go Kwala?",
        "Nka fitlhela Knowledge Base Carousel kae?",
      ],
      flo: [
        "Dipego tsa 04–05 le 06–07 di farologana jang?",
        "Pego ya FLC e balwa jang?",
      ],
      gli: [
        "Sekekanyi sa Kakaretso sa Moithuti se latela eng?",
        "Nka dirisa jang sekekanyi sa Inter-Play go lemoga ngwana wa me?",
        "Sekekanyi sa Patlisiso ke eng, mme ke neng fa patlisiso ya saense e le botlhokwa mo bongwaneng?",
      ],
      behaviour: [
        "Ke dikgato dife tsa kgolo tse ke tshwanetseng go di lebelela mo dingwageng tsa ngwana wa me?",
        "Nka tlhaloganya jang botho le boitshwaro jwa ngwana wa me?",
        "Nka tshegetsa jang mekgwa e e siameng ya go ja le go robala?",
        "A go fetofetoga ga maikutlo go tlwaelegile mo dingwageng tsa ngwana wa me?",
        "Nka nonotsha jang kamano ya me le ngwana wa me?",
        "Nka itse jang gore ngwana wa me o siametse go simolola sekolo?",
        "A mefuta ya mmele e ama kgolo ya ngwana?",
      ],
      ecology: [
        "Dinane tsa Ikoekelo ya Selegae ke eng?",
        "Maitemogelo a Motshameko mo Botshelong jwa Nnete a godisa jang dikgono tsa go aga?",
        "Go rulaganya tiragalo ya motshameko go godisa jang kutlwisiso ya dipalo?",
      ],
      dbe: [
        "A ECDcoding e latela thutopoelelo ya CAPS?",
        "Porojeke e lokisetsa ngwana jang Grade R le Grade 1?",
        "Nka ithuta kae gontlhe ka melawana ya DBE ya bongwana jwa thuto?",
      ],
      science: [
        "Ngwana wa me o ka ithuta eng mo Saense le Diphitlhelelo?",
        "Ngwana wa me o ithuta jang ka dikutlo tse dtlhano?",
        "Ke diphologolo dife tse ngwana wa me a di bonang mo thutong?",
        "Thuto ya Motho e dira jang?",
      ],
      maths: [
        "Bana ba aga jang kitso ka dikeledi le motshameko wa diatla?",
        "Bana ba ithuta jang sechaba go tswa mo baneng ba bangwe le go tswa kwa barutabaneng?",
        "Bana ba dirisa jang dilo, jaaka dibopego tsa motheo, go akaretsa se ba se itseng?",
        "Kitso ya Tlhaloganyo ke eng, mme bana ba tlhalosa jang mokgwa wa bone?",
        "Ke neng fa Kitso ya Mmele le ya Loago e tshwanetse go nna pele ga Kitso ya Tlhaloganyo?",
        "Nka tshegetsa jang kago ya kitso ya ngwana wa me gae?",
      ],
    },
  },
} as const;

const TOPIC_ORDER: CopilotTopic[] = ["library", "maths", "science", "ecology", "behaviour", "gli", "flo", "dbe"];

const AFRIKAANS_STARTING_SCHOOL_COPY = {
  ...COPILOT_COPY.en,
  overviewAction: "Vra ECD AI hieroor",
  topicLabels: { ...COPILOT_COPY.en.topicLabels, behaviour: "Kindergedrag", science: "Wetenskap en Ontdekking" },
  topicGuides: {
    ...COPILOT_COPY.en.topicGuides,
    behaviour: [
      ...COPILOT_COPY.en.topicGuides.behaviour.filter((guide) => !guide.title.startsWith("Starting School")).map((guide) => guide.title === "Relationships" ? {
        title: "Verhoudings",
        summary: "Versterk die ouer-kind-band deur te luister, te speel, sorg te bied en sagte grense te stel, insluitend samewerking, selfstandigheid en vertroosting op 2–3 jaar.",
        question: "Hoe kan ek my verhouding met my kind versterk? Sluit asseblief die moeder-kind-verhouding se leiding vir 2–3 jaar oor samewerking, selfstandigheid en vertroosting in.",
      } : guide),
      { title: "Skoolbegin — Deel 1", summary: "Aanpassing by die skool: gedrag, gunsteling-speletjies, gerusstellende roetines en samewerking met die onderwyser.", question: "Verduidelik asseblief Skoolbegin Deel 1: hoe kan ouers en onderwysers 'n kind ondersteun wat met gedrag en skoolaanpassing sukkel?" },
      { title: "Skoolbegin — Deel 2", summary: "Leesgereedheid: taal, stories, letters, teken en speelse oefening teen die kind se eie pas, sonder etikette of druk.", question: "Verduidelik asseblief Skoolbegin Deel 2: hoe kan ek my kind se leesgereedheid ondersteun en op leesprobleme reageer?" },
      { title: "Skoolbegin — Deel 3", summary: "Gepaste ondersteuning: let op aanhoudende leer-, emosionele, sig- of gehoorprobleme en werk saam met die skool en gekwalifiseerde kundiges.", question: "Verduidelik asseblief Skoolbegin Deel 3: wat moet ouers en onderwysers waarneem, en wanneer moet hulle professionele hulp vir skoolprobleme kry?" },
    ],
  },
};

const ExpoCopilot = ({ context, contextLabel, hideLauncher, open, onOpenChange }: ExpoCopilotProps) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setIsOpen = (value: boolean) => {
    onOpenChange ? onOpenChange(value) : setInternalOpen(value);
  };
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [feedback, setFeedback] = useState<Record<number, "up" | "down">>({});
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState<CopilotLanguage>("en");
  const [topic, setTopic] = useState<CopilotTopic>("library");
  const [displayedTopic, setDisplayedTopic] = useState<CopilotTopic>("library");
  const [expandedTopic, setExpandedTopic] = useState<CopilotTopic | null>(null);
  const [basicsExpanded, setBasicsExpanded] = useState(false);
  const [fluencyExpanded, setFluencyExpanded] = useState(false);
  const [openGuideItem, setOpenGuideItem] = useState<string | null>(null);
  const [openGuideSubItem, setOpenGuideSubItem] = useState<string | null>(null);
  const [openGuideSubSubItem, setOpenGuideSubSubItem] = useState<string | null>(null);
  const [attachment, setAttachment] = useState<{ name: string; text: string } | null>(null);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const { isAdmin } = useIsAdmin();
  // Admins are never capped, even while their session is still loading.
  const isGuest = !isAdmin && !authLoading && !user;
  const guest = useGuestAiCredits(isGuest);
  const [bonusLeft, setBonusLeft] = useState(() => {
    try { return Math.max(0, WELCOME_BONUS - JSON.parse(localStorage.getItem("ecd_ai_welcome_topics") || "[]").length); } catch { return WELCOME_BONUS; }
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Animate in after mount
  useEffect(() => {
    const t = setTimeout(() => setIsVisible(true), 800);
    return () => clearTimeout(t);
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTopic("library");
      setDisplayedTopic("library");
      setExpandedTopic(null);
      setBasicsExpanded(false);
      setFluencyExpanded(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, isMinimized]);

  // Visitors on paid credits spend 1 credit per minute of open chat
  useEffect(() => {
    if (isGuest && isOpen && !isMinimized && guest.freeQuestionsLeft === 0 && guest.credits > 0) {
      guest.startSpending();
    } else {
      guest.stopSpending();
    }
  }, [isGuest, isOpen, isMinimized, guest.freeQuestionsLeft, guest.credits, guest.startSpending, guest.stopSpending]);

  const copy = language === "af" ? AFRIKAANS_STARTING_SCHOOL_COPY : COPILOT_COPY[language] ?? COPILOT_COPY.en;



  const streamChat = useCallback(async (userMessages: Message[], ctx?: string) => {
    const resp = await fetch(`${SUPABASE_URL}/functions/v1/expo-copilot`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({ messages: userMessages, context: ctx, language, topic }),
    });

    if (!resp.ok || !resp.body) {
      const data = await resp.json().catch(() => ({}));
      if (resp.status === 429) throw new Error("Rate limit exceeded. Please try again shortly.");
      if (resp.status === 402) throw new Error(data.error || "Service unavailable.");
      throw new Error(data.error || "Failed to connect to Copilot.");
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let textBuffer = "";
    let assistantText = "";
    let done = false;

    // Seed assistant message
    setMessages((prev) => [...prev, { role: "assistant", content: "", topic }]);

    while (!done) {
      const { done: streamDone, value } = await reader.read();
      if (streamDone) break;
      textBuffer += decoder.decode(value, { stream: true });

      let newlineIdx: number;
      while ((newlineIdx = textBuffer.indexOf("\n")) !== -1) {
        let line = textBuffer.slice(0, newlineIdx);
        textBuffer = textBuffer.slice(newlineIdx + 1);
        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (!line.startsWith("data: ")) continue;
        const json = line.slice(6).trim();
        if (json === "[DONE]") { done = true; break; }
        try {
          const parsed = JSON.parse(json);
          const chunk = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (chunk) {
            assistantText += chunk;
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = { role: "assistant", content: assistantText, topic };
              return updated;
            });
          }
        } catch {
          textBuffer = line + "\n" + textBuffer;
          break;
        }
      }
    }
  }, [language, topic]);

  const sendMessage = useCallback(async (text: string, fromGuide = false) => {
    if ((!text.trim() && !attachment) || isLoading) return;

    // Visitors: 1 free typed question per day (sub-topic overviews don't count)
    if (isGuest && !fromGuide) {
      // Welcome bonus: 5 free questions for new visitors, one per topic
      const bonusUsed: string[] = JSON.parse(localStorage.getItem("ecd_ai_welcome_topics") || "[]");
      if (bonusUsed.length < WELCOME_BONUS && !bonusUsed.includes(topic)) {
        localStorage.setItem("ecd_ai_welcome_topics", JSON.stringify([...bonusUsed, topic]));
        setBonusLeft(WELCOME_BONUS - bonusUsed.length - 1);
      } else if (!guest.canAsk) {
        setPaywallOpen(true);
        return;
      } else {
        guest.registerQuestion();
      }
    }


    const content = attachment
      ? `${text.trim()}\n\n[Attached file: ${attachment.name}]\n${attachment.text}`.trim()
      : text;
    const userMsg: Message = { role: "user", content, topic };
    const newMessages = [...messages.filter((m) => !m.followUp), userMsg];
    setMessages(newMessages);
    setExpandedTopic(null); // collapse topic list so the chat (and answer) is visible
    setInput("");
    setAttachment(null);
    setIsLoading(true);

    try {
      // only send messages with text: guide panels can hold an empty placeholder that the backend rejects
      await streamChat(newMessages.filter((m) => m.content.trim().length > 0), context);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Something went wrong.";
      toast.error(errMsg);
      setMessages((prev) => [...prev, { role: "assistant", content: `Sorry, I encountered an error: ${errMsg}`, topic }]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, context, isLoading, streamChat, attachment, isGuest, guest, topic]);

  // Rotate which single topic is visible in the picker (previous / next).
  const rotateTopic = useCallback((dir: 1 | -1) => {
    const idx = TOPIC_ORDER.indexOf(displayedTopic);
    const next = TOPIC_ORDER[(idx + dir + TOPIC_ORDER.length) % TOPIC_ORDER.length];
    setDisplayedTopic(next);
    setTopic(next); // keep the selected topic in sync so questions use the right guidance
    setExpandedTopic(null); // user must click the rotated topic to open its sub-list
    setBasicsExpanded(false);
    setFluencyExpanded(false);
    // leaving a topic closes its dropdown, so its lesson list is removed too
    setMessages((previous) => previous.filter((message) => !message.summaryTitle && !message.followUp && !message.promptFor));
    setOpenGuideItem(null);
    setOpenGuideSubItem(null);
    setOpenGuideSubSubItem(null);
  }, [displayedTopic]);

  const toggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error(copy.voiceUnsupported);
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = LANGUAGES.find((l) => l.code === language)?.voiceLang ?? "en-ZA";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join(" ");
      setInput(transcript);
    };
    recognition.onerror = () => {
      setIsListening(false);
      toast.error(copy.listenError);
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  // Words/phrases that make a file unsuitable for a child-education assistant
  const BLOCKED_TERMS = [
    "porn", "pornographic", "xxx", "nsfw", "nude", "nudes", "naked", "sex", "sexual", "sexy",
    "erotic", "erotica", "fetish", "escort", "brothel", "orgy", "masturbat", "genital", "penis",
    "vagina", "boobs", "rape", "incest", "paedophil", "pedophil", "child porn", "bestiality",
    "kill yourself", "suicide method", "self-harm", "cutting myself", "behead", "gore", "snuff",
    "terrorist attack", "bomb making", "how to make a bomb", "pipe bomb", "explosive device",
    "buy a gun illegally", "cocaine", "heroin", "meth", "methamphetamine", "ecstasy pills",
    "weed dealer", "gambling site", "betting tips", "credit card dump", "hack a password",
    "malware", "ransomware", "keylogger", "phishing kit", "fuck", "shit", "bitch", "cunt",
    "nigger", "faggot", "kaffir", "whore", "slut",
  ];

  const findBlockedTerm = (value: string) => {
    const lower = value.toLowerCase();
    return BLOCKED_TERMS.find((term) => lower.includes(term));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    // 1. Refuse pictures, music, videos and any other non-text media outright
    const mediaLike =
      /^(image|audio|video)\//.test(file.type) ||
      /\.(jpg|jpeg|png|gif|webp|bmp|tif|tiff|heic|heif|svg|ico|psd|ai|mp3|wav|m4a|aac|ogg|flac|wma|mid|midi|mp4|mov|avi|mkv|webm|wmv|flv|3gp|exe|dmg|apk|msi|bat|sh|zip|rar|7z|iso)$/i.test(
        file.name,
      );
    if (mediaLike) {
      toast.error("Pictures, music, videos and app files can't be attached. Please attach a text file (.txt, .md, .csv, .json) only.");
      return;
    }

    if (file.size > 1024 * 1024) {
      toast.error("Please attach a file smaller than 1 MB.");
      return;
    }

    const readable = /^(text\/|application\/json)/.test(file.type) || /\.(txt|md|csv|json)$/i.test(file.name);
    if (!readable) {
      toast.error("Only text files (.txt, .md, .csv, .json) can be attached to ECD AI.");
      return;
    }

    // 2. Refuse inappropriate file names
    if (findBlockedTerm(file.name)) {
      toast.error("That file name isn't appropriate for a children's learning assistant, so it was not accepted.");
      return;
    }

    try {
      const text = await file.text();

      // 3. Refuse files that are not really text (binary content disguised as text)
      // eslint-disable-next-line no-control-regex
      if (/[\u0000-\u0008\u000E-\u001F]/.test(text.slice(0, 4000))) {
        toast.error("That file isn't readable text, so it was not accepted.");
        return;
      }

      // 4. Refuse inappropriate content inside the file
      const blocked = findBlockedTerm(text.slice(0, 20000));
      if (blocked) {
        toast.error("This file contains content that isn't appropriate for a children's learning assistant, so it was refused.");
        return;
      }

      setAttachment({ name: file.name, text: text.slice(0, 8000) });
      toast.success(`Attached ${file.name}`);
    } catch {
      toast.error("Could not read that file.");
    }
  };

  const handleCopy = async (idx: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx((c) => (c === idx ? null : c)), 1500);
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  };

  const handleFeedback = (idx: number, value: "up" | "down") => {
    setFeedback((prev) => {
      const next = { ...prev };
      if (next[idx] === value) {
        delete next[idx];
        return next;
      }
      next[idx] = value;
      return next;
    });
    if (feedback[idx] !== value) {
      toast.success(value === "up" ? "Thanks for the thumbs up!" : "Thanks — we'll use this to improve.");
    }
  };

  if (!isVisible) return null;

  // Closing (or re-toggling) a dropdown removes the lesson list it produced from the chat.
  const clearLocalGuides = () => {
    setMessages((previous) => previous.filter((message) => !message.summaryTitle && !message.followUp && !message.promptFor));
    setOpenGuideItem(null);
    setOpenGuideSubItem(null);
    setOpenGuideSubSubItem(null);
  };

  const showLocalGuide = (guide: { title: string; summary: string; headingless?: boolean; items?: GuideItem[]; keepOpen?: boolean }) => {
    const t = displayedTopic;
    setTopic(t);
    setMessages((previous) => [
      ...previous.filter((message) => !message.summaryTitle && !message.followUp && !message.promptFor),
      { role: "user", content: guide.title, topic: t, promptFor: guide.title },
      { role: "assistant", content: "", topic: t, summaryTitle: guide.title, headingless: guide.headingless },
    ]);
    // keepOpen lets a list (e.g. the Grade R-3 row) stay visible so the next pick is one click away
    if (!guide.keepOpen) {
      setExpandedTopic(null);
      setBasicsExpanded(false);
      setFluencyExpanded(false);
    }
    setOpenGuideItem(null);
    setOpenGuideSubItem(null);
    setOpenGuideSubSubItem(null);
    window.setTimeout(() => {
      setMessages((previous) => previous.map((m) =>
        m.summaryTitle === guide.title && !m.content && !m.items ? { ...m, content: guide.summary, items: guide.items } : m,
      ));
      inputRef.current?.focus();
    }, 1200);
  };

  return (
    <div className={`fixed ${hideLauncher ? "bottom-24" : "bottom-6"} left-3 z-50 flex flex-col items-start gap-3 sm:left-6`}>
      {/* Chat Window */}
      {isOpen && (
        <Card
          className={`w-[min(38rem,calc(100vw-1.5rem))] overflow-hidden border border-primary/20 bg-card shadow-2xl transition-all duration-300 sm:w-[min(38rem,calc(100vw-3rem))] ${
            isMinimized ? "h-14" : "h-[min(700px,calc(100vh-7rem))]"
          } flex flex-col`}
        >
          {/* Header */}
          <CardHeader className="flex-shrink-0 rounded-t-lg bg-primary px-4 py-4 text-primary-foreground">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Bot className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-orange-400 rounded-full border border-primary animate-pulse" />
                </div>
                <div>
                  <p className="text-base font-bold leading-none">ECD AI</p>
                  {(contextLabel || context) && (
                    <p className="mt-1 text-sm leading-snug text-primary-foreground/80">
                      {contextLabel ?? `Context: ${context}`}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-primary-foreground hover:bg-primary-foreground/20"
                  onClick={() => setIsMinimized((m) => !m)}
                >
                  {isMinimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-primary-foreground hover:bg-primary-foreground/20"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            {!isMinimized && (
              <div className="mt-2">
                <Select value={language} onValueChange={(v) => setLanguage(v as CopilotLanguage)}>
                  <SelectTrigger className="h-12 w-full border-primary-foreground/30 bg-primary-foreground/10 px-4 text-sm text-primary-foreground hover:bg-primary-foreground/20">
                    <SelectValue placeholder="Language" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {LANGUAGES.map((l) => (
                      <SelectItem key={l.code} value={l.code} className="text-xs">
                        {l.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardHeader>

          {!isMinimized && (
            <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
              {/* Rotating topic picker: one topic at a time, rotated with arrows. */}
              <div className="flex-shrink-0 border-b border-border bg-muted/40 px-3 py-2.5">
                <div aria-label="ECD AI topic guides">
                  <div className="flex items-stretch gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Previous topic"
                      onClick={() => rotateTopic(-1)}
                      className="h-12 w-10 shrink-0 rounded-md bg-muted text-foreground hover:bg-muted/80"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      aria-expanded={expandedTopic === displayedTopic}
                      onClick={() => {
                        setTopic(displayedTopic);
                        clearLocalGuides();
                        setBasicsExpanded(false);
                        setFluencyExpanded(false);
                        setExpandedTopic((current) => (current === displayedTopic ? null : displayedTopic));
                      }}
                      className={`h-12 flex-1 justify-between rounded-md px-3 text-sm ${topic === displayedTopic ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"}`}
                    >
                      {copy.topicLabels[displayedTopic]}
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expandedTopic === displayedTopic ? "rotate-180" : ""}`} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Next topic"
                      onClick={() => rotateTopic(1)}
                      className="h-12 w-10 shrink-0 rounded-md bg-muted text-foreground hover:bg-muted/80"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                  {expandedTopic === displayedTopic && (
                    <div className="mt-2 max-h-60 space-y-1 overflow-y-auto rounded-md border border-border p-2 [mask-image:linear-gradient(to_bottom,#000_88%,transparent)]">
                      {copy.topicGuides[displayedTopic].map((guide) => (
                        <div key={guide.title}>
                        <Button
                          type="button"
                          variant="ghost"
                          aria-expanded={
                            displayedTopic === "library" && guide.title === "Learning the Basics"
                              ? basicsExpanded
                              : displayedTopic === "library" && guide.title === "Procedural Fluency"
                                ? fluencyExpanded
                                : undefined
                          }
                          onClick={() => {
                            if (displayedTopic === "library" && guide.title === "Learning the Basics") {
                              clearLocalGuides();
                              setFluencyExpanded(false);
                              setBasicsExpanded((current) => !current);
                              return;
                            }
                            if (displayedTopic === "library" && guide.title === "Procedural Fluency") {
                              clearLocalGuides();
                              setBasicsExpanded(false);
                              setFluencyExpanded((current) => !current);
                              return;
                            }
                            showLocalGuide(guide);
                          }}
                          disabled={isLoading}
                          className="h-auto w-full items-start justify-start gap-2 whitespace-normal rounded px-2 py-2 text-left"
                          title={guide.title}
                        >
                          <span aria-hidden="true" className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-primary" />
                          <span className="block">
                            <span className="block text-sm font-semibold text-foreground">{guide.title}</span>
                          </span>
                          {displayedTopic === "library" && guide.title === "Learning the Basics" && (
                            <ChevronDown className={`ml-auto mt-1 h-3.5 w-3.5 shrink-0 ${basicsExpanded ? "rotate-180" : ""}`} />
                          )}
                          {displayedTopic === "library" && guide.title === "Procedural Fluency" && (
                            <ChevronDown className={`ml-auto mt-1 h-3.5 w-3.5 shrink-0 ${fluencyExpanded ? "rotate-180" : ""}`} />
                          )}
                        </Button>
                        {displayedTopic === "library" && guide.title === "Learning the Basics" && basicsExpanded && (
                          <div className="ml-4 space-y-1 border-l border-border pl-2">
                            {GRADE_TITLES.map((grade) => (
                              <Button
                                key={grade}
                                type="button"
                                variant="ghost"
                                className={`h-auto w-full justify-start gap-2 px-2 py-2 text-sm ${
                                  grade === "Grade R" ? "bg-black text-white hover:bg-black/85" : "text-foreground"
                                }`}
                                disabled={isLoading}
                                onClick={() =>
                                  showLocalGuide({
                                    title: grade,
                                    summary: "",
                                    headingless: true,
                                    items: gradeLessons(grade),
                                  })
                                }
                              >
                                <span aria-hidden="true" className="assistant-ask h-2 w-2 shrink-0 rounded-full" />
                                {grade}
                              </Button>
                            ))}
                          </div>
                        )}
                        {displayedTopic === "library" && guide.title === "Procedural Fluency" && fluencyExpanded && (
                          <div className="ml-4 space-y-1 border-l border-border pl-2">
                            {(language === "tn" ? PROCEDURAL_FLUENCY_ITEMS.tn : PROCEDURAL_FLUENCY_ITEMS.en).map((item) => (
                              <Button
                                key={item.title}
                                type="button"
                                variant="ghost"
                                className="h-auto w-full items-start justify-start gap-2 whitespace-normal px-2 py-2 text-left text-sm text-foreground"
                                disabled={isLoading}
                                onClick={() =>
                                  showLocalGuide({
                                    title: item.title,
                                    summary: item.detail ?? "",
                                    headingless: true,
                                  })
                                }
                              >
                                <span aria-hidden="true" className="assistant-ask mt-[7px] h-2 w-2 shrink-0 rounded-full" />
                                {item.title}
                              </Button>
                            ))}
                          </div>
                        )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Messages */}
              <Conversation className="bg-card">
                <ConversationContent className="gap-3 p-4">
                {!messages.some((m) => !m.topic || m.topic === displayedTopic) ? (
                    <div className="space-y-4">
                     <div className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
                      <p className="font-medium text-foreground mb-1">{copy.welcomeTitle}</p>
                      <p>{copy.welcome}</p>
                    </div>
                    <p className="text-[13px] text-muted-foreground px-1">
                      {copy.tryAsking} <span className="font-medium text-foreground">{copy.topicLabels[displayedTopic]}</span>
                    </p>
                  </div>

                ) : (
                  messages.map((msg, i) => (msg.topic && msg.topic !== displayedTopic) ? null : (
                    <AiMessage
                      key={i}
                      from={msg.role}
                    >
                      <MessageContent className={msg.role === "user" ? "bg-primary text-primary-foreground" : undefined}>
                        {msg.followUp ? (
                          <div className="flex items-start gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2">
                            <span className="mt-[6px] h-2 w-2 shrink-0 animate-pulse rounded-full bg-primary-bright" />
                            <p className="text-sm font-medium leading-relaxed text-primary-bright">
                              {msg.content}
                            </p>
                          </div>
                        ) : msg.summaryTitle && (msg.content || msg.items) ? (
                          <div className={GUIDE_PANEL_CLASS}>
                            {/* The sub-topic title is shown once, in the top-right bubble, never repeated above its own text. */}
                            {msg.content && <p className="whitespace-pre-line">{msg.content}</p>}
                            {msg.items && (
                              <ul className="space-y-1">
                                {msg.items.map((item) => {
                                  const key = `${i}:${item.title}`;
                                  const isItemOpen = openGuideItem === key;
                                  return (
                                    <li key={item.title}>
                                      {item.detail || item.children ? (
                                        <button
                                          type="button"
                                          aria-expanded={isItemOpen}
                                          onClick={() => {
                                            setOpenGuideItem(isItemOpen ? null : key);
                                            setOpenGuideSubItem(null);
                                            setOpenGuideSubSubItem(null);
                                          }}
                                          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left font-medium text-white hover:bg-white/10"
                                        >
                                          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-primary" /><span className="flex-1">{item.title}</span>
                                          <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${isItemOpen ? "rotate-180" : ""}`} />
                                        </button>
                                      ) : (
                                        <p className="flex items-center gap-2 px-2 py-1.5 font-medium text-white"><span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-primary" />{item.title}</p>
                                      )}
                                      {isItemOpen && item.detail && (
                                        <p className={`mx-1 mb-2 mt-1 ${GUIDE_DETAIL_CLASS}`}>{item.detail}</p>
                                      )}
                                      {isItemOpen && item.children && (
                                        <ul className="mb-2 ml-4 mt-1 space-y-1 border-l border-white/30 pl-2">
                                          {item.children.map((child) => {
                                            const childKey = `${key}:${child.title}`;
                                            const isChildOpen = openGuideSubItem === childKey;
                                            return (
                                              <li key={child.title}>
                                                <button
                                                  type="button"
                                                  aria-expanded={isChildOpen}
                                                  onClick={() => {
                                                    setOpenGuideSubItem(isChildOpen ? null : childKey);
                                                    setOpenGuideSubSubItem(null);
                                                  }}
                                                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left font-medium text-white hover:bg-white/10"
                                                >
                                                  <span aria-hidden="true" className="assistant-ask h-2 w-2 shrink-0 rounded-full" /><span className="flex-1">{child.title}</span>
                                                  <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${isChildOpen ? "rotate-180" : ""}`} />
                                                </button>
                                                {isChildOpen && child.detail && (
                                                  <p className={`mx-1 mb-2 mt-1 ${GUIDE_DETAIL_CLASS}`}>{child.detail}</p>
                                                )}
                                                {isChildOpen && child.children && (
                                                  <ul className="mb-2 ml-4 mt-1 space-y-1 border-l border-white/30 pl-2">
                                                    {child.children.map((subChild) => {
                                                      const subChildKey = `${childKey}:${subChild.title}`;
                                                      const isSubChildOpen = openGuideSubSubItem === subChildKey;
                                                      return (
                                                        <li key={subChild.title}>
                                                          <button
                                                            type="button"
                                                            aria-expanded={isSubChildOpen}
                                                            onClick={() => setOpenGuideSubSubItem(isSubChildOpen ? null : subChildKey)}
                                                            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left font-medium text-white hover:bg-white/10"
                                                          >
                                                            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-primary" /><span className="flex-1">{subChild.title}</span>
                                                            <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${isSubChildOpen ? "rotate-180" : ""}`} />
                                                          </button>
                                                          {isSubChildOpen && subChild.detail && (
                                                            <p className={`mx-1 mb-2 mt-1 ${GUIDE_DETAIL_CLASS}`}>{subChild.detail}</p>
                                                          )}
                                                        </li>
                                                      );
                                                    })}
                                                  </ul>
                                                )}
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                const backToGrades = GRADE_TITLES.includes(msg.summaryTitle || "");
                                const backToFluency = (language === "tn" ? PROCEDURAL_FLUENCY_ITEMS.tn : PROCEDURAL_FLUENCY_ITEMS.en).some(
                                  (item) => item.title === msg.summaryTitle,
                                );
                                const backTopic = msg.topic ?? displayedTopic;
                                setTopic(backTopic);
                                setDisplayedTopic(backTopic);
                                setExpandedTopic(backTopic);
                                setBasicsExpanded(backToGrades);
                                setFluencyExpanded(backToFluency);
                              }}
                              className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                              <ChevronLeft className="h-3 w-3" /> Back
                            </button>
                          </div>
                        ) : msg.content ? (msg.role === "assistant" ? <EcdVisualResponse content={msg.content} streaming={isLoading && i === messages.length - 1} /> : <MessageResponse>{msg.content}</MessageResponse>) : (

                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            {copy.thinking}
                          </span>
                        )}
                      </MessageContent>
                      {msg.role === "assistant" && msg.content && !msg.summaryTitle && !msg.followUp && (
                        <div className="flex items-center gap-1 mt-1 ml-1">
                          <button
                            aria-label="Helpful"
                            onClick={() => handleFeedback(i, "up")}
                            className={`p-1 rounded-md transition-colors hover:bg-muted ${
                              feedback[i] === "up" ? "text-primary" : "text-muted-foreground"
                            }`}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            aria-label="Not helpful"
                            onClick={() => handleFeedback(i, "down")}
                            className={`p-1 rounded-md transition-colors hover:bg-muted ${
                              feedback[i] === "down" ? "text-destructive" : "text-muted-foreground"
                            }`}
                          >
                            <ThumbsDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            aria-label="Copy response"
                            onClick={() => handleCopy(i, msg.content)}
                            className="p-1 rounded-md text-muted-foreground transition-colors hover:bg-muted"
                          >
                            {copiedIdx === i ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      )}
                    </AiMessage>
                  ))
                )}
                  <div ref={messagesEndRef} />
                </ConversationContent>
                <ConversationScrollButton className="bottom-2" />
              </Conversation>

              {/* Input */}
              <div className="space-y-2 border-t border-border bg-muted/40 p-3">
                {attachment && (
                  <div className="flex items-center gap-2 text-xs bg-muted rounded-md px-2 py-1">
                    <Paperclip className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate flex-1">{attachment.name}</span>
                    <button aria-label="Remove attachment" onClick={() => setAttachment(null)}>
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.csv,.json,text/plain,application/json"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <PromptInput

                  onSubmit={() => sendMessage(input)}
                  className="rounded-md border-border bg-card shadow-none"
                >
                  <PromptInputTextarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={isListening ? copy.listening : copy.placeholder}
                    className="min-h-12 text-sm"
                    disabled={isLoading}
                  />
                  <PromptInputFooter>
                    <PromptInputTools>
                      <PromptInputButton
                        aria-label="Attach file"
                        tooltip="Attach text file"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isLoading}
                      >
                        <Paperclip className="h-4 w-4" />
                      </PromptInputButton>
                      <PromptInputButton
                        aria-label={isListening ? "Stop voice input" : "Start voice input"}
                        tooltip={isListening ? "Stop voice input" : "Start voice input"}
                        onClick={toggleListening}
                        disabled={isLoading}
                        className={isListening ? "bg-primary text-primary-foreground" : undefined}
                      >
                        {isListening ? <MicOff className="h-4 w-4 animate-pulse" /> : <Mic className="h-4 w-4" />}
                      </PromptInputButton>
                    </PromptInputTools>
                    <PromptInputSubmit
                      aria-label="Send message"
                      status={isLoading ? "streaming" : "ready"}
                      disabled={isLoading || (!input.trim() && !attachment)}
                    >
                      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </PromptInputSubmit>
                  </PromptInputFooter>
                </PromptInput>


                {isGuest && (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span className={guest.isLowOnCredits ? "font-semibold text-destructive" : undefined}>
                      {bonusLeft > 0
                        ? `Welcome bonus: ${bonusLeft} free question${bonusLeft === 1 ? "" : "s"} — one per topic`
                        : guest.freeQuestionsLeft > 0
                        ? "1 free question today"
                        : guest.credits > 0
                          ? `${guest.credits} credits left (1 per minute)${
                              guest.creditsExpireAt
                                ? ` · expires ${guest.creditsExpireAt.toLocaleDateString()}`
                                : ""
                            }`
                          : "Free question used today — back tomorrow"}
                    </span>
                    {guest.freeQuestionsLeft === 0 && (
                      <button
                        type="button"
                        onClick={() => setPaywallOpen(true)}
                        className="font-semibold text-primary underline whitespace-nowrap"
                      >
                        About credits
                      </button>
                    )}
                  </div>
                )}

              </div>
            </CardContent>
          )}
        </Card>
      )}

      {/* Trigger Button */}
      {!hideLauncher && (
      <Button
        onClick={() => { setIsOpen(!isOpen); setIsMinimized(false); }}
        aria-label={isOpen ? "Close ECD AI" : "ECD AI"}
        title={isOpen ? "Close ECD AI" : "ECD AI"}
        className="h-20 w-20 rounded-full shadow-xl bg-black hover:bg-black/80 relative flex flex-col items-center justify-center gap-0.5"
        size="icon"
      >
        {isOpen ? (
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
      </Button>
      )}

      <AiCreditsPaywallDialog open={paywallOpen} onOpenChange={setPaywallOpen} />
    </div>
  );
};

export default ExpoCopilot;
