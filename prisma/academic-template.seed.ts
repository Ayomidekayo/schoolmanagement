import { prisma } from "../apps/api/src/database/prisma.js";


type SeedSection = readonly [name: string, code: string];
type SeedClass = {
  name: string;
  code: string;
  sequence: number;
  sections: readonly SeedSection[];
};
type SeedLevel = {
  name: string;
  code: string;
  sequence: number;
  classes: readonly SeedClass[];
};
type SeedProgram = {
  name: string;
  code: string;
  sequence: number;
  classCodes: readonly string[];
};
type SeedSchoolType =
  | "EARLY_YEARS"
  | "PRIMARY"
  | "SECONDARY"
  | "NURSERY_PRIMARY"
  | "PRIMARY_SECONDARY"
  | "NURSERY_PRIMARY_SECONDARY"
  | "OTHER";

type SeedEducationSystem =
  | "NIGERIAN"
  | "BRITISH"
  | "AMERICAN"
  | "OTHER";

type SeedSubjectMapping = {
  /** Omit programCode for a subject that applies to the whole class. */
  programCode?: string;
  classCodes: readonly string[];
  isCompulsory?: boolean;
};

type SeedSubject = {
  name: string;
  code: string;
  description?: string;
  sequence: number;
  isCompulsory: boolean;
  mappings: readonly SeedSubjectMapping[];
};

type SeedTemplate = {
  name: string;
  code: string;
  description: string;
  educationSystem: SeedEducationSystem;
  levels: readonly SeedLevel[];
  terms: readonly (readonly [name: string, code: string])[];
  programs: readonly SeedProgram[];
  subjects: readonly SeedSubject[];
};

const standardSections: readonly SeedSection[] = [
  ["A", "A"],
  ["B", "B"],
  ["C", "C"],
];

function classRows(
  rows: ReadonlyArray<readonly [name: string, code: string]>,
): SeedClass[] {
  return rows.map(([name, code], index) => ({
    name,
    code,
    sequence: index + 1,
    sections: standardSections,
  }));
}

/**
 * Infer the school phases represented by a template's hierarchy.
 *
 * Supports both the current staged hierarchy (EARLY_YEARS, PRIMARY,
 * SECONDARY, etc.) and older flat hierarchies where grade codes were stored
 * directly as level codes (NUR_1, PRI_1, JSS_1, SS_1, YEAR_1, GRADE_1).
 */
function inferSupportedSchoolTypes(
  levels: ReadonlyArray<{
    code: string;
    classes: ReadonlyArray<{ code: string }>;
  }>,
): SeedSchoolType[] {
  const codes = new Set(
    levels.flatMap((level) => [
      level.code.trim().toUpperCase(),
      ...level.classes.map((academicClass) =>
        academicClass.code.trim().toUpperCase(),
      ),
    ]),
  );

  const hasEarlyYears =
    codes.has("EARLY_YEARS") ||
    codes.has("EARLY_LEARNING") ||
    codes.has("NURSERY") ||
    codes.has("RECEPTION") ||
    codes.has("PRE_K") ||
    codes.has("K") ||
    [...codes].some((code) => /^NUR_/.test(code));

  const hasPrimary =
    codes.has("PRIMARY") ||
    codes.has("ELEMENTARY") ||
    [...codes].some(
      (code) =>
        /^PRI_/.test(code) ||
        /^YEAR_[1-6]$/.test(code) ||
        /^GRADE_[1-5]$/.test(code),
    );

  const hasSecondary =
    codes.has("JUNIOR_SECONDARY") ||
    codes.has("SENIOR_SECONDARY") ||
    codes.has("SECONDARY") ||
    codes.has("MIDDLE") ||
    codes.has("HIGH") ||
    [...codes].some(
      (code) =>
        /^JSS_/.test(code) ||
        /^SS_/.test(code) ||
        /^YEAR_(?:[7-9]|1[0-3])$/.test(code) ||
        /^GRADE_(?:[6-9]|1[0-2])$/.test(code),
    );

  if (hasEarlyYears && hasPrimary && hasSecondary) {
    return ["NURSERY_PRIMARY_SECONDARY"];
  }

  if (hasEarlyYears && hasPrimary) {
    return ["NURSERY_PRIMARY"];
  }

  if (hasPrimary && hasSecondary) {
    return ["PRIMARY_SECONDARY"];
  }

  if (hasEarlyYears) {
    return ["EARLY_YEARS"];
  }

  if (hasPrimary) {
    return ["PRIMARY"];
  }

  if (hasSecondary) {
    return ["SECONDARY"];
  }

  return ["OTHER"];
}

const nigerianPrograms: readonly SeedProgram[] = [
  {
    name: "Science",
    code: "SCIENCE",
    sequence: 1,
    classCodes: ["SS_1", "SS_2", "SS_3"],
  },
  {
    name: "Commercial",
    code: "COMMERCIAL",
    sequence: 2,
    classCodes: ["SS_1", "SS_2", "SS_3"],
  },
  {
    name: "Arts",
    code: "ARTS",
    sequence: 3,
    classCodes: ["SS_1", "SS_2", "SS_3"],
  },
];

const britishPrograms: readonly SeedProgram[] = [
  {
    name: "Science",
    code: "SCIENCE",
    sequence: 1,
    classCodes: [
      "YEAR_7",
      "YEAR_8",
      "YEAR_9",
      "YEAR_10",
      "YEAR_11",
      "YEAR_12",
      "YEAR_13",
    ],
  },
  {
    name: "Humanities",
    code: "HUMANITIES",
    sequence: 2,
    classCodes: [
      "YEAR_7",
      "YEAR_8",
      "YEAR_9",
      "YEAR_10",
      "YEAR_11",
      "YEAR_12",
      "YEAR_13",
    ],
  },
  {
    name: "Languages",
    code: "LANGUAGES",
    sequence: 3,
    classCodes: [
      "YEAR_7",
      "YEAR_8",
      "YEAR_9",
      "YEAR_10",
      "YEAR_11",
      "YEAR_12",
      "YEAR_13",
    ],
  },
  {
    name: "Business",
    code: "BUSINESS",
    sequence: 4,
    classCodes: [
      "YEAR_7",
      "YEAR_8",
      "YEAR_9",
      "YEAR_10",
      "YEAR_11",
      "YEAR_12",
      "YEAR_13",
    ],
  },
  {
    name: "Creative Arts",
    code: "CREATIVE_ARTS",
    sequence: 5,
    classCodes: [
      "YEAR_7",
      "YEAR_8",
      "YEAR_9",
      "YEAR_10",
      "YEAR_11",
      "YEAR_12",
      "YEAR_13",
    ],
  },
];

// England Starter currently contains Nursery/Reception and Years 1-11.
// Keep its programme mappings within the classes that actually exist in that
// template; the full British template separately includes Years 1-13.
const englandStarterPrograms: readonly SeedProgram[] = [
  {
    name: "Science",
    code: "SCIENCE",
    sequence: 1,
    classCodes: ["YEAR_7", "YEAR_8", "YEAR_9", "YEAR_10", "YEAR_11"],
  },
  {
    name: "Humanities",
    code: "HUMANITIES",
    sequence: 2,
    classCodes: ["YEAR_7", "YEAR_8", "YEAR_9", "YEAR_10", "YEAR_11"],
  },
  {
    name: "Languages",
    code: "LANGUAGES",
    sequence: 3,
    classCodes: ["YEAR_7", "YEAR_8", "YEAR_9", "YEAR_10", "YEAR_11"],
  },
  {
    name: "Business",
    code: "BUSINESS",
    sequence: 4,
    classCodes: ["YEAR_7", "YEAR_8", "YEAR_9", "YEAR_10", "YEAR_11"],
  },
  {
    name: "Creative Arts",
    code: "CREATIVE_ARTS",
    sequence: 5,
    classCodes: ["YEAR_7", "YEAR_8", "YEAR_9", "YEAR_10", "YEAR_11"],
  },
];

const americanPrograms: readonly SeedProgram[] = [
  {
    name: "STEM",
    code: "STEM",
    sequence: 1,
    classCodes: ["GRADE_9", "GRADE_10", "GRADE_11", "GRADE_12"],
  },
  {
    name: "Humanities",
    code: "HUMANITIES",
    sequence: 2,
    classCodes: ["GRADE_9", "GRADE_10", "GRADE_11", "GRADE_12"],
  },
  {
    name: "Business",
    code: "BUSINESS",
    sequence: 3,
    classCodes: ["GRADE_9", "GRADE_10", "GRADE_11", "GRADE_12"],
  },
  {
    name: "Fine Arts",
    code: "FINE_ARTS",
    sequence: 4,
    classCodes: ["GRADE_9", "GRADE_10", "GRADE_11", "GRADE_12"],
  },
];


const nigerianEarlyYearsClasses = ["NUR_1", "NUR_2", "NUR_3"] as const;
const nigerianPrimaryClasses = ["PRI_1", "PRI_2", "PRI_3", "PRI_4", "PRI_5", "PRI_6"] as const;
const nigerianJuniorClasses = ["JSS_1", "JSS_2", "JSS_3"] as const;
const nigerianSeniorClasses = ["SS_1", "SS_2", "SS_3"] as const;

/**
 * These are editable starting suggestions, not a claim that every school must
 * teach every listed subject. The owner can adjust subjects and allocations
 * during onboarding and later in Academic Management.
 */
const nigerianSubjects: readonly SeedSubject[] = [
  { name: "Early Literacy and Communication", code: "EARLY_LITERACY", sequence: 1, isCompulsory: true, mappings: [{ classCodes: nigerianEarlyYearsClasses }] },
  { name: "Early Numeracy", code: "EARLY_NUMERACY", sequence: 2, isCompulsory: true, mappings: [{ classCodes: nigerianEarlyYearsClasses }] },
  { name: "Basic Science and Discovery", code: "EARLY_SCIENCE_DISCOVERY", sequence: 3, isCompulsory: true, mappings: [{ classCodes: nigerianEarlyYearsClasses }] },
  { name: "Social Habits and Values", code: "EARLY_SOCIAL_HABITS", sequence: 4, isCompulsory: true, mappings: [{ classCodes: nigerianEarlyYearsClasses }] },
  { name: "Health and Physical Development", code: "EARLY_PHYSICAL_DEVELOPMENT", sequence: 5, isCompulsory: true, mappings: [{ classCodes: nigerianEarlyYearsClasses }] },
  { name: "Creative Arts and Music", code: "EARLY_CREATIVE_ARTS", sequence: 6, isCompulsory: true, mappings: [{ classCodes: nigerianEarlyYearsClasses }] },
  { name: "Religious and Moral Instruction", code: "EARLY_RELIGIOUS_MORAL", sequence: 7, isCompulsory: false, mappings: [{ classCodes: nigerianEarlyYearsClasses, isCompulsory: false }] },

  { name: "English Studies", code: "ENGLISH_STUDIES", sequence: 8, isCompulsory: true, mappings: [{ classCodes: nigerianPrimaryClasses }, { classCodes: nigerianJuniorClasses }] },
  { name: "Mathematics", code: "MATHEMATICS", sequence: 9, isCompulsory: true, mappings: [{ classCodes: nigerianPrimaryClasses }, { classCodes: nigerianJuniorClasses }] },
  { name: "Basic Science and Technology", code: "BASIC_SCIENCE_TECHNOLOGY", sequence: 10, isCompulsory: true, mappings: [{ classCodes: nigerianPrimaryClasses }] },
  { name: "National Values Education", code: "NATIONAL_VALUES_EDUCATION", sequence: 11, isCompulsory: true, mappings: [{ classCodes: nigerianPrimaryClasses }] },
  { name: "Social Studies", code: "SOCIAL_STUDIES", sequence: 12, isCompulsory: true, mappings: [{ classCodes: nigerianPrimaryClasses }, { classCodes: nigerianJuniorClasses }] },
  { name: "Basic Digital Literacy", code: "BASIC_DIGITAL_LITERACY", sequence: 13, isCompulsory: true, mappings: [{ classCodes: nigerianPrimaryClasses }] },
  { name: "Physical and Health Education", code: "PHYSICAL_HEALTH_EDUCATION", sequence: 14, isCompulsory: true, mappings: [{ classCodes: nigerianPrimaryClasses }, { classCodes: nigerianJuniorClasses }] },
  { name: "Agricultural Science", code: "AGRICULTURAL_SCIENCE", sequence: 15, isCompulsory: false, mappings: [{ classCodes: nigerianPrimaryClasses, isCompulsory: false }, { classCodes: nigerianJuniorClasses, isCompulsory: false }] },
  { name: "Cultural and Creative Arts", code: "CULTURAL_CREATIVE_ARTS", sequence: 16, isCompulsory: true, mappings: [{ classCodes: nigerianPrimaryClasses }, { classCodes: nigerianJuniorClasses }] },
  { name: "Nigerian Language", code: "NIGERIAN_LANGUAGE", sequence: 17, isCompulsory: false, mappings: [{ classCodes: nigerianPrimaryClasses, isCompulsory: false }, { classCodes: nigerianJuniorClasses, isCompulsory: false }] },
  { name: "Home Economics", code: "HOME_ECONOMICS", sequence: 18, isCompulsory: false, mappings: [{ classCodes: nigerianPrimaryClasses, isCompulsory: false }, { classCodes: nigerianJuniorClasses, isCompulsory: false }] },
  { name: "Basic Technology", code: "BASIC_TECHNOLOGY", sequence: 19, isCompulsory: true, mappings: [{ classCodes: nigerianJuniorClasses }] },
  { name: "Business Studies", code: "BUSINESS_STUDIES", sequence: 20, isCompulsory: true, mappings: [{ classCodes: nigerianJuniorClasses }] },
  { name: "Computer Studies", code: "COMPUTER_STUDIES", sequence: 21, isCompulsory: true, mappings: [{ classCodes: nigerianJuniorClasses }] },
  {
    name: "Civic Education",
    code: "CIVIC_EDUCATION",
    sequence: 22,
    isCompulsory: true,
    mappings: [
      { classCodes: nigerianJuniorClasses },
      { classCodes: nigerianSeniorClasses },
    ],
  },
  { name: "French", code: "FRENCH", sequence: 23, isCompulsory: false, mappings: [{ classCodes: nigerianJuniorClasses, isCompulsory: false }] },
  { name: "Religious Studies", code: "RELIGIOUS_STUDIES", sequence: 24, isCompulsory: false, mappings: [{ classCodes: nigerianJuniorClasses, isCompulsory: false }] },

  { name: "English Language", code: "ENGLISH_LANGUAGE", sequence: 25, isCompulsory: true, mappings: [{ classCodes: nigerianSeniorClasses }] },
  { name: "General Mathematics", code: "GENERAL_MATHEMATICS", sequence: 26, isCompulsory: true, mappings: [{ classCodes: nigerianSeniorClasses }] },
  { name: "Information and Communication Technology", code: "SENIOR_ICT", sequence: 28, isCompulsory: false, mappings: [{ classCodes: nigerianSeniorClasses, isCompulsory: false }] },

  { name: "Biology", code: "BIOLOGY", sequence: 29, isCompulsory: true, mappings: [{ programCode: "SCIENCE", classCodes: nigerianSeniorClasses }] },
  { name: "Chemistry", code: "CHEMISTRY", sequence: 30, isCompulsory: true, mappings: [{ programCode: "SCIENCE", classCodes: nigerianSeniorClasses }] },
  { name: "Physics", code: "PHYSICS", sequence: 31, isCompulsory: true, mappings: [{ programCode: "SCIENCE", classCodes: nigerianSeniorClasses }] },
  { name: "Further Mathematics", code: "FURTHER_MATHEMATICS", sequence: 32, isCompulsory: false, mappings: [{ programCode: "SCIENCE", classCodes: nigerianSeniorClasses, isCompulsory: false }] },
  { name: "Technical Drawing", code: "TECHNICAL_DRAWING", sequence: 33, isCompulsory: false, mappings: [{ programCode: "SCIENCE", classCodes: nigerianSeniorClasses, isCompulsory: false }] },
  { name: "Economics", code: "ECONOMICS", sequence: 34, isCompulsory: true, mappings: [{ programCode: "COMMERCIAL", classCodes: nigerianSeniorClasses }, { programCode: "ARTS", classCodes: nigerianSeniorClasses, isCompulsory: false }] },
  { name: "Commerce", code: "COMMERCE", sequence: 35, isCompulsory: true, mappings: [{ programCode: "COMMERCIAL", classCodes: nigerianSeniorClasses }] },
  { name: "Financial Accounting", code: "FINANCIAL_ACCOUNTING", sequence: 36, isCompulsory: true, mappings: [{ programCode: "COMMERCIAL", classCodes: nigerianSeniorClasses }] },
  { name: "Marketing", code: "MARKETING", sequence: 37, isCompulsory: false, mappings: [{ programCode: "COMMERCIAL", classCodes: nigerianSeniorClasses, isCompulsory: false }] },
  { name: "Office Practice", code: "OFFICE_PRACTICE", sequence: 38, isCompulsory: false, mappings: [{ programCode: "COMMERCIAL", classCodes: nigerianSeniorClasses, isCompulsory: false }] },
  { name: "Literature in English", code: "LITERATURE_IN_ENGLISH", sequence: 39, isCompulsory: true, mappings: [{ programCode: "ARTS", classCodes: nigerianSeniorClasses }] },
  { name: "Government", code: "GOVERNMENT", sequence: 40, isCompulsory: true, mappings: [{ programCode: "ARTS", classCodes: nigerianSeniorClasses }, { programCode: "COMMERCIAL", classCodes: nigerianSeniorClasses, isCompulsory: false }] },
  { name: "History", code: "HISTORY", sequence: 41, isCompulsory: false, mappings: [{ programCode: "ARTS", classCodes: nigerianSeniorClasses, isCompulsory: false }] },
  { name: "Christian Religious Studies", code: "CHRISTIAN_RELIGIOUS_STUDIES", sequence: 42, isCompulsory: false, mappings: [{ programCode: "ARTS", classCodes: nigerianSeniorClasses, isCompulsory: false }] },
  { name: "Islamic Studies", code: "ISLAMIC_STUDIES", sequence: 43, isCompulsory: false, mappings: [{ programCode: "ARTS", classCodes: nigerianSeniorClasses, isCompulsory: false }] },
];

const britishEarlyYearsClasses = ["NURSERY", "RECEPTION"] as const;
const britishPrimaryClasses = ["YEAR_1", "YEAR_2", "YEAR_3", "YEAR_4", "YEAR_5", "YEAR_6"] as const;
const britishSecondaryClasses = ["YEAR_7", "YEAR_8", "YEAR_9"] as const;
const britishUpperSecondaryClasses = ["YEAR_10", "YEAR_11", "YEAR_12", "YEAR_13"] as const;
const britishSecondaryAllClasses = [...britishSecondaryClasses, ...britishUpperSecondaryClasses] as const;

const britishSubjects: readonly SeedSubject[] = [
  { name: "Communication and Language", code: "COMMUNICATION_LANGUAGE", sequence: 1, isCompulsory: true, mappings: [{ classCodes: britishEarlyYearsClasses }] },
  { name: "Early Literacy", code: "BRITISH_EARLY_LITERACY", sequence: 2, isCompulsory: true, mappings: [{ classCodes: britishEarlyYearsClasses }] },
  { name: "Early Mathematics", code: "BRITISH_EARLY_MATHEMATICS", sequence: 3, isCompulsory: true, mappings: [{ classCodes: britishEarlyYearsClasses }] },
  { name: "Understanding the World", code: "UNDERSTANDING_THE_WORLD", sequence: 4, isCompulsory: true, mappings: [{ classCodes: britishEarlyYearsClasses }] },
  { name: "Physical Development", code: "BRITISH_PHYSICAL_DEVELOPMENT", sequence: 5, isCompulsory: true, mappings: [{ classCodes: britishEarlyYearsClasses }] },
  { name: "Expressive Arts and Design", code: "EXPRESSIVE_ARTS_DESIGN", sequence: 6, isCompulsory: true, mappings: [{ classCodes: britishEarlyYearsClasses }] },
  { name: "Personal, Social and Emotional Development", code: "PSED", sequence: 7, isCompulsory: true, mappings: [{ classCodes: britishEarlyYearsClasses }] },

  { name: "English", code: "ENGLISH", sequence: 8, isCompulsory: true, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryAllClasses] }] },
  { name: "Mathematics", code: "BRITISH_MATHEMATICS", sequence: 9, isCompulsory: true, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryAllClasses] }] },
  { name: "Science", code: "BRITISH_SCIENCE", sequence: 10, isCompulsory: true, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryClasses] }] },
  { name: "Computing", code: "COMPUTING", sequence: 11, isCompulsory: true, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryAllClasses] }] },
  { name: "History", code: "BRITISH_HISTORY", sequence: 12, isCompulsory: false, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryClasses], isCompulsory: false }, { programCode: "HUMANITIES", classCodes: britishUpperSecondaryClasses }] },
  { name: "Geography", code: "BRITISH_GEOGRAPHY", sequence: 13, isCompulsory: false, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryClasses], isCompulsory: false }, { programCode: "HUMANITIES", classCodes: britishUpperSecondaryClasses }] },
  { name: "Physical Education", code: "BRITISH_PHYSICAL_EDUCATION", sequence: 14, isCompulsory: true, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryAllClasses] }] },
  { name: "Art and Design", code: "ART_AND_DESIGN", sequence: 15, isCompulsory: false, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryClasses], isCompulsory: false }, { programCode: "CREATIVE_ARTS", classCodes: britishUpperSecondaryClasses }] },
  { name: "Design and Technology", code: "DESIGN_TECHNOLOGY", sequence: 16, isCompulsory: false, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryClasses], isCompulsory: false }] },
  { name: "Music", code: "BRITISH_MUSIC", sequence: 17, isCompulsory: false, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryClasses], isCompulsory: false }, { programCode: "CREATIVE_ARTS", classCodes: britishUpperSecondaryClasses }] },
  { name: "Religious Education", code: "RELIGIOUS_EDUCATION", sequence: 18, isCompulsory: false, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryAllClasses], isCompulsory: false }] },
  { name: "Personal, Social, Health and Economic Education", code: "PSHE", sequence: 19, isCompulsory: true, mappings: [{ classCodes: [...britishPrimaryClasses, ...britishSecondaryAllClasses] }] },
  { name: "Modern Foreign Languages", code: "MODERN_FOREIGN_LANGUAGES", sequence: 20, isCompulsory: false, mappings: [{ classCodes: britishSecondaryClasses, isCompulsory: false }, { programCode: "LANGUAGES", classCodes: britishUpperSecondaryClasses }] },
  { name: "Biology", code: "BRITISH_BIOLOGY", sequence: 21, isCompulsory: true, mappings: [{ programCode: "SCIENCE", classCodes: britishUpperSecondaryClasses }] },
  { name: "Chemistry", code: "BRITISH_CHEMISTRY", sequence: 22, isCompulsory: true, mappings: [{ programCode: "SCIENCE", classCodes: britishUpperSecondaryClasses }] },
  { name: "Physics", code: "BRITISH_PHYSICS", sequence: 23, isCompulsory: true, mappings: [{ programCode: "SCIENCE", classCodes: britishUpperSecondaryClasses }] },
  { name: "Further Mathematics", code: "BRITISH_FURTHER_MATHEMATICS", sequence: 24, isCompulsory: false, mappings: [{ programCode: "SCIENCE", classCodes: britishUpperSecondaryClasses, isCompulsory: false }] },
  { name: "Sociology", code: "SOCIOLOGY", sequence: 25, isCompulsory: false, mappings: [{ programCode: "HUMANITIES", classCodes: britishUpperSecondaryClasses, isCompulsory: false }] },
  { name: "Psychology", code: "PSYCHOLOGY", sequence: 26, isCompulsory: false, mappings: [{ programCode: "HUMANITIES", classCodes: britishUpperSecondaryClasses, isCompulsory: false }] },
  { name: "French", code: "BRITISH_FRENCH", sequence: 27, isCompulsory: false, mappings: [{ programCode: "LANGUAGES", classCodes: britishUpperSecondaryClasses, isCompulsory: false }] },
  { name: "Spanish", code: "SPANISH", sequence: 28, isCompulsory: false, mappings: [{ programCode: "LANGUAGES", classCodes: britishUpperSecondaryClasses, isCompulsory: false }] },
  { name: "German", code: "GERMAN", sequence: 29, isCompulsory: false, mappings: [{ programCode: "LANGUAGES", classCodes: britishUpperSecondaryClasses, isCompulsory: false }] },
  { name: "Business Studies", code: "BRITISH_BUSINESS_STUDIES", sequence: 30, isCompulsory: true, mappings: [{ programCode: "BUSINESS", classCodes: britishUpperSecondaryClasses }] },
  { name: "Economics", code: "BRITISH_ECONOMICS", sequence: 31, isCompulsory: false, mappings: [{ programCode: "BUSINESS", classCodes: britishUpperSecondaryClasses, isCompulsory: false }] },
  { name: "Accounting", code: "ACCOUNTING", sequence: 32, isCompulsory: false, mappings: [{ programCode: "BUSINESS", classCodes: britishUpperSecondaryClasses, isCompulsory: false }] },
  { name: "Drama", code: "DRAMA", sequence: 33, isCompulsory: false, mappings: [{ programCode: "CREATIVE_ARTS", classCodes: britishUpperSecondaryClasses, isCompulsory: false }] },
  { name: "Media Studies", code: "MEDIA_STUDIES", sequence: 34, isCompulsory: false, mappings: [{ programCode: "CREATIVE_ARTS", classCodes: britishUpperSecondaryClasses, isCompulsory: false }] },
];

const americanEarlyLearningClasses = ["PRE_K", "K"] as const;
const americanElementaryClasses = ["GRADE_1", "GRADE_2", "GRADE_3", "GRADE_4", "GRADE_5"] as const;
const americanMiddleClasses = ["GRADE_6", "GRADE_7", "GRADE_8"] as const;
const americanHighClasses = ["GRADE_9", "GRADE_10", "GRADE_11", "GRADE_12"] as const;

const americanSubjects: readonly SeedSubject[] = [
  { name: "Early Literacy", code: "US_EARLY_LITERACY", sequence: 1, isCompulsory: true, mappings: [{ classCodes: americanEarlyLearningClasses }] },
  { name: "Early Numeracy", code: "US_EARLY_NUMERACY", sequence: 2, isCompulsory: true, mappings: [{ classCodes: americanEarlyLearningClasses }] },
  { name: "Discovery Science", code: "US_DISCOVERY_SCIENCE", sequence: 3, isCompulsory: true, mappings: [{ classCodes: americanEarlyLearningClasses }] },
  { name: "Social and Emotional Learning", code: "SOCIAL_EMOTIONAL_LEARNING", sequence: 4, isCompulsory: true, mappings: [{ classCodes: americanEarlyLearningClasses }] },
  { name: "Creative Expression", code: "CREATIVE_EXPRESSION", sequence: 5, isCompulsory: true, mappings: [{ classCodes: americanEarlyLearningClasses }] },
  { name: "English Language Arts", code: "ENGLISH_LANGUAGE_ARTS", sequence: 6, isCompulsory: true, mappings: [{ classCodes: [...americanElementaryClasses, ...americanMiddleClasses, ...americanHighClasses] }] },
  { name: "Mathematics", code: "US_MATHEMATICS", sequence: 7, isCompulsory: true, mappings: [{ classCodes: [...americanElementaryClasses, ...americanMiddleClasses, ...americanHighClasses] }] },
  { name: "Science", code: "US_SCIENCE", sequence: 8, isCompulsory: true, mappings: [{ classCodes: [...americanElementaryClasses, ...americanMiddleClasses, ...americanHighClasses] }] },
  { name: "Social Studies", code: "US_SOCIAL_STUDIES", sequence: 9, isCompulsory: true, mappings: [{ classCodes: [...americanElementaryClasses, ...americanMiddleClasses, ...americanHighClasses] }] },
  { name: "Physical Education", code: "US_PHYSICAL_EDUCATION", sequence: 10, isCompulsory: true, mappings: [{ classCodes: [...americanElementaryClasses, ...americanMiddleClasses, ...americanHighClasses] }] },
  { name: "Health Education", code: "US_HEALTH_EDUCATION", sequence: 11, isCompulsory: false, mappings: [{ classCodes: [...americanMiddleClasses, ...americanHighClasses], isCompulsory: false }] },
  { name: "Visual Arts", code: "US_VISUAL_ARTS", sequence: 12, isCompulsory: false, mappings: [{ classCodes: [...americanElementaryClasses, ...americanMiddleClasses], isCompulsory: false }, { programCode: "FINE_ARTS", classCodes: americanHighClasses }] },
  { name: "Music", code: "US_MUSIC", sequence: 13, isCompulsory: false, mappings: [{ classCodes: [...americanElementaryClasses, ...americanMiddleClasses], isCompulsory: false }, { programCode: "FINE_ARTS", classCodes: americanHighClasses }] },
  { name: "Digital Literacy", code: "US_DIGITAL_LITERACY", sequence: 14, isCompulsory: true, mappings: [{ classCodes: [...americanElementaryClasses, ...americanMiddleClasses, ...americanHighClasses] }] },
  { name: "World Languages", code: "WORLD_LANGUAGES", sequence: 15, isCompulsory: false, mappings: [{ classCodes: [...americanMiddleClasses], isCompulsory: false }] },
  { name: "Biology", code: "US_BIOLOGY", sequence: 16, isCompulsory: true, mappings: [{ programCode: "STEM", classCodes: americanHighClasses }] },
  { name: "Chemistry", code: "US_CHEMISTRY", sequence: 17, isCompulsory: true, mappings: [{ programCode: "STEM", classCodes: americanHighClasses }] },
  { name: "Physics", code: "US_PHYSICS", sequence: 18, isCompulsory: true, mappings: [{ programCode: "STEM", classCodes: americanHighClasses }] },
  { name: "Computer Science", code: "US_COMPUTER_SCIENCE", sequence: 19, isCompulsory: false, mappings: [{ programCode: "STEM", classCodes: americanHighClasses, isCompulsory: false }] },
  { name: "Engineering and Design", code: "ENGINEERING_DESIGN", sequence: 20, isCompulsory: false, mappings: [{ programCode: "STEM", classCodes: americanHighClasses, isCompulsory: false }] },
  { name: "United States History", code: "US_HISTORY", sequence: 21, isCompulsory: true, mappings: [{ programCode: "HUMANITIES", classCodes: americanHighClasses }] },
  { name: "World History", code: "WORLD_HISTORY", sequence: 22, isCompulsory: false, mappings: [{ programCode: "HUMANITIES", classCodes: americanHighClasses, isCompulsory: false }] },
  { name: "Government and Civics", code: "GOVERNMENT_CIVICS", sequence: 23, isCompulsory: false, mappings: [{ programCode: "HUMANITIES", classCodes: americanHighClasses, isCompulsory: false }] },
  { name: "Geography", code: "US_GEOGRAPHY", sequence: 24, isCompulsory: false, mappings: [{ programCode: "HUMANITIES", classCodes: americanHighClasses, isCompulsory: false }] },
  { name: "Psychology", code: "US_PSYCHOLOGY", sequence: 25, isCompulsory: false, mappings: [{ programCode: "HUMANITIES", classCodes: americanHighClasses, isCompulsory: false }] },
  { name: "Entrepreneurship", code: "ENTREPRENEURSHIP", sequence: 26, isCompulsory: true, mappings: [{ programCode: "BUSINESS", classCodes: americanHighClasses }] },
  { name: "Economics", code: "US_ECONOMICS", sequence: 27, isCompulsory: false, mappings: [{ programCode: "BUSINESS", classCodes: americanHighClasses, isCompulsory: false }] },
  { name: "Accounting", code: "US_ACCOUNTING", sequence: 28, isCompulsory: false, mappings: [{ programCode: "BUSINESS", classCodes: americanHighClasses, isCompulsory: false }] },
  { name: "Business Management", code: "BUSINESS_MANAGEMENT", sequence: 29, isCompulsory: false, mappings: [{ programCode: "BUSINESS", classCodes: americanHighClasses, isCompulsory: false }] },
  { name: "Drama and Theatre", code: "DRAMA_THEATRE", sequence: 30, isCompulsory: false, mappings: [{ programCode: "FINE_ARTS", classCodes: americanHighClasses, isCompulsory: false }] },
  { name: "Media Arts", code: "MEDIA_ARTS", sequence: 31, isCompulsory: false, mappings: [{ programCode: "FINE_ARTS", classCodes: americanHighClasses, isCompulsory: false }] },
];

const templates: SeedTemplate[] = [
  {
    name: "Nigerian Standard",
    code: "NIGERIAN_STANDARD",
    description:
      "Common Nigerian nursery, primary, junior secondary and senior secondary structure.",
    educationSystem: "NIGERIAN",
    levels: [
      {
        name: "Early Years",
        code: "EARLY_YEARS",
        sequence: 1,
        classes: classRows([
          ["Nursery 1", "NUR_1"],
          ["Nursery 2", "NUR_2"],
          ["Nursery 3", "NUR_3"],
        ]),
      },
      {
        name: "Primary",
        code: "PRIMARY",
        sequence: 2,
        classes: classRows([
          ["Primary 1", "PRI_1"],
          ["Primary 2", "PRI_2"],
          ["Primary 3", "PRI_3"],
          ["Primary 4", "PRI_4"],
          ["Primary 5", "PRI_5"],
          ["Primary 6", "PRI_6"],
        ]),
      },
      {
        name: "Junior Secondary",
        code: "JUNIOR_SECONDARY",
        sequence: 3,
        classes: classRows([
          ["JSS 1", "JSS_1"],
          ["JSS 2", "JSS_2"],
          ["JSS 3", "JSS_3"],
        ]),
      },
      {
        name: "Senior Secondary",
        code: "SENIOR_SECONDARY",
        sequence: 4,
        classes: classRows([
          ["SS 1", "SS_1"],
          ["SS 2", "SS_2"],
          ["SS 3", "SS_3"],
        ]),
      },
    ],
    terms: [
      ["First Term", "FIRST_TERM"],
      ["Second Term", "SECOND_TERM"],
      ["Third Term", "THIRD_TERM"],
    ],
    programs: nigerianPrograms,
    subjects: nigerianSubjects,
  },
  {
    name: "British",
    code: "BRITISH",
    description:
      "Year-based academic structure commonly used by British-style schools.",
    educationSystem: "BRITISH",
    levels: [
      {
        name: "Early Years",
        code: "EARLY_YEARS",
        sequence: 1,
        classes: classRows([
          ["Nursery", "NURSERY"],
          ["Reception", "RECEPTION"],
        ]),
      },
      {
        name: "Primary",
        code: "PRIMARY",
        sequence: 2,
        classes: classRows([
          ["Year 1", "YEAR_1"],
          ["Year 2", "YEAR_2"],
          ["Year 3", "YEAR_3"],
          ["Year 4", "YEAR_4"],
          ["Year 5", "YEAR_5"],
          ["Year 6", "YEAR_6"],
        ]),
      },
      {
        name: "Secondary",
        code: "SECONDARY",
        sequence: 3,
        classes: classRows([
          ["Year 7", "YEAR_7"],
          ["Year 8", "YEAR_8"],
          ["Year 9", "YEAR_9"],
          ["Year 10", "YEAR_10"],
          ["Year 11", "YEAR_11"],
          ["Year 12", "YEAR_12"],
          ["Year 13", "YEAR_13"],
        ]),
      },
    ],
    terms: [
      ["Term 1", "TERM_1"],
      ["Term 2", "TERM_2"],
      ["Term 3", "TERM_3"],
    ],
    programs: britishPrograms,
    subjects: britishSubjects,
  },
  {
    name: "American",
    code: "AMERICAN",
    description:
      "Grade-based academic structure commonly used by American-style schools.",
    educationSystem: "AMERICAN",
    levels: [
      {
        name: "Early Learning",
        code: "EARLY_LEARNING",
        sequence: 1,
        classes: classRows([
          ["Pre-Kindergarten", "PRE_K"],
          ["Kindergarten", "K"],
        ]),
      },
      {
        name: "Elementary School",
        code: "ELEMENTARY",
        sequence: 2,
        classes: classRows([
          ["Grade 1", "GRADE_1"],
          ["Grade 2", "GRADE_2"],
          ["Grade 3", "GRADE_3"],
          ["Grade 4", "GRADE_4"],
          ["Grade 5", "GRADE_5"],
        ]),
      },
      {
        name: "Middle School",
        code: "MIDDLE",
        sequence: 3,
        classes: classRows([
          ["Grade 6", "GRADE_6"],
          ["Grade 7", "GRADE_7"],
          ["Grade 8", "GRADE_8"],
        ]),
      },
      {
        name: "High School",
        code: "HIGH",
        sequence: 4,
        classes: classRows([
          ["Grade 9", "GRADE_9"],
          ["Grade 10", "GRADE_10"],
          ["Grade 11", "GRADE_11"],
          ["Grade 12", "GRADE_12"],
        ]),
      },
    ],
    terms: [
      ["Term 1", "TERM_1"],
      ["Term 2", "TERM_2"],
      ["Term 3", "TERM_3"],
    ],
    programs: americanPrograms,
    subjects: americanSubjects,
  },
];


/**
 * Build focused templates from each canonical curriculum.
 *
 * A school that offers only primary education should not have to select a
 * nursery-to-secondary template and provision stages it does not operate.
 * These variants reuse the canonical class/term/program definitions so the
 * curricula remain consistent across the full and focused templates.
 */
const phaseDefinitions = [
  {
    codeSuffix: "EARLY_YEARS_ONLY",
    title: "Early Years Only",
    stageCodes: ["EARLY_YEARS", "EARLY_LEARNING"],
  },
  {
    codeSuffix: "PRIMARY_ONLY",
    title: "Primary Only",
    stageCodes: ["PRIMARY", "ELEMENTARY"],
  },
  {
    codeSuffix: "SECONDARY_ONLY",
    title: "Secondary Only",
    stageCodes: [
      "JUNIOR_SECONDARY",
      "SENIOR_SECONDARY",
      "SECONDARY",
      "MIDDLE",
      "HIGH",
    ],
  },
  {
    codeSuffix: "NURSERY_PRIMARY",
    title: "Nursery and Primary",
    stageCodes: [
      "EARLY_YEARS",
      "EARLY_LEARNING",
      "PRIMARY",
      "ELEMENTARY",
    ],
  },
  {
    codeSuffix: "PRIMARY_SECONDARY",
    title: "Primary and Secondary",
    stageCodes: [
      "PRIMARY",
      "ELEMENTARY",
      "JUNIOR_SECONDARY",
      "SENIOR_SECONDARY",
      "SECONDARY",
      "MIDDLE",
      "HIGH",
    ],
  },
] as const;

const phaseSpecificTemplates: SeedTemplate[] = templates.flatMap(
  (baseTemplate) =>
    phaseDefinitions.flatMap((definition) => {
      const acceptedStageCodes = new Set<string>(definition.stageCodes);

      const selectedLevels = baseTemplate.levels
        .filter((level) => acceptedStageCodes.has(level.code))
        .map((level, index) => ({
          ...level,
          sequence: index + 1,
        }));

      // Do not create an empty or incomplete template for a curriculum
      // that does not contain the requested phase.
      if (selectedLevels.length === 0) {
        return [];
      }

      const availableClassCodes = new Set(
        selectedLevels.flatMap((level) =>
          level.classes.map((academicClass) => academicClass.code),
        ),
      );

      // Keep only programme suggestions whose classes exist in this
      // focused template. Primary-only and Early-Years-only templates
      // therefore do not inherit secondary subject pathways.
      const selectedPrograms: SeedProgram[] = baseTemplate.programs
        .map((program) => ({
          ...program,
          classCodes: program.classCodes.filter((classCode) =>
            availableClassCodes.has(classCode),
          ),
        }))
        .filter((program) => program.classCodes.length > 0);

      const selectedProgramCodes = new Set(
        selectedPrograms.map((program) => program.code),
      );
      const selectedSubjects: SeedSubject[] = baseTemplate.subjects
        .map((subject) => ({
          ...subject,
          mappings: subject.mappings
            .map((mapping) => ({
              ...mapping,
              classCodes: mapping.classCodes.filter((classCode) => {
                if (!availableClassCodes.has(classCode)) return false;
                if (!mapping.programCode) return true;
                const program = selectedPrograms.find(
                  (item) => item.code === mapping.programCode,
                );
                return (
                  selectedProgramCodes.has(mapping.programCode) &&
                  Boolean(program?.classCodes.includes(classCode))
                );
              }),
            }))
            .filter((mapping) => mapping.classCodes.length > 0),
        }))
        .filter((subject) => subject.mappings.length > 0);

      return [
        {
          name: `${baseTemplate.name} — ${definition.title}`,
          code: `${baseTemplate.code}_${definition.codeSuffix}`,
          description: `${baseTemplate.description} Focused structure for ${definition.title.toLowerCase()} schools.`,
          educationSystem: baseTemplate.educationSystem,
          levels: selectedLevels,
          terms: baseTemplate.terms,
          programs: selectedPrograms,
          subjects: selectedSubjects,
        },
      ];
    }),
);

/**
 * "OTHER" school types and education systems are intentionally not assigned
 * an invented generic curriculum. Platform administrators can create those
 * school-specific templates through the academic-template administration UI.
 */
const allTemplates: SeedTemplate[] = [
  ...templates,
  ...phaseSpecificTemplates,
];

/**
 * Creates or updates the global template program catalogue and replaces its
 * default class mappings with the exact mappings defined by this seed.
 * This is intentionally limited to global template data; it does not touch
 * any school's own Program or ProgramClass records.
 */
async function syncTemplatePrograms(
  templateId: string,
  classIdsByCode: Map<string, string>,
  programs: readonly SeedProgram[],
): Promise<Map<string, string>> {
  const programCodes = new Set<string>();
  const programIdsByCode = new Map<string, string>();

  for (const programData of programs) {
    if (programCodes.has(programData.code)) {
      throw new Error(
        `Duplicate program code ${programData.code} in template ${templateId}.`,
      );
    }
    programCodes.add(programData.code);

    const classCodeSet = new Set(programData.classCodes);
    if (classCodeSet.size !== programData.classCodes.length) {
      throw new Error(
        `Duplicate class code in the ${programData.code} mapping.`,
      );
    }

    // Resolve and validate all class codes before changing this program's mappings.
    const classIds = programData.classCodes.map((classCode) => {
      const classId = classIdsByCode.get(classCode);

      if (!classId) {
        throw new Error(
          `Missing template class ${classCode} while seeding ${programData.code}.`,
        );
      }

      return classId;
    });

    const program = await prisma.academicTemplateProgram.upsert({
      where: {
        templateId_code: {
          templateId,
          code: programData.code,
        },
      },
      update: {
        name: programData.name,
        sequence: programData.sequence,
      },
      create: {
        templateId,
        name: programData.name,
        code: programData.code,
        sequence: programData.sequence,
      },
      select: { id: true },
    });

    programIdsByCode.set(programData.code, program.id);

    await prisma.academicTemplateProgramClass.deleteMany({
      where: { programId: program.id },
    });

    if (classIds.length > 0) {
      await prisma.academicTemplateProgramClass.createMany({
        data: classIds.map((classId) => ({
          templateId,
          programId: program.id,
          classId,
        })),
      });
    }
  }

  return programIdsByCode;
}

/**
 * Creates/updates the global template subject catalogue and replaces the
 * seeded subject's class/program mappings. Additional administrator-created
 * template subjects are left untouched.
 */
async function syncTemplateSubjects(
  templateId: string,
  classIdsByCode: Map<string, string>,
  subjects: readonly SeedSubject[],
  programs: readonly SeedProgram[],
  programIdsByCode: Map<string, string>,
) {
  const subjectCodes = new Set<string>();
  const subjectNames = new Set<string>();

  // Older seed versions stored Civic Education twice: once for JSS and once
  // for SS. Remove only that retired seed record from each affected template.
  // Its mappings are recreated under the single canonical CIVIC_EDUCATION row.
  const retiredSeedSubjectCodes = ["SENIOR_CIVIC_EDUCATION"] as const;
  for (const retiredCode of retiredSeedSubjectCodes) {
    const retiredSubject = await prisma.academicTemplateSubject.findUnique({
      where: {
        templateId_code: {
          templateId,
          code: retiredCode,
        },
      },
      select: { id: true },
    });

    if (retiredSubject) {
      await prisma.academicTemplateClassSubject.deleteMany({
        where: {
          templateId,
          subjectId: retiredSubject.id,
        },
      });
      await prisma.academicTemplateSubject.delete({
        where: { id: retiredSubject.id },
      });
      console.info(
        `[SEED] ${templateId}: removed retired subject ${retiredCode}.`,
      );
    }
  }

  const programClassCodesByCode = new Map<string, Set<string>>(
    programs.map(
      (program): [string, Set<string>] => [
        program.code,
        new Set(program.classCodes),
      ],
    ),
  );

  for (const subjectData of subjects) {
    if (subjectCodes.has(subjectData.code)) {
      throw new Error(
        `Duplicate subject code ${subjectData.code} in template ${templateId}.`,
      );
    }
    subjectCodes.add(subjectData.code);

    const normalizedSubjectName = subjectData.name.trim().toLocaleLowerCase();
    if (subjectNames.has(normalizedSubjectName)) {
      throw new Error(
        `Duplicate subject name "${subjectData.name}" in template ${templateId}.`,
      );
    }
    subjectNames.add(normalizedSubjectName);

    const subject = await prisma.academicTemplateSubject.upsert({
      where: {
        templateId_code: {
          templateId,
          code: subjectData.code,
        },
      },
      update: {
        name: subjectData.name,
        description: subjectData.description ?? null,
        isCompulsory: subjectData.isCompulsory,
        sequence: subjectData.sequence,
      },
      create: {
        templateId,
        name: subjectData.name,
        code: subjectData.code,
        description: subjectData.description ?? null,
        isCompulsory: subjectData.isCompulsory,
        sequence: subjectData.sequence,
      },
      select: { id: true },
    });

    const mappingsToCreate: Array<{
      templateId: string;
      classId: string;
      subjectId: string;
      programId: string | null;
      isCompulsory: boolean;
    }> = [];
    const mappingKeys = new Set<string>();
    const classWideCodes = new Set<string>();
    const programSpecificCodes = new Set<string>();

    for (const mapping of subjectData.mappings) {
      const programId = mapping.programCode
        ? programIdsByCode.get(mapping.programCode)
        : null;

      if (mapping.programCode && !programId) {
        throw new Error(
          `Missing programme ${mapping.programCode} while seeding subject ${subjectData.code}.`,
        );
      }

      const allowedProgramClasses = mapping.programCode
        ? programClassCodesByCode.get(mapping.programCode)
        : undefined;

      for (const classCode of mapping.classCodes) {
        const classId = classIdsByCode.get(classCode);
        if (!classId) {
          throw new Error(
            `Missing template class ${classCode} while seeding subject ${subjectData.code}.`,
          );
        }

        if (mapping.programCode && !allowedProgramClasses?.has(classCode)) {
          throw new Error(
            `Class ${classCode} is not assigned to programme ${mapping.programCode} for subject ${subjectData.code}.`,
          );
        }

        const key = `${classCode}::${mapping.programCode ?? "ALL"}`;
        if (mappingKeys.has(key)) {
          throw new Error(
            `Duplicate ${mapping.programCode ?? "whole-class"} mapping for ${subjectData.code} in ${classCode}.`,
          );
        }
        mappingKeys.add(key);

        if (mapping.programCode) programSpecificCodes.add(classCode);
        else classWideCodes.add(classCode);

        mappingsToCreate.push({
          templateId,
          classId,
          subjectId: subject.id,
          programId: programId ?? null,
          isCompulsory: mapping.isCompulsory ?? subjectData.isCompulsory,
        });
      }
    }

    for (const classCode of classWideCodes) {
      if (programSpecificCodes.has(classCode)) {
        throw new Error(
          `Subject ${subjectData.code} has both whole-class and programme-specific mappings in ${classCode}. Choose one scope.`,
        );
      }
    }

    // Re-running the seeder replaces mappings for this seeded subject only.
    await prisma.academicTemplateClassSubject.deleteMany({
      where: { templateId, subjectId: subject.id },
    });

    if (mappingsToCreate.length > 0) {
      await prisma.academicTemplateClassSubject.createMany({
        data: mappingsToCreate,
      });
    }
  }
}

/**
 * Adds the same default programmes to a starter template that already exists
 * in the database but is not rebuilt by the canonical templates array above.
 * Existing levels/classes/sections are read-only in this helper.
 */
async function seedExistingTemplatePrograms(
  templateCode: string,
  programs: readonly SeedProgram[],
  subjects: readonly SeedSubject[],
  educationSystem: SeedEducationSystem,
) {
  const template = await prisma.academicTemplate.findUnique({
    where: { code: templateCode },
    select: {
      id: true,
      levels: {
        select: {
          code: true,
          classes: {
            select: {
              id: true,
              code: true,
            },
          },
        },
      },
    },
  });

  if (!template) {
    console.warn(
      `[SEED] Template ${templateCode} was not found; its programme suggestions were skipped.`,
    );
    return;
  }

  const classIdsByCode = new Map<string, string>();

  for (const level of template.levels) {
    for (const academicClass of level.classes) {
      classIdsByCode.set(academicClass.code, academicClass.id);
    }
  }

  // Classify existing starter templates using their persisted hierarchy.
  // This avoids guessing their school-type coverage from their names.
  await prisma.academicTemplate.update({
    where: { id: template.id },
    data: {
      supportedSchoolTypes: inferSupportedSchoolTypes(template.levels),
      supportedEducationSystems: [educationSystem],
    },
  });

  const programIdsByCode = await syncTemplatePrograms(
    template.id,
    classIdsByCode,
    programs,
  );
  const availableClassCodes = new Set(classIdsByCode.keys());
  const filteredSubjects = subjects
    .map((subject) => ({
      ...subject,
      mappings: subject.mappings
        .map((mapping) => {
          const program = mapping.programCode
            ? programs.find((item) => item.code === mapping.programCode)
            : undefined;
          return {
            ...mapping,
            classCodes: mapping.classCodes.filter(
              (classCode) =>
                availableClassCodes.has(classCode) &&
                (!mapping.programCode ||
                  Boolean(program?.classCodes.includes(classCode))),
            ),
          };
        })
        .filter((mapping) => mapping.classCodes.length > 0),
    }))
    .filter((subject) => subject.mappings.length > 0);

  await syncTemplateSubjects(
    template.id,
    classIdsByCode,
    filteredSubjects,
    programs,
    programIdsByCode,
  );

  console.info(
    `[SEED] ${templateCode}: ${programs.length} programme and ${filteredSubjects.length} subject suggestions configured.`,
  );
}

export async function seedAcademicTemplates() {
  for (const templateData of allTemplates) {
    const template = await prisma.academicTemplate.upsert({
      where: { code: templateData.code },
      update: {
        name: templateData.name,
        description: templateData.description,
        supportedSchoolTypes: inferSupportedSchoolTypes(templateData.levels),
        supportedEducationSystems: [templateData.educationSystem],
        isActive: true,
      },
      create: {
        name: templateData.name,
        code: templateData.code,
        description: templateData.description,
        supportedSchoolTypes: inferSupportedSchoolTypes(templateData.levels),
        supportedEducationSystems: [templateData.educationSystem],
      },
      select: { id: true },
    });

    // IMPORTANT: Older versions of these templates stored each grade
    // (NUR_1, PRI_1, SS_1, YEAR_1, GRADE_1, etc.) as an AcademicTemplateLevel.
    // Those legacy rows occupy sequence values that now belong to stage levels
    // such as Early Years, Primary, Secondary and High School. Remove only
    // those known legacy level rows BEFORE upserting the new staged levels;
    // otherwise PostgreSQL raises P2002 on
    // AcademicTemplateLevel(templateId, sequence).
    const newTemplateLevelCodes = new Set(
      templateData.levels.map((level) => level.code),
    );
    const migratedClassCodes = templateData.levels.flatMap((level) =>
      level.classes.map((academicClass) => academicClass.code),
    );
    const legacyLevelCodes = migratedClassCodes.filter(
      (code) => !newTemplateLevelCodes.has(code),
    );

    if (legacyLevelCodes.length > 0) {
      const deleted = await prisma.academicTemplateLevel.deleteMany({
        where: {
          templateId: template.id,
          code: { in: legacyLevelCodes },
        },
      });

      if (deleted.count > 0) {
        console.info(
          `[SEED] ${templateData.code}: removed ${deleted.count} legacy flat level rows before rebuilding the staged hierarchy.`,
        );
      }
    }

    const classIdsByCode = new Map<string, string>();

    for (const levelData of templateData.levels) {
      const level = await prisma.academicTemplateLevel.upsert({
        where: {
          templateId_code: {
            templateId: template.id,
            code: levelData.code,
          },
        },
        update: {
          name: levelData.name,
          sequence: levelData.sequence,
        },
        create: {
          templateId: template.id,
          name: levelData.name,
          code: levelData.code,
          sequence: levelData.sequence,
        },
        select: { id: true },
      });

      for (const classData of levelData.classes) {
        const academicClass = await prisma.academicTemplateClass.upsert({
          where: {
            templateId_code: {
              templateId: template.id,
              code: classData.code,
            },
          },
          update: {
            levelId: level.id,
            name: classData.name,
            sequence: classData.sequence,
          },
          create: {
            templateId: template.id,
            levelId: level.id,
            name: classData.name,
            code: classData.code,
            sequence: classData.sequence,
          },
          select: { id: true },
        });

        classIdsByCode.set(classData.code, academicClass.id);

        for (const [sectionIndex, [sectionName, sectionCode]] of
          classData.sections.entries()) {
          await prisma.academicTemplateSection.upsert({
            where: {
              templateClassId_code: {
                templateClassId: academicClass.id,
                code: sectionCode,
              },
            },
            update: {
              name: sectionName,
              sequence: sectionIndex + 1,
            },
            create: {
              templateClassId: academicClass.id,
              name: sectionName,
              code: sectionCode,
              sequence: sectionIndex + 1,
            },
          });
        }
      }
    }

    for (const [index, [termName, termCode]] of templateData.terms.entries()) {
      await prisma.academicTemplateTerm.upsert({
        where: {
          templateId_code: {
            templateId: template.id,
            code: termCode,
          },
        },
        update: {
          name: termName,
          sequence: index + 1,
        },
        create: {
          templateId: template.id,
          name: termName,
          code: termCode,
          sequence: index + 1,
        },
      });
    }

    const programIdsByCode = await syncTemplatePrograms(
      template.id,
      classIdsByCode,
      templateData.programs,
    );
    await syncTemplateSubjects(
      template.id,
      classIdsByCode,
      templateData.subjects,
      templateData.programs,
      programIdsByCode,
    );

    console.info(
      `[SEED] ${templateData.code}: ${templateData.levels.length} levels, ` +
        `${classIdsByCode.size} classes, ${templateData.programs.length} programme and ${templateData.subjects.length} subject suggestions configured.`,
    );
  }

  // These starter templates already exist in the database and retain their
  // current hierarchy. Add/update their default programme and subject catalogues.
  await seedExistingTemplatePrograms(
    "NIGERIAN_STARTER",
    nigerianPrograms,
    nigerianSubjects,
    "NIGERIAN",
  );
  await seedExistingTemplatePrograms(
    "ENGLAND_STARTER",
    englandStarterPrograms,
    britishSubjects,
    "BRITISH",
  );
  await seedExistingTemplatePrograms(
    "AMERICAN_STARTER",
    americanPrograms,
    americanSubjects,
    "AMERICAN",
  );
}


/**
 * Executable entry point for: npm run prisma:seed:academic-templates
 * Keep this file at the same location as the existing seed file so its
 * relative Prisma import remains valid.
 */
async function runAcademicTemplateSeed(): Promise<void> {
  try {
    await seedAcademicTemplates();
    console.info("[SEED] Academic templates and programme mappings completed.");
  } catch (error) {
    console.error("[SEED] Academic template seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void runAcademicTemplateSeed();
