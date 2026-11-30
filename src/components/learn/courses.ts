import type { Direction } from "@/components/arcade/questions";
import type { Lesson } from "./lessonTypes";
import { WEB_LESSONS } from "./webLessons";
import { PYTHON_LESSONS } from "./pythonLessons";
import { LOGIC_LESSONS } from "./logicLessons";

/** Уроки за режимом навчання. Режим без уроків показує «скоро». */
export const COURSES: Partial<Record<Direction, Lesson[]>> = {
  python: PYTHON_LESSONS,
  web: WEB_LESSONS,
  logic: LOGIC_LESSONS,
};

export function findLesson(id: string): { lesson: Lesson; index: number; list: Lesson[] } | null {
  for (const list of Object.values(COURSES)) {
    const index = list?.findIndex((l) => l.id === id) ?? -1;
    if (list && index >= 0) return { lesson: list[index], index, list };
  }
  return null;
}
