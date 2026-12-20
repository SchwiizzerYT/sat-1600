import type { LessonItem, QuestionItem } from "@/types/sat";

export const DEFAULT_QUESTIONS: QuestionItem[] = [
  {
    id: "q-math-1",
    lessonId: "lesson-math-1",
    section: "MATH",
    difficulty: "EASY",
    passage: null,
    prompt: "If $3x - 7 = 2x + 5$, what is the value of $6x - 14$?",
    optionsJson: JSON.stringify(["12", "24", "48", "58"]),
    correctIdx: 3,
    explanation:
      "First solve for $x$: $3x - 2x = 5 + 7 \\implies x = 12$. Then $3x - 7 = 2(12) + 5 = 29$, so $6x - 14 = 2(29) = 58$.",
  },
  {
    id: "q-math-2",
    lessonId: "lesson-math-1",
    section: "MATH",
    difficulty: "MEDIUM",
    passage: null,
    prompt:
      "In the $xy$-plane, line $k$ passes through $(0, 4)$ and is perpendicular to the line $2x + 3y = 12$. What is the equation of line $k$?",
    optionsJson: JSON.stringify([
      "$y = \\frac{3}{2}x + 4$",
      "$y = -\\frac{2}{3}x + 4$",
      "$y = \\frac{2}{3}x + 4$",
      "$y = -\\frac{3}{2}x + 4$",
    ]),
    correctIdx: 0,
    explanation:
      "Rewrite $2x + 3y = 12$ as $y = -\\frac{2}{3}x + 4$. The perpendicular slope is the negative reciprocal, $\\frac{3}{2}$. With y-intercept $(0,4)$, $y = \\frac{3}{2}x + 4$.",
  },
  {
    id: "q-math-3",
    lessonId: "lesson-math-1",
    section: "MATH",
    difficulty: "HARD",
    passage: null,
    prompt:
      "For what value of $k$ does the system of equations $kx - 4y = 10$ and $6x - 8y = 15$ have no solution?",
    optionsJson: JSON.stringify(["2", "3", "4", "12"]),
    correctIdx: 1,
    explanation:
      "For no solution, $\\frac{k}{6} = \\frac{-4}{-8} = \\frac{1}{2}$, which gives $k = 3$.",
  },
  {
    id: "q-math-4",
    lessonId: "lesson-math-1",
    section: "MATH",
    difficulty: "MEDIUM",
    passage: null,
    prompt:
      "A quadratic function is defined by $f(x) = (x - 3)^2 - 16$. What is the minimum value of $f(x)$?",
    optionsJson: JSON.stringify(["$-16$", "$-3$", "$3$", "$7$"]),
    correctIdx: 0,
    explanation:
      "In vertex form $f(x) = (x - 3)^2 - 16$, the vertex is $(3, -16)$, so the minimum value is $-16$.",
  },
  {
    id: "q-math-5",
    lessonId: "lesson-math-1",
    section: "MATH",
    difficulty: "HARD",
    passage: null,
    prompt: "If $2^{x+3} = 32^{x-1}$, what is the value of $x$?",
    optionsJson: JSON.stringify(["$1$", "$2$", "$\\frac{8}{4}$", "$\\frac{4}{3}$"]),
    correctIdx: 1,
    explanation:
      "Write $32 = 2^5$: $2^{x+3} = 2^{5x-5}$, so $x + 3 = 5x - 5 \\implies x = 2$.",
  },
  {
    id: "q-read-1",
    lessonId: "lesson-reading-1",
    section: "READING",
    difficulty: "EASY",
    passage:
      "In 2023, marine biologists studying bioluminescent jellyfish discovered that the organisms' light-emitting proteins remained stable even under extreme deep-sea pressure. Because this resilience was unexpected, the team's findings _____ previous assumptions about how fragile marine enzymes are.",
    prompt:
      "Which choice completes the text with the most logical and precise word or phrase?",
    optionsJson: JSON.stringify([
      "corroborated",
      "upended",
      "trivialized",
      "mimicked",
    ]),
    correctIdx: 1,
    explanation:
      "Because the resilience was 'unexpected,' the findings overturned ('upended') previous assumptions.",
  },
  {
    id: "q-read-2",
    lessonId: "lesson-reading-1",
    section: "READING",
    difficulty: "MEDIUM",
    passage:
      "Urban planners have long debated whether expanding bike-lane networks reduces overall traffic congestion. A recent 5-year study of twelve European cities found that while car speeds initially dipped by 4% during construction, commuter car trips fell by 18% within two years of lane completion, resulting in faster overall transit times.",
    prompt: "Which choice best states the main idea of the text?",
    optionsJson: JSON.stringify([
      "Bike-lane construction permanently slows down urban car traffic.",
      "Expanding bike lanes can ultimately reduce congestion despite short-term delays.",
      "European cities have more cyclists than North American cities.",
      "Urban planners should ban cars from city centers.",
    ]),
    correctIdx: 1,
    explanation:
      "The passage contrasts an initial 4% dip with a long-term 18% drop in car trips and faster transit times.",
  },
  {
    id: "q-read-3",
    lessonId: "lesson-reading-1",
    section: "READING",
    difficulty: "MEDIUM",
    passage:
      "Archaeologist Dr. Elena Vance argues that the ancient trading post at Karakoram functioned primarily as a diplomatic hub rather than a military garrison. Her team excavated dozens of ceremonial bronze seals and multilingual treaties, whereas weapons and fortifications were virtually absent from the site.",
    prompt:
      "Which finding, if true, would most directly weaken Dr. Vance's argument?",
    optionsJson: JSON.stringify([
      "Nearby settlements also used ceremonial bronze seals for trade.",
      "Ground-penetrating radar reveals massive buried stone barracks and armories beneath the excavated layer.",
      "The multilingual treaties were written in three distinct scripts.",
      "Karakoram was located along a major river valley.",
    ]),
    correctIdx: 1,
    explanation:
      "Finding buried stone barracks and armories directly contradicts the claim that the site lacked military fortifications.",
  },
  {
    id: "q-read-4",
    lessonId: "lesson-reading-1",
    section: "READING",
    difficulty: "EASY",
    passage:
      "The observatory's new adaptive-optics mirror adjusts its shape 1,000 times per second to cancel out atmospheric turbulence. _____, astronomers can now capture images of distant exoplanets that are nearly as sharp as those taken from space.",
    prompt:
      "Which choice completes the text with the most logical transition?",
    optionsJson: JSON.stringify([
      "Nevertheless,",
      "Consequently,",
      "In contrast,",
      "Meanwhile,",
    ]),
    correctIdx: 1,
    explanation:
      "The second sentence describes the direct result of the mirror's adjustments, requiring 'Consequently,'.",
  },
  {
    id: "q-read-5",
    lessonId: "lesson-reading-1",
    section: "READING",
    difficulty: "HARD",
    passage:
      "While many literary critics praise nineteenth-century realist novels for their unvarnished depiction of everyday life, historian Marcus Hale contends that these works often idealized rural labor, selectively omitting the harsher economic realities faced by seasonal farmworkers.",
    prompt:
      "Which choice best describes the function of Marcus Hale's contention in the text?",
    optionsJson: JSON.stringify([
      "It provides a historical example that supports the critics' praise.",
      "It introduces a scholarly perspective that challenges a common view of realist novels.",
      "It explains why nineteenth-century readers preferred rural settings.",
      "It summarizes the plot of a famous realist novel.",
    ]),
    correctIdx: 1,
    explanation:
      "Hale's contention directly challenges the common view held by literary critics.",
  },
];

export const DEFAULT_LESSONS: LessonItem[] = [
  {
    id: "lesson-math-1",
    title: "Linear Equations & Systems",
    section: "MATH",
    description:
      "Master slope-intercept form, systems of equations, and SAT word-problem translations.",
    order: 1,
    slidesJson: JSON.stringify([
      {
        title: "1. The Anatomy of a Linear Equation",
        content:
          "On the Digital SAT, linear equations appear in almost every module. The slope-intercept form is your fastest tool for interpreting rates of change and starting values.",
        formula: "y = mx + b",
        tip: "m is the rate of change (slope), and b is the initial value (y-intercept when x = 0).",
      },
      {
        title: "2. Parallel vs. Perpendicular Lines",
        content:
          "Two lines are parallel if they have the exact same slope. They are perpendicular if their slopes are negative reciprocals of each other.",
        formula:
          "m_1 = m_2 \\quad \\text{(Parallel)} \\qquad m_1 \\cdot m_2 = -1 \\quad \\text{(Perpendicular)}",
        tip: "If a line has slope 2/3, a perpendicular line has slope -3/2.",
      },
      {
        title: "3. Systems with No Solution vs. Infinite Solutions",
        content:
          "A system of two linear equations has NO solution when the lines are parallel with different y-intercepts.",
        formula:
          "\\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2} \\quad \\text{(No Solution)}",
        tip: "Set the ratios of x- and y-coefficients equal to find the missing constant k!",
      },
    ]),
    questions: DEFAULT_QUESTIONS.filter((q) => q.section === "MATH"),
  },
  {
    id: "lesson-reading-1",
    title: "Craft, Structure & Evidence",
    section: "READING",
    description:
      "Learn to pinpoint central claims, evaluate textual evidence, and decode vocabulary in context.",
    order: 1,
    slidesJson: JSON.stringify([
      {
        title: "1. Precision in Vocabulary-in-Context",
        content:
          "SAT Reading & Writing questions test whether you can choose the word that fits the exact logical tone of the passage.",
        tip: "Cover the choices, predict your own word for the blank, and match it to the closest option.",
      },
      {
        title: "2. Command of Textual Evidence",
        content:
          "When asked which finding most directly supports or weakens a claim, eliminate any choice that doesn't directly address the specific hypothesis.",
        tip: "Look for exact keyword bridges between the researcher's claim and the data.",
      },
      {
        title: "3. Transition Words & Logical Flow",
        content:
          "Transitions fall into three main buckets: Continuation (moreover), Contrast (however), and Cause/Effect (consequently).",
        tip: "Read the sentence BEFORE and AFTER the blank, then label the relationship.",
      },
    ]),
    questions: DEFAULT_QUESTIONS.filter((q) => q.section === "READING"),
  },
  {
    id: "lesson-math-2",
    title: "Quadratics & Parabolas",
    section: "MATH",
    description:
      "Master vertex form, discriminant rules, and finding roots/minimums in seconds.",
    order: 2,
    slidesJson: JSON.stringify([
      {
        title: "1. Vertex Form Mastery",
        content:
          "When a quadratic is written in vertex form, you can read the vertex (h, k) immediately without expanding.",
        formula: "f(x) = a(x - h)^2 + k",
        tip: "If a > 0, the parabola opens upward and k is the minimum value.",
      },
      {
        title: "2. The Discriminant & Number of Solutions",
        content:
          "For ax^2 + bx + c = 0, the discriminant tells you how many real solutions exist.",
        formula: "\\Delta = b^2 - 4ac",
        tip: "Δ > 0 gives 2 real solutions, Δ = 0 gives 1 real solution, Δ < 0 gives 0 real solutions.",
      },
    ]),
    questions: DEFAULT_QUESTIONS.filter((q) => q.section === "MATH"),
  },
  {
    id: "lesson-math-3",
    title: "Exponents, Ratios & Percentages",
    section: "MATH",
    description:
      "Solve exponential growth/decay and multi-step percent change problems.",
    order: 3,
    slidesJson: JSON.stringify([
      {
        title: "1. Exponential Growth & Decay",
        content:
          "Digital SAT word problems frequently model population or interest with exponential equations.",
        formula: "y = a(1 \\pm r)^t",
        tip: "a is the starting value, r is the rate as a decimal, and t is the number of time periods.",
      },
      {
        title: "2. Matching Bases",
        content:
          "To solve exponential equations like 2^(x+3) = 32^(x-1), rewrite both sides with the same base.",
        formula: "a^m = a^n \\implies m = n",
        tip: "Memorize powers of 2 (up to 2^6 = 64) and powers of 3 (up to 3^4 = 81).",
      },
    ]),
    questions: DEFAULT_QUESTIONS.filter((q) => q.section === "MATH"),
  },
  {
    id: "lesson-reading-2",
    title: "Rhetorical Synthesis & Transitions",
    section: "READING",
    description:
      "Synthesize bulleted research notes and select the exact logical transition.",
    order: 2,
    slidesJson: JSON.stringify([
      {
        title: "1. Bullet-Point Synthesis Strategy",
        content:
          "SAT Rhetorical Synthesis questions give you 4–5 student notes and ask you to accomplish a specific goal.",
        tip: "Read the GOAL in the prompt first—eliminate any choice that is true from the notes but ignores the goal.",
      },
      {
        title: "2. High-Frequency SAT Transitions",
        content:
          "Group transitions by function: Addition (Moreover), Contrast (Nevertheless), Result (Consequently), Example (For instance).",
        tip: "Never pick two transitions that mean the exact same thing—if 'However' and 'Nevertheless' both appear, check carefully!",
      },
    ]),
    questions: DEFAULT_QUESTIONS.filter((q) => q.section === "READING"),
  },
  {
    id: "lesson-reading-3",
    title: "Standard English Conventions",
    section: "READING",
    description:
      "Nail punctuation, independent clauses, subject-verb agreement, and modifiers.",
    order: 3,
    slidesJson: JSON.stringify([
      {
        title: "1. Joining Independent Clauses",
        content:
          "Two complete sentences can be joined by a period, a semicolon (;), or a comma + FANBOYS conjunction.",
        tip: "A comma alone between two complete sentences is ALWAYS a comma splice (wrong on the SAT).",
      },
      {
        title: "2. Dangling Modifiers",
        content:
          "An introductory descriptive phrase must be followed immediately by the noun it describes.",
        tip: "After reading 'Having finished the experiment,' the very next word after the comma must be WHO finished it.",
      },
    ]),
    questions: DEFAULT_QUESTIONS.filter((q) => q.section === "READING"),
  },
];
