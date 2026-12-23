import type { HeroSkill } from "@/lib/content/types";

export type SkillMatch = { start: number; end: number; skill: HeroSkill };

/**
 * Where each skill's phrase sits in the headline, in reading order. A phrase
 * the headline doesn't contain is left out, so that text stays plain.
 */
export function findSkills(headline: string, skills: HeroSkill[]): SkillMatch[] {
  const matches = skills
    .map((skill) => {
      const start = headline.indexOf(skill.phrase);
      return { start, end: start + skill.phrase.length, skill };
    })
    .filter((match) => match.start >= 0 && match.end > match.start)
    .sort((a, b) => a.start - b.start);
  return matches.filter((match, i) => i === 0 || match.start >= matches[i - 1].end);
}
