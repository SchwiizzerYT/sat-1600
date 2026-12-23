import fs from "fs";
import path from "path";
import type { LibraryLesson } from "../src/data/lessons/types";

const lessonsDir = path.join(process.cwd(), "src", "data", "lessons");
const files = fs
  .readdirSync(lessonsDir)
  .filter((f) => f.endsWith(".json"))
  .sort();

const seenLessonIds = new Set<string>();
const seenQuestionIds = new Set<string>();
const seenPrompts = new Set<string>();

let totalLessons = 0;
let totalQuestions = 0;
const errors: string[] = [];

for (const file of files) {
  const raw = fs.readFileSync(path.join(lessonsDir, file), "utf-8");
  const lessons = JSON.parse(raw) as LibraryLesson[];

  for (const lesson of lessons) {
    totalLessons++;
    if (seenLessonIds.has(lesson.id)) {
      errors.push(`Duplicate lesson id: ${lesson.id} (${file})`);
    }
    seenLessonIds.add(lesson.id);

    if (lesson.slides.length < 3 || lesson.slides.length > 5) {
      errors.push(
        `Lesson ${lesson.id} has ${lesson.slides.length} slides (expected 3-5)`
      );
    }

    if (lesson.questions.length !== 8) {
      errors.push(
        `Lesson ${lesson.id} has ${lesson.questions.length} questions (expected 8)`
      );
    }

    for (const q of lesson.questions) {
      totalQuestions++;
      if (seenQuestionIds.has(q.id)) {
        errors.push(`Duplicate question id: ${q.id}`);
      }
      seenQuestionIds.add(q.id);

      const normPrompt = `${q.passage ?? ""}||${q.prompt}`.trim().toLowerCase();
      if (seenPrompts.has(normPrompt)) {
        errors.push(`Duplicate question prompt in ${q.id}`);
      }
      seenPrompts.add(normPrompt);

      if (!Array.isArray(q.options) || q.options.length !== 4) {
        errors.push(`Question ${q.id} does not have 4 options`);
      } else if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== 4) {
        errors.push(`Question ${q.id} has duplicate options`);
      }

      if (q.correctIdx < 0 || q.correctIdx > 3) {
        errors.push(`Question ${q.id} has invalid correctIdx: ${q.correctIdx}`);
      }

      if (!q.explanation || q.explanation.trim().length < 15) {
        errors.push(`Question ${q.id} explanation is missing or too short`);
      }
    }
  }
}

console.log(`Validated ${files.length} file(s): ${totalLessons} lessons, ${totalQuestions} questions.`);
if (errors.length > 0) {
  console.error("Validation errors:");
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}
console.log("All lessons passed validation!");
