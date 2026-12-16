import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding SAT 1600 New Year Edition database...");

  // Clear existing data for idempotent seeding
  await prisma.activityLog.deleteMany();
  await prisma.question.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.user.deleteMany();

  const adminHash = await bcrypt.hash("Admin1600!", 10);
  const studentHash = await bcrypt.hash("Student1600!", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Adash Admin",
      email: "adashjavalar@gmail.com",
      passwordHash: adminHash,
      role: "ADMIN",
      xp: 1600,
      streak: 14,
      isOnline: false,
      currentTarget: "Admin Command Center",
    },
  });

  const student = await prisma.user.create({
    data: {
      name: "Maya Lin",
      email: "maya.lin@example.com",
      passwordHash: studentHash,
      role: "STUDENT",
      xp: 420,
      streak: 5,
      isOnline: false,
      currentTarget: "lesson-math-1",
    },
  });

  // 2 Complete Interactive SAT Lessons
  const mathLesson = await prisma.lesson.create({
    data: {
      id: "lesson-math-1",
      title: "Linear Equations & Systems",
      section: "MATH",
      description: "Master slope-intercept form, systems of equations, and SAT word-problem translations.",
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
          formula: "m_1 = m_2 \\quad \\text{(Parallel)} \\qquad m_1 \\cdot m_2 = -1 \\quad \\text{(Perpendicular)}",
          tip: "If a line has slope 2/3, a perpendicular line has slope -3/2.",
        },
        {
          title: "3. Systems with No Solution vs. Infinite Solutions",
          content:
            "A system of two linear equations has NO solution when the lines are parallel with different y-intercepts, and INFINITE solutions when they are the exact same line.",
          formula: "\\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2} \\quad \\text{(No Solution)}",
          tip: "Set the ratios of x- and y-coefficients equal to find the missing constant k!",
        },
      ]),
    },
  });

  const readingLesson = await prisma.lesson.create({
    data: {
      id: "lesson-reading-1",
      title: "Craft, Structure & Evidence",
      section: "READING",
      description: "Learn to pinpoint central claims, evaluate textual evidence, and decode vocabulary in context.",
      order: 1,
      slidesJson: JSON.stringify([
        {
          title: "1. Precision in Vocabulary-in-Context",
          content:
            "SAT Reading & Writing questions never test obscure dictionary definitions in isolation. Instead, they test whether you can choose the word that fits the exact logical tone of the passage.",
          tip: "Cover the choices, predict your own word for the blank, and match it to the closest option.",
        },
        {
          title: "2. Command of Textual Evidence",
          content:
            "When asked which quotation or finding most directly supports a claim, eliminate any choice that is true in general but doesn't directly prove the specific hypothesis stated.",
          tip: "Look for exact keyword bridges between the researcher's claim and the data.",
        },
        {
          title: "3. Transition Words & Logical Flow",
          content:
            "Transitions fall into three main buckets: Continuation (moreover, furthermore), Contrast (however, nevertheless), and Cause/Effect (consequently, therefore).",
          tip: "Read the sentence BEFORE and the sentence AFTER the blank, then label the relationship before looking at choices.",
        },
      ]),
    },
  });

  // 10 Realistic SAT Questions (5 Math, 5 Reading)
  const questions = [
    // MATH QUESTIONS (1-5)
    {
      lessonId: mathLesson.id,
      section: "MATH",
      difficulty: "EASY",
      passage: null,
      prompt: "If $3x - 7 = 2x + 5$, what is the value of $6x - 14$?",
      optionsJson: JSON.stringify(["12", "24", "48", "58"]),
      correctIdx: 3,
      explanation:
        "First solve for $x$: $3x - 2x = 5 + 7 \\implies x = 12$. Wait—let's check! $6x - 14 = 2(3x - 7)$. Since $3x - 7 = 2(12) + 5 = 29$, $6x - 14 = 2(29) = 58$.",
    },
    {
      lessonId: mathLesson.id,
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
        "Rewrite $2x + 3y = 12$ in slope-intercept form: $y = -\\frac{2}{3}x + 4$. Its slope is $-\\frac{2}{3}$. The perpendicular slope is the negative reciprocal, $\\frac{3}{2}$. Since it passes through $(0, 4)$, $b = 4$, giving $y = \\frac{3}{2}x + 4$.",
    },
    {
      lessonId: mathLesson.id,
      section: "MATH",
      difficulty: "HARD",
      passage: null,
      prompt:
        "For what value of $k$ does the system of equations $kx - 4y = 10$ and $6x - 8y = 15$ have no solution?",
      optionsJson: JSON.stringify(["2", "3", "4", "12"]),
      correctIdx: 1,
      explanation:
        "For no solution, the ratio of coefficients must match: $\\frac{k}{6} = \\frac{-4}{-8} = \\frac{1}{2}$. Solving $\\frac{k}{6} = \\frac{1}{2}$ gives $k = 3$. Note that $\\frac{10}{15} = \\frac{2}{3} \\neq \\frac{1}{2}$, confirming parallel distinct lines.",
    },
    {
      lessonId: mathLesson.id,
      section: "MATH",
      difficulty: "MEDIUM",
      passage: null,
      prompt:
        "A quadratic function is defined by $f(x) = (x - 3)^2 - 16$. What is the minimum value of $f(x)$?",
      optionsJson: JSON.stringify(["$-16$", "$-3$", "$3$", "$7$"]),
      correctIdx: 0,
      explanation:
        "The function is in vertex form $f(x) = a(x - h)^2 + k$ with $a = 1 > 0$, so the parabola opens upward. The vertex is $(3, -16)$, meaning the minimum value of $f(x)$ is $-16$.",
    },
    {
      lessonId: mathLesson.id,
      section: "MATH",
      difficulty: "HARD",
      passage: null,
      prompt:
        "If $2^{x+3} = 32^{x-1}$, what is the value of $x$?",
      optionsJson: JSON.stringify(["$1$", "$2$", "$\\frac{8}{4}$", "$\\frac{4}{3}$"]),
      correctIdx: 1,
      explanation:
        "Write $32$ as $2^5$: $2^{x+3} = (2^5)^{x-1} = 2^{5x - 5}$. Equating exponents: $x + 3 = 5x - 5 \\implies 8 = 4x \\implies x = 2$.",
    },

    // READING & WRITING QUESTIONS (6-10)
    {
      lessonId: readingLesson.id,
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
        "Because the resilience was 'unexpected,' the findings overturned or challenged ('upended') previous assumptions about fragile enzymes.",
    },
    {
      lessonId: readingLesson.id,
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
        "The passage contrasts an initial 4% dip in car speeds with a long-term 18% drop in car trips and faster overall transit times.",
    },
    {
      lessonId: readingLesson.id,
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
        "Finding massive buried stone barracks and armories directly contradicts the claim that the site lacked military fortifications and was not a garrison.",
    },
    {
      lessonId: readingLesson.id,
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
        "The second sentence describes the direct result of the mirror's rapid adjustments, so a cause-and-effect transition ('Consequently,') is required.",
    },
    {
      lessonId: readingLesson.id,
      section: "READING",
      difficulty: "HARD",
      passage:
        "While many literary critics praise nineteenth-century realist novels for their unvarnished depiction of everyday life, historian Marcus Hale contends that these works often idealized rural labor, selectively omitting the harsher economic realities faced by seasonal farmworkers.",
      prompt: "Which choice best describes the function of the underlined claim (Marcus Hale's contention) in the text?",
      optionsJson: JSON.stringify([
        "It provides a historical example that supports the critics' praise.",
        "It introduces a scholarly perspective that challenges a common view of realist novels.",
        "It explains why nineteenth-century readers preferred rural settings.",
        "It summarizes the plot of a famous realist novel.",
      ]),
      correctIdx: 1,
      explanation:
        "Hale's contention directly contrasts with ('While many literary critics praise...') the common view that realist novels depicted everyday life without idealization.",
    },
  ];

  for (const q of questions) {
    await prisma.question.create({ data: q });
  }

  await prisma.activityLog.createMany({
    data: [
      {
        userId: student.id,
        action: "LOGIN",
        detail: "Signed in to SAT 1600 New Year Edition",
      },
      {
        userId: student.id,
        action: "ANSWER_CORRECT",
        detail: "Solved Linear Equations & Systems (+25 XP)",
      },
      {
        userId: admin.id,
        action: "LOGIN",
        detail: "Admin session initialized",
      },
    ],
  });

  console.log("Seeded 2 users, 2 lessons, and 10 SAT questions.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
