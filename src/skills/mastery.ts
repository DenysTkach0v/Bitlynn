import skillsJson from "@/content/skills.json";

export interface SkillDef {
  id: string;
  title: string;
  /** any of these lessons can master the skill */
  lessons: string[];
  /** story save version that added this skill; lessons finished before it are credited once (storyStore) */
  since?: number;
}
export const SKILLS = skillsJson as { version: number; masteryMinFirstTry: number; skills: SkillDef[] };

/**
 * Which skills a finished lesson masters. Rule (src/content/skills.json):
 * the lesson is one of the skill's lessons and at least `masteryMinFirstTry`
 * answers were right on the first try (capped by the number of questions).
 */
export function skillsMasteredBy(lessonId: string, firstTryCorrect: number, questions: number): string[] {
  const need = Math.min(SKILLS.masteryMinFirstTry, questions);
  if (firstTryCorrect < need) return [];
  return SKILLS.skills.filter((s) => s.lessons.includes(lessonId)).map((s) => s.id);
}
