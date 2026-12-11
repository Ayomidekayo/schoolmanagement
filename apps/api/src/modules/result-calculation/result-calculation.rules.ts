export interface ComponentSnapshotInput {
  id: string;
  name: string;
  type: "ASSESSMENT" | "EXAM";
  maximumMarks: number;
  weight: number;
  sequence: number;
}

export interface ComponentScoreInput {
  gradingComponentId: string;
  componentName: string;
  score: number;
  maximumMarks: number;
  weight: number;
  source: "MANUAL" | "AUTOMATIC";
}

export interface GradeBandInput {
  minimumScore: number;
  maximumScore: number;
  grade: string;
  remark: string;
  isPassing: boolean | null;
  sequence: number;
}

export interface SubjectCalculationSnapshot {
  assessmentPercentage: number;
  assessmentContribution: number;
  examPercentage: number;
  examContribution: number;
  finalPercentage: number;
  grade: string;
  remark: string;
}

export interface RankedScore {
  id: string;
  score: number;
}

export interface RankedItem extends RankedScore {
  position: number;
}

export class ResultCalculationRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResultCalculationRuleError";
  }
}

export function round2(value: number): number {
  return Number(value.toFixed(2));
}

export function calculateSubjectSnapshot(
  components: ComponentSnapshotInput[],
  scores: ComponentScoreInput[],
  gradeBands: GradeBandInput[],
): SubjectCalculationSnapshot {
  if (components.length !== 3) {
    throw new ResultCalculationRuleError(
      "The grading configuration must contain exactly three components.",
    );
  }

  const ordered = [...components].sort((a, b) => a.sequence - b.sequence);
  const assessmentComponents = ordered.filter((component) => component.type === "ASSESSMENT");
  const examinationComponents = ordered.filter((component) => component.type === "EXAM");

  if (assessmentComponents.length !== 2 || examinationComponents.length !== 1) {
    throw new ResultCalculationRuleError(
      "The grading configuration must contain CA 1, CA 2 and exactly one Examination component.",
    );
  }

  const totalWeight = ordered.reduce((sum, component) => sum + component.weight, 0);
  if (Math.round(totalWeight * 100) !== 10_000) {
    throw new ResultCalculationRuleError(
      "The grading component weights must total exactly 100.00%.",
    );
  }

  const scoreByComponent = new Map(scores.map((score) => [score.gradingComponentId, score]));
  if (scoreByComponent.size !== scores.length || scores.length !== components.length) {
    throw new ResultCalculationRuleError(
      "Every grading component must have exactly one saved score before calculation.",
    );
  }

  let assessmentWeight = 0;
  let assessmentContribution = 0;
  let examPercentage = 0;
  let examContribution = 0;
  let finalContribution = 0;

  for (const component of ordered) {
    const saved = scoreByComponent.get(component.id);
    if (!saved) {
      throw new ResultCalculationRuleError(
        `A score is missing for grading component ${component.name}.`,
      );
    }

    if (
      !Number.isFinite(saved.score) ||
      !Number.isFinite(saved.maximumMarks) ||
      !Number.isFinite(saved.weight) ||
      saved.maximumMarks <= 0 ||
      saved.score < 0 ||
      saved.score > saved.maximumMarks
    ) {
      throw new ResultCalculationRuleError(
        `The saved score for ${component.name} is outside its permitted range.`,
      );
    }

    // The saved maximum marks and weight are immutable snapshots from entry time.
    // They must agree with the immutable active configuration used for calculation.
    if (
      Math.round(saved.maximumMarks * 100) !== Math.round(component.maximumMarks * 100) ||
      Math.round(saved.weight * 100) !== Math.round(component.weight * 100)
    ) {
      throw new ResultCalculationRuleError(
        `The saved scoring snapshot for ${component.name} differs from the selected grading configuration. Review the entry history before calculating.`,
      );
    }

    const percentage = (saved.score / saved.maximumMarks) * 100;
    const contribution = (percentage * saved.weight) / 100;
    finalContribution += contribution;

    if (component.type === "ASSESSMENT") {
      assessmentWeight += saved.weight;
      assessmentContribution += contribution;
    } else {
      examPercentage = percentage;
      examContribution = contribution;
    }
  }

  if (assessmentWeight <= 0) {
    throw new ResultCalculationRuleError("Continuous-assessment weight must be greater than zero.");
  }

  const finalPercentage = round2(finalContribution);
  const band = findGradeBand(finalPercentage, gradeBands);

  return {
    // Assessment percentage is the weighted average of CA 1 and CA 2 before
    // their combined weighting is applied to the final mark.
    assessmentPercentage: round2((assessmentContribution / assessmentWeight) * 100),
    assessmentContribution: round2(assessmentContribution),
    examPercentage: round2(examPercentage),
    examContribution: round2(examContribution),
    finalPercentage,
    grade: band.grade,
    remark: band.remark,
  };
}

export function findGradeBand(
  score: number,
  gradeBands: GradeBandInput[],
): GradeBandInput {
  const normalizedScore = Math.round(score * 100);
  const matches = gradeBands.filter((band) =>
    normalizedScore >= Math.round(band.minimumScore * 100) &&
    normalizedScore <= Math.round(band.maximumScore * 100),
  );

  if (matches.length !== 1) {
    throw new ResultCalculationRuleError(
      `The score ${score.toFixed(2)}% does not resolve to exactly one grade band. Check the grading scale for gaps or overlaps.`,
    );
  }

  return matches[0]!;
}

/** Standard competition ranking: 1, 2, 2, 4. Tied scores share a position. */
export function rankCompetition(items: RankedScore[]): RankedItem[] {
  const sorted = [...items].sort((a, b) => {
    const scoreDifference = Math.round(b.score * 100) - Math.round(a.score * 100);
    return scoreDifference || a.id.localeCompare(b.id);
  });

  let previousScore: number | null = null;
  let previousPosition = 0;

  return sorted.map((item, index) => {
    const scoreInHundredths = Math.round(item.score * 100);
    const position = scoreInHundredths === previousScore ? previousPosition : index + 1;
    previousScore = scoreInHundredths;
    previousPosition = position;
    return { ...item, position };
  });
}

export function calculateTermSummary(
  subjectScores: Array<{ finalPercentage: number; isPassing: boolean }>,
  gradeBands: GradeBandInput[],
) {
  if (subjectScores.length === 0) {
    throw new ResultCalculationRuleError(
      "At least one completed subject result is required to calculate a term result.",
    );
  }

  const totalScore = round2(subjectScores.reduce((sum, subject) => sum + subject.finalPercentage, 0));
  const averageScore = round2(totalScore / subjectScores.length);
  const band = findGradeBand(averageScore, gradeBands);

  return {
    totalScore,
    averageScore,
    totalSubjects: subjectScores.length,
    passedSubjects: subjectScores.filter((subject) => subject.isPassing).length,
    failedSubjects: subjectScores.filter((subject) => !subject.isPassing).length,
    grade: band.grade,
    remark: band.remark,
  };
}
