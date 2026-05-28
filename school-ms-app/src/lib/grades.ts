export function scoreToLetter(score: number): string {
  if (score >= 93) return "A+";
  if (score >= 90) return "A";
  if (score >= 87) return "B+";
  if (score >= 83) return "B";
  if (score >= 80) return "C+";
  return "C";
}

export function scoreToProgress(score: number, maxScore = 100): number {
  return Math.min(100, Math.round((score / maxScore) * 100));
}
