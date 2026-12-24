import { createHash } from "node:crypto";
import { prisma } from "../apps/api/src/database/prisma.js";
import type { Prisma } from "../apps/api/src/generated/prisma/client.js";

/**
 * SchoolOS demo-data seeder.
 *
 * Creates a linked SchoolOS demo dataset for Sunrise Model:
 * profiles, enrollments, academic subjects, teacher assignments, attendance,
 * timetable, draft examination papers/questions, published source assessments
 * and exam results, component scores, draft calculated results and report-card
 * remarks/ratings.
 *
 * It does NOT create User/login accounts, passwords, invitations, payments,
 * or authentication credentials. Exam attempts/answers are not fabricated;
 * the completed exam result-source uses manually recorded ResultItem rows.
 *
 * Idempotency: IDs and business identifiers are deterministic for the school,
 * and bulk inserts use skipDuplicates. Existing non-demo records are preserved.
 */

const DEFAULTS = {
  // Sunrise Model school and its active SCHOOL_OWNER membership.
  schoolId: "498cf617-2215-4c04-a311-e6a8353f6359",
  actorMembershipId: "39fc74a9-b569-4522-a760-d679c1d89bf1",
  createdByUserId: "53b8ddcc-0756-4869-8478-633fda141f84",
  studentCount: 3_000,
  parentCount: 500,
  teacherCount: 200,
  batchSize: 500,
};

const schoolId = DEFAULTS.schoolId;
const requestedSchoolIdOverride = process.env.SEED_SCHOOL_ID?.trim();
const requestedActorMembershipOverride = process.env.SEED_ACTOR_MEMBERSHIP_ID?.trim();
const requestedCreatedByUserOverride = process.env.SEED_CREATED_BY_USER_ID?.trim();
const actorMembershipId = DEFAULTS.actorMembershipId;
// Resolve the active session and term for this school by default. These IDs
// are intentionally not copied from another tenant.
const requestedSessionId = process.env.SEED_SESSION_ID?.trim() || null;
// This dedicated runner targets the British template's Third Term by default.
// SEED_TERM_ID may be supplied, but it must resolve to sequence 3 unless the
// explicit SEED_TERM_SEQUENCE override is also changed.
const requestedTermId = process.env.SEED_TERM_ID?.trim() || null;
const requestedTermSequence = Number(process.env.SEED_TERM_SEQUENCE ?? "3");
// Third Term ranks each subject and the overall term result within each section.
const requestedTermRankingScope = "SECTION" as const;
const requestedSubjectRankingScope = "SECTION" as const;
const createdByUserId = DEFAULTS.createdByUserId;
// These quantities are intentionally locked to the exact demo cohort requested.
const studentCount = DEFAULTS.studentCount;
const parentCount = DEFAULTS.parentCount;
const teacherCount = DEFAULTS.teacherCount;
const batchSize = DEFAULTS.batchSize;
const attendanceDays = Number(process.env.SEED_ATTENDANCE_DAYS ?? 10);

const firstNames = [
  "Adebayo", "Aisha", "Akin", "Amara", "Ayomide", "Chiamaka", "Chinedu",
  "Damilola", "Daniel", "David", "Deborah", "Emeka", "Esther", "Favour",
  "Ifeoma", "Ibrahim", "Joshua", "Khadijah", "Kelechi", "Maryam", "Michael",
  "Ngozi", "Oluwaseun", "Oluwatobi", "Peace", "Samuel", "Temiloluwa",
  "Tomiwa", "Zainab", "Zara", "Joseph", "Grace", "John", "Victoria",
];
const lastNames = [
  "Adeyemi", "Afolabi", "Ahmed", "Akinwale", "Balogun", "Bello", "Chukwu",
  "Danladi", "Eze", "Ibrahim", "Ikechukwu", "James", "Lawal", "Musa",
  "Nwosu", "Okafor", "Okeke", "Olawale", "Oni", "Sani", "Udo", "Yakubu",
  "Yusuf", "Ojo", "Adebisi", "Obi", "Abubakar", "Adeniyi", "Ogunleye",
];
const occupations = [
  "Trader", "Teacher", "Civil Servant", "Engineer", "Nurse", "Entrepreneur",
  "Accountant", "Farmer", "Technician", "Public Servant", "Consultant",
];

function stableId(namespace: string, value: string): string {
  const hex = createHash("sha1")
    .update(`schoolos-demo:${namespace}:${value}`)
    .digest("hex")
    .slice(0, 32)
    .split("");
  hex[12] = "5";
  hex[16] = ((Number.parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16);
  const value32 = hex.join("");
  return `${value32.slice(0, 8)}-${value32.slice(8, 12)}-${value32.slice(12, 16)}-${value32.slice(16, 20)}-${value32.slice(20, 32)}`;
}

async function insertInBatches<T>(
  label: string,
  rows: T[],
  insert: (batch: T[]) => Promise<{ count: number }>,
): Promise<number> {
  let inserted = 0;
  for (let offset = 0; offset < rows.length; offset += batchSize) {
    const result = await insert(rows.slice(offset, offset + batchSize));
    inserted += result.count;
  }
  console.log(`[SEED] ${label}: ${inserted} inserted (${rows.length} prepared).`);
  return inserted;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function ageForClass(classCode: string, className: string): number {
  const code = `${classCode} ${className}`.toUpperCase();
  if (/\bNURSERY\b/.test(code)) return 3;
  if (/\bRECEPTION\b/.test(code)) return 4;
  const year = code.match(/\bYEAR[_ -]?(\d{1,2})\b/);
  if (year) return Math.min(17, 4 + Number(year[1]));
  return 10;
}

function dateOfBirth(age: number): Date {
  const value = new Date();
  value.setFullYear(value.getFullYear() - age);
  value.setUTCDate(Math.max(1, value.getUTCDate() - 3));
  return value;
}

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function round2(value: number): number {
  return Number(value.toFixed(2));
}

function decimalText(value: number): string {
  return round2(value).toFixed(2);
}

function percentageForDemo(studentSequence: number, subjectSequence: number, componentSequence: number): number {
  // Broad deterministic spread (27–98%) so report cards include varied grades,
  // subject positions, pass/fail totals and overall class rankings.
  return 27 + ((studentSequence * 17 + subjectSequence * 23 + componentSequence * 31) % 72);
}

function findDemoGradeBand(
  score: number,
  bands: Array<{
    minimumScore: unknown;
    maximumScore: unknown;
    grade: string;
    remark: string;
    isPassing: boolean | null;
    sequence: number;
  }>,
) {
  const normalizedScore = Math.round(score * 100);
  const matches = bands.filter((band) =>
    normalizedScore >= Math.round(Number(band.minimumScore) * 100) &&
    normalizedScore <= Math.round(Number(band.maximumScore) * 100),
  );
  if (matches.length !== 1) {
    throw new Error(
      `[SEED] Score ${score.toFixed(2)}% does not match exactly one active grade band. Check the active Sunrise Model grading configuration.`,
    );
  }
  return matches[0]!;
}

function competitionRanks(items: Array<{ id: string; score: number }>): Map<string, number> {
  const sorted = [...items].sort((a, b) => {
    const difference = Math.round(b.score * 100) - Math.round(a.score * 100);
    return difference || a.id.localeCompare(b.id);
  });
  const ranks = new Map<string, number>();
  let previousScore: number | null = null;
  let previousPosition = 0;
  for (const [index, item] of sorted.entries()) {
    const score = Math.round(item.score * 100);
    const position = score === previousScore ? previousPosition : index + 1;
    ranks.set(item.id, position);
    previousScore = score;
    previousPosition = position;
  }
  return ranks;
}

function utcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function recentSchoolDays(
  count: number,
  termStart: Date | null,
  termEnd: Date | null,
): Date[] {
  const yesterday = utcDay(new Date());
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const end = termEnd && utcDay(termEnd).getTime() < yesterday.getTime()
    ? utcDay(termEnd)
    : yesterday;
  const start = termStart ? utcDay(termStart) : null;
  const dates: Date[] = [];
  const cursor = new Date(end);
  let scanned = 0;

  while (dates.length < count && scanned < count * 4 + 40) {
    if (start && cursor.getTime() < start.getTime()) break;
    const day = cursor.getUTCDay();
    if (day !== 0 && day !== 6) dates.push(new Date(cursor));
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    scanned += 1;
  }

  return dates.reverse();
}


type QuestionOptionCode = "A" | "B" | "C" | "D";
type DemoQuestion = {
  questionText: string;
  options: Array<{ option: QuestionOptionCode; text: string }>;
  correctOption: QuestionOptionCode;
  explanation: string;
};
type RawQuestion = readonly [
  questionText: string,
  correctAnswer: string,
  distractorOne: string,
  distractorTwo: string,
  distractorThree: string,
  explanation: string,
];

function buildQuestionBank(rows: readonly RawQuestion[]): DemoQuestion[] {
  return rows.map(([questionText, correct, wrongOne, wrongTwo, wrongThree, explanation], index) => {
    const correctIndex = index % 4;
    const answers = [wrongOne, wrongTwo, wrongThree];
    answers.splice(correctIndex, 0, correct);
    return {
      questionText,
      options: answers.map((answer, optionIndex) => ({
        option: ("ABCD"[optionIndex]!) as QuestionOptionCode,
        text: answer,
      })),
      correctOption: ("ABCD"[correctIndex]!) as QuestionOptionCode,
      explanation,
    };
  });
}

// These are clearly labelled demonstration questions, not approved exam content.
// Every paper receives a subject-relevant set of 10 objective questions (10 marks each).
const QUESTION_BANKS = {
  ENGLISH: buildQuestionBank([
    ["Which word is a noun in the sentence: 'The pupils opened their books'?", "pupils", "opened", "their", "quickly", "A noun names a person, place, thing or idea; pupils names people."],
    ["Choose the correctly punctuated sentence.", "Where are you going?", "Where are you going.", "Where are you going,", "Where are you going!", "A direct question ends with a question mark."],
    ["What is the past tense of 'write'?", "wrote", "written", "writes", "writing", "The simple past tense of write is wrote."],
    ["Choose the adjective in: 'The bright stars filled the sky.'", "bright", "stars", "filled", "sky", "Bright describes the noun stars."],
    ["Which word is closest in meaning to 'rapid'?", "quick", "silent", "weak", "careful", "Rapid means fast or quick."],
    ["Choose the correct plural form of 'child'.", "children", "childs", "childes", "childrens", "Children is the irregular plural of child."],
    ["Which pronoun can replace 'Ngozi and I'?", "we", "they", "us", "she", "We is the subject pronoun for the speaker and another person."],
    ["Choose the correct conjunction: 'I wanted to play, ___ it was raining.'", "but", "because", "or", "so that", "But joins contrasting ideas."],
    ["Which sentence is in the present continuous tense?", "They are reading now.", "They read yesterday.", "They will read tomorrow.", "They have read.", "Are reading describes an action happening now."],
    ["What is the opposite of 'ancient'?", "modern", "old", "historic", "former", "Modern is the opposite of ancient."],
  ]),
  MATHEMATICS: buildQuestionBank([
    ["What is 3/4 expressed as a percentage?", "75%", "25%", "34%", "80%", "3 divided by 4 is 0.75, which is 75 percent."],
    ["What is the area of a rectangle 8 cm long and 5 cm wide?", "40 cm²", "13 cm²", "26 cm²", "80 cm²", "Area equals length multiplied by width: 8 × 5 = 40 cm²."],
    ["Solve: 5x = 35.", "x = 7", "x = 5", "x = 30", "x = 40", "Divide both sides by 5 to obtain x = 7."],
    ["What is the lowest common multiple of 4 and 6?", "12", "8", "18", "24", "12 is the smallest positive number divisible by both 4 and 6."],
    ["Evaluate 2³.", "8", "6", "9", "12", "2³ means 2 × 2 × 2 = 8."],
    ["Find the perimeter of a square with side 9 cm.", "36 cm", "18 cm", "27 cm", "81 cm", "A square has four equal sides, so 4 × 9 = 36 cm."],
    ["What is the value of 15% of 200?", "30", "15", "20", "45", "0.15 × 200 = 30."],
    ["Which of these numbers is prime?", "13", "15", "21", "27", "13 has exactly two positive factors: 1 and 13."],
    ["Simplify the ratio 12:18.", "2:3", "3:2", "4:9", "6:9", "Dividing both terms by their highest common factor, 6, gives 2:3."],
    ["What is the mean of 4, 6, 8 and 10?", "7", "6", "8", "28", "The sum is 28; 28 divided by 4 is 7."],
  ]),
  SCIENCE: buildQuestionBank([
    ["Which process changes liquid water into water vapour?", "Evaporation", "Condensation", "Freezing", "Melting", "Evaporation is the change from liquid to gas at the surface."],
    ["Which organ pumps blood around the human body?", "Heart", "Lungs", "Kidneys", "Stomach", "The heart contracts to circulate blood."],
    ["Which of these is a source of renewable energy?", "Solar energy", "Coal", "Petrol", "Natural gas", "Solar energy is replenished naturally by sunlight."],
    ["Which simple machine is commonly used to raise a flag?", "Pulley", "Wedge", "Screw", "Wheelbarrow", "A pulley changes the direction of force when raising a flag."],
    ["What do green plants need for photosynthesis?", "Light, water and carbon dioxide", "Only oxygen", "Only soil", "Salt and darkness", "Photosynthesis uses light energy, water and carbon dioxide."],
    ["Which state of matter has a fixed volume but no fixed shape?", "Liquid", "Solid", "Gas", "Plasma only", "A liquid takes the shape of its container but keeps a fixed volume."],
    ["Which instrument measures temperature?", "Thermometer", "Barometer", "Ammeter", "Rain gauge", "A thermometer measures temperature."],
    ["Which part of a plant absorbs most water from the soil?", "Roots", "Flower petals", "Fruit", "Stem bark", "Root hairs absorb water and dissolved minerals."],
    ["Which gas do humans breathe in for cellular respiration?", "Oxygen", "Carbon dioxide", "Nitrogen only", "Hydrogen", "Cells use oxygen to release energy from food during aerobic respiration."],
    ["What is the main function of the skeleton?", "Support and protection", "Digestion of food", "Pumping blood", "Producing sound", "The skeleton supports the body and protects organs."],
  ]),
  BIOLOGY: buildQuestionBank([
    ["What is the basic structural and functional unit of life?", "Cell", "Tissue", "Organ", "Organ system", "The cell is the basic unit of living organisms."],
    ["Which organelle is the main site of aerobic respiration?", "Mitochondrion", "Ribosome", "Vacuole", "Chloroplast", "Mitochondria release usable energy through aerobic respiration."],
    ["Which tissue transports water in flowering plants?", "Xylem", "Phloem", "Epidermis", "Cortex only", "Xylem transports water and mineral salts from roots."],
    ["Which molecule carries hereditary information?", "DNA", "Starch", "Glucose", "Cellulose", "DNA stores genetic information in cells."],
    ["Which process produces male and female gametes joining to form a zygote?", "Fertilisation", "Transpiration", "Germination", "Excretion", "Fertilisation is the fusion of male and female gametes."],
    ["Which organisms are producers in most ecosystems?", "Green plants", "Carnivores", "Fungi only", "Parasites", "Green plants make organic food by photosynthesis."],
    ["What is the function of red blood cells?", "Transport oxygen", "Produce bile", "Digest proteins", "Form urine", "Haemoglobin in red blood cells binds and transports oxygen."],
    ["Which part of a flower develops into a fruit after fertilisation?", "Ovary", "Anther", "Stigma", "Petal", "The ovary develops into the fruit after fertilisation."],
    ["What is the term for the variety of living organisms in an area?", "Biodiversity", "Population density", "Mutation", "Competition", "Biodiversity describes the variety of life in an area."],
    ["Which component of blood helps it clot?", "Platelets", "Red blood cells", "Plasma water only", "Lymphocytes only", "Platelets help form clots and reduce blood loss."],
  ]),
  CHEMISTRY: buildQuestionBank([
    ["What is the smallest unit of an element that retains its chemical properties?", "Atom", "Mixture", "Solution", "Compound", "An atom is the smallest unit of an element retaining its identity."],
    ["A substance with pH 3 is best described as what?", "Acidic", "Neutral", "Alkaline", "A salt only", "A pH below 7 indicates an acidic solution."],
    ["Which particle has a negative electrical charge?", "Electron", "Proton", "Neutron", "Nucleus", "Electrons carry a negative charge."],
    ["What is the chemical symbol for sodium?", "Na", "So", "S", "N", "The chemical symbol for sodium is Na."],
    ["Which method can separate an insoluble solid from a liquid?", "Filtration", "Fractional distillation", "Chromatography only", "Crystallisation only", "Filtration traps an insoluble solid while liquid passes through."],
    ["What type of bond involves sharing pairs of electrons?", "Covalent bond", "Ionic bond", "Metallic bond", "Hydrogen bond only", "Covalent bonding involves shared electron pairs."],
    ["Which gas is released when many acids react with carbonates?", "Carbon dioxide", "Oxygen", "Hydrogen", "Nitrogen", "Acid-carbonate reactions produce a salt, water and carbon dioxide."],
    ["What is the chemical formula of water?", "H₂O", "CO₂", "NaCl", "O₂", "A water molecule contains two hydrogen atoms and one oxygen atom."],
    ["Which process changes a solid directly into a gas?", "Sublimation", "Condensation", "Freezing", "Deposition", "Sublimation is the direct change from solid to gas."],
    ["Which of these is a mixture?", "Air", "Pure gold", "Distilled water", "Pure oxygen", "Air is a mixture of gases, mainly nitrogen and oxygen."],
  ]),
  PHYSICS: buildQuestionBank([
    ["What is the SI unit of force?", "Newton", "Joule", "Watt", "Pascal", "Force is measured in newtons (N)."],
    ["Which instrument measures electric current?", "Ammeter", "Voltmeter", "Thermometer", "Hydrometer", "An ammeter measures electric current in amperes."],
    ["What is the speed of an object that travels 100 m in 20 s?", "5 m/s", "20 m/s", "80 m/s", "2 m/s", "Speed equals distance divided by time: 100 ÷ 20 = 5 m/s."],
    ["Which form of energy is stored in a stretched spring?", "Elastic potential energy", "Sound energy", "Nuclear energy", "Light energy", "A stretched spring stores elastic potential energy."],
    ["What happens to light when it bounces off a plane mirror?", "Reflection", "Refraction", "Diffraction", "Dispersion", "Reflection is the bouncing back of light from a surface."],
    ["Which material is a good electrical conductor?", "Copper", "Rubber", "Dry wood", "Plastic", "Copper allows electric charge to flow easily."],
    ["What is the unit of electrical resistance?", "Ohm", "Ampere", "Volt", "Coulomb", "Electrical resistance is measured in ohms (Ω)."],
    ["Which law states that pressure in a fluid is transmitted equally in all directions?", "Pascal's principle", "Newton's first law", "Ohm's law", "Hooke's law", "Pascal's principle describes pressure transmission in an enclosed fluid."],
    ["Which type of lens converges parallel rays of light?", "Convex lens", "Concave lens", "Plane glass", "Prism", "A convex lens is a converging lens."],
    ["What is the approximate acceleration due to gravity near Earth's surface?", "9.8 m/s²", "3.0 m/s²", "15 m/s²", "100 m/s²", "The standard approximate value near Earth's surface is 9.8 m/s²."],
  ]),
  DIGITAL: buildQuestionBank([
    ["Which component is commonly called the brain of a computer?", "CPU", "Monitor", "Keyboard", "Speaker", "The central processing unit executes instructions and controls processing."],
    ["Which of these is an input device?", "Keyboard", "Monitor", "Printer", "Projector", "A keyboard sends data and commands into a computer."],
    ["What is the main purpose of an operating system?", "Manage hardware and software resources", "Print every document automatically", "Create electricity", "Replace the processor", "An operating system manages resources and provides services to applications."],
    ["Which file extension is commonly used for a Microsoft Excel workbook?", ".xlsx", ".mp3", ".jpg", ".exe", "The .xlsx extension is used for modern Excel workbooks."],
    ["What does a strong password usually contain?", "A long, unique mix of characters", "Only the user's first name", "The word password", "The same digits as a phone number", "Long, unique passwords are harder to guess or reuse successfully."],
    ["Which network connects devices within a limited area such as a school building?", "LAN", "WAN", "Satellite orbit", "PAN only", "A local area network connects devices in a limited geographical area."],
    ["What is phishing?", "A fraudulent attempt to obtain sensitive information", "A method of cleaning a monitor", "A type of printer", "A computer programming language", "Phishing uses deceptive messages or sites to steal information."],
    ["Which storage device has no moving mechanical disk and commonly uses flash memory?", "SSD", "DVD", "Magnetic tape", "Floppy disk", "A solid-state drive stores data using flash memory."],
    ["What is the purpose of a web browser?", "Access and display web pages", "Compile every programming language", "Cool the processor", "Format a hard drive", "A browser retrieves and displays web content."],
    ["Which practice helps protect files from accidental loss?", "Regular backups", "Sharing passwords", "Disabling updates forever", "Deleting recovery copies", "Backups provide recoverable copies of important data."],
  ]),
  CIVIC: buildQuestionBank([
    ["What is the supreme law of a country called?", "Constitution", "Manifesto", "Campaign poster", "Budget speech", "A constitution establishes the fundamental rules and institutions of a state."],
    ["Which principle means that everyone, including leaders, is subject to the law?", "Rule of law", "Rule by force", "Immunity for everyone", "Absolute monarchy", "The rule of law requires equal application of the law."],
    ["Which of these is a civic responsibility?", "Obeying lawful rules", "Destroying public property", "Bribing an official", "Spreading false information", "Citizens are expected to obey lawful rules and contribute responsibly to society."],
    ["In a democracy, political authority ultimately comes from whom?", "The people", "One private company", "A foreign visitor", "The armed forces alone", "Democracy is based on the participation and consent of the people."],
    ["What is the main purpose of an election?", "Allow citizens to choose representatives", "Replace the constitution", "Stop public debate", "Appoint every judge directly", "Elections allow eligible citizens to select political representatives."],
    ["Which action demonstrates respect for public property?", "Using and protecting it responsibly", "Vandalising a school wall", "Removing public equipment", "Damaging street lights", "Public property should be used responsibly and protected for everyone."],
    ["What does freedom of expression protect?", "The ability to express opinions within the law", "The right to threaten anyone", "The right to damage property", "The right to ignore all laws", "Freedom of expression protects lawful expression, subject to legitimate legal limits."],
    ["Which institution makes laws at the federal level in Nigeria?", "National Assembly", "Federal courts", "Central Bank", "Police Force", "Nigeria's National Assembly is the federal legislature."],
    ["What is peaceful conflict resolution intended to achieve?", "A fair solution without violence", "Retaliation", "Intimidation", "Permanent hostility", "Peaceful resolution seeks to settle disagreements without violence."],
    ["Why is paying legally required taxes important?", "It helps fund public services", "It eliminates all elections", "It replaces private savings", "It prevents every form of trade", "Tax revenue helps government provide services and infrastructure."],
  ]),
  SOCIAL: buildQuestionBank([
    ["What is a community?", "People living or working in a shared area", "Only one household appliance", "A type of mineral", "A single weather event", "A community is a group of people connected by place or shared interests."],
    ["Which of these is a natural feature of the environment?", "River", "Bridge", "Railway station", "Shopping centre", "A river is a natural feature, while the other examples are human-made."],
    ["Why do communities establish rules?", "To guide behaviour and maintain order", "To prevent cooperation", "To stop learning", "To remove all responsibilities", "Rules help people live and work together safely and fairly."],
    ["Which activity is an example of cultural heritage?", "Traditional festivals and crafts", "A random traffic jam", "A broken pipe", "A daily weather forecast", "Cultural heritage includes traditions, arts and practices passed between generations."],
    ["What does a map key or legend explain?", "The meaning of symbols on a map", "The age of the paper", "The direction of rainfall", "The price of a compass", "A legend explains the symbols used on a map."],
    ["Which practice helps keep a neighbourhood clean?", "Proper waste disposal", "Dumping refuse in drains", "Burning plastic beside homes", "Blocking waterways", "Proper waste disposal reduces pollution and disease risks."],
    ["What is migration?", "Movement of people from one place to another", "The growth of a plant", "The rotation of the Earth", "The change of a liquid to gas", "Migration is the movement of people between places."],
    ["Which resource is renewable when properly managed?", "Forest", "Crude oil", "Coal", "Natural gas", "Forests can regenerate when managed sustainably."],
    ["What does population density describe?", "People living per unit area", "The number of rivers in a state", "The height of a mountain", "The rainfall in one hour", "Population density is the number of people per unit area."],
    ["Which direction is opposite to east on a compass?", "West", "North", "South", "North-east", "West is opposite east."],
  ]),
  GOVERNMENT: buildQuestionBank([
    ["Which arm of government is primarily responsible for making laws?", "Legislature", "Executive", "Judiciary", "Civil service only", "The legislature debates and passes laws."],
    ["Which arm of government interprets laws?", "Judiciary", "Executive", "Legislature", "Electoral commission", "Courts in the judiciary interpret and apply the law."],
    ["What is the main role of the executive?", "Implement laws and government policies", "Interpret every court judgment", "Conduct all parliamentary debates", "Write private contracts", "The executive implements laws and public policies."],
    ["What is a major purpose of separation of powers?", "Prevent excessive concentration of power", "Give all powers to one office", "Remove accountability", "End the court system", "Separation of powers distributes authority and supports checks and balances."],
    ["Nigeria operates which system of government under its current constitution?", "Presidential system", "Absolute monarchy", "One-party military rule", "Confederate monarchy", "Nigeria's constitutional framework uses a presidential system."],
    ["What is federalism?", "Division of powers between levels of government", "Rule by one village chief only", "A system without public institutions", "Government by private companies", "Federalism shares constitutional powers between national and subnational governments."],
    ["What is the purpose of an opposition party in a democracy?", "Scrutinise government and offer alternatives", "Abolish all elections", "Control the courts", "Replace every public servant", "Opposition parties hold government accountable and present alternative policies."],
    ["What is a referendum?", "A direct vote by citizens on a specific issue", "A court sentence", "A cabinet meeting", "A campaign speech", "A referendum allows voters to decide a defined public question."],
    ["Which document sets out the powers and duties of government institutions?", "Constitution", "Newspaper editorial", "Trade invoice", "School timetable", "The constitution defines the structure and authority of government."],
    ["What is local government mainly intended to do?", "Provide governance and services at the grassroots", "Replace the federal legislature", "Control international borders", "Issue national currency", "Local government addresses community-level administration and services."],
  ]),
  HISTORY: buildQuestionBank([
    ["In which year did Nigeria gain independence from Britain?", "1960", "1957", "1963", "1979", "Nigeria became independent on 1 October 1960."],
    ["Who was Nigeria's first Prime Minister?", "Abubakar Tafawa Balewa", "Nnamdi Azikiwe", "Obafemi Awolowo", "Ahmadu Bello", "Abubakar Tafawa Balewa served as Nigeria's first Prime Minister."],
    ["What is an important use of oral tradition in historical study?", "Preserving accounts passed down through generations", "Measuring rainfall", "Testing soil acidity", "Calculating speed", "Oral tradition can preserve memories, stories and accounts of the past."],
    ["Which event is commonly used to mark the beginning of the First World War?", "The assassination of Archduke Franz Ferdinand in 1914", "The fall of the Berlin Wall in 1989", "The signing of the Magna Carta", "The Nigerian civil war", "The assassination in Sarajevo in 1914 triggered the July Crisis."],
    ["What is archaeology primarily concerned with?", "Study of past people through material remains", "Forecasting the weather", "Classifying modern languages", "Measuring ocean salinity", "Archaeology studies material remains such as tools, buildings and artefacts."],
    ["Which source is an example of a primary historical source?", "A diary written by an eyewitness", "A modern textbook summary", "A recent film review", "An encyclopaedia entry", "A primary source originates from the period or people being studied."],
    ["What does chronology help historians establish?", "The order in which events occurred", "The chemical formula of artefacts", "The weight of a monument", "The population of a present city", "Chronology arranges events in time order."],
    ["Which ancient Nigerian civilisation is associated with remarkable bronze and brass works?", "Benin Kingdom", "Inca Empire", "Roman Republic", "Mughal Empire", "The Benin Kingdom is renowned for its bronze and brass artworks."],
    ["What was one major effect of the trans-Saharan trade?", "Exchange of goods and ideas across regions", "The invention of electricity", "The end of all settlements", "The creation of the Atlantic Ocean", "The trade connected communities and encouraged cultural exchange."],
    ["Why do historians compare different sources?", "To check reliability and corroborate evidence", "To avoid evidence", "To make every account identical", "To remove dates from records", "Comparing sources helps test claims and identify inconsistencies."],
  ]),
  GEOGRAPHY: buildQuestionBank([
    ["What is the imaginary line at 0 degrees latitude called?", "Equator", "Prime Meridian", "Tropic of Cancer", "Arctic Circle", "The Equator divides Earth into the Northern and Southern Hemispheres."],
    ["Which instrument is used to measure atmospheric pressure?", "Barometer", "Thermometer", "Anemometer", "Rain gauge", "A barometer measures atmospheric pressure."],
    ["What is the process by which rocks are broken down in place?", "Weathering", "Deposition", "Condensation", "Evaporation", "Weathering breaks rocks down without transporting the material away."],
    ["Which line of longitude is used as 0 degrees?", "Prime Meridian", "Equator", "International Date Line", "Tropic of Capricorn", "The Prime Meridian passes through Greenwich and is 0 degrees longitude."],
    ["Which type of rainfall occurs when moist air rises over a mountain?", "Relief rainfall", "Convectional rainfall", "Cyclonic rainfall", "Artificial rainfall", "Relief rainfall occurs when air is forced to rise over highland."],
    ["What does a map scale show?", "The relationship between map distance and ground distance", "The age of a map", "The map's printing cost", "The number of map colours", "A scale represents the ratio between map distance and actual distance."],
    ["Which of these is a major cause of soil erosion?", "Removal of vegetation", "Terracing", "Cover cropping", "Mulching", "Removing vegetation leaves soil exposed to wind and water."],
    ["Which ocean lies to the south of Nigeria?", "Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean", "Nigeria's southern coastline borders the Atlantic Ocean, specifically the Gulf of Guinea."],
    ["What is urbanisation?", "Increase in the proportion of people living in towns and cities", "Movement from cities to farms only", "A fall in all building activity", "The process of rock formation", "Urbanisation is the growth of the urban population share."],
    ["Which layer of the atmosphere contains most weather phenomena?", "Troposphere", "Mesosphere", "Thermosphere", "Exosphere", "Most clouds and weather occur in the troposphere."],
  ]),
  AGRICULTURE: buildQuestionBank([
    ["Which soil type generally has the largest particles and drains quickly?", "Sandy soil", "Clay soil", "Peaty soil", "Heavy loam only", "Sandy soil has relatively large particles and high drainage."],
    ["What is crop rotation?", "Growing different crops on the same land in planned sequence", "Planting one crop forever", "Harvesting without planting", "Keeping land permanently flooded", "Crop rotation changes crops over seasons to manage soil fertility and pests."],
    ["Which farm animal is commonly kept for both meat and eggs?", "Chicken", "Donkey", "Cat", "Dog", "Chickens can be raised for meat and egg production."],
    ["What is the main purpose of weeding?", "Reduce competition between crops and weeds", "Increase insect damage", "Stop all soil organisms", "Prevent crop growth", "Weeding reduces competition for water, light and nutrients."],
    ["Which nutrient is especially associated with leafy vegetative growth?", "Nitrogen", "Sodium chloride", "Helium", "Lead", "Nitrogen supports leaf and stem growth and is part of chlorophyll and proteins."],
    ["What is irrigation?", "Artificial application of water to crops", "Removal of harvested grain", "Breeding farm animals", "Burning crop residues", "Irrigation supplies water to crops when rainfall is inadequate."],
    ["Which practice helps reduce soil erosion on sloping farmland?", "Contour ploughing", "Ploughing straight down the slope", "Removing ground cover", "Leaving gullies open", "Contour ploughing follows the land's contours and slows runoff."],
    ["What is the function of a farm record?", "Track activities, inputs, costs and production", "Replace all farm tools", "Stop planning", "Change the weather", "Farm records support planning and financial decisions."],
    ["Which of these is a leguminous crop?", "Cowpea", "Cassava", "Yam", "Maize", "Cowpea is a legume and can contribute nitrogen through root nodules."],
    ["What is post-harvest loss?", "Reduction in quantity or quality after harvesting", "Increase in seed germination", "Growth before planting", "A rise in rainfall", "Post-harvest loss occurs during handling, storage, processing or transport."],
  ]),
  HEALTH: buildQuestionBank([
    ["Why is warming up before vigorous exercise important?", "It prepares muscles and the circulatory system", "It causes immediate dehydration", "It replaces all training", "It prevents the need for rest", "A warm-up gradually prepares the body for physical activity."],
    ["Which nutrient is the body's main immediate source of energy?", "Carbohydrate", "Vitamin C", "Water", "Mineral salts", "Carbohydrates are a major energy source for the body."],
    ["What should be done first for a minor burn?", "Cool it under cool running water", "Apply engine oil", "Rub the skin vigorously", "Break any blisters", "Cooling a minor burn with cool running water helps limit tissue damage."],
    ["Which practice helps prevent the spread of many infections?", "Washing hands with soap and water", "Sharing unwashed drinking cups", "Ignoring food hygiene", "Coughing openly onto others", "Handwashing removes many germs and reduces transmission."],
    ["Which component of fitness is the ability of muscles to exert force?", "Muscular strength", "Flexibility", "Balance", "Reaction time", "Muscular strength is the capacity to exert force."],
    ["What is dehydration?", "Loss of more body water than is replaced", "An increase in bone length", "An excess of oxygen in the air", "The digestion of protein", "Dehydration occurs when the body loses more fluid than it takes in."],
    ["Which activity is mainly an aerobic exercise?", "Steady-distance jogging", "A single heavy lift", "A short maximal jump", "Holding a static pose only", "Jogging sustained over time uses the aerobic energy system."],
    ["Why should drinking water be encouraged during hot weather and exercise?", "To replace fluids lost through sweating", "To stop all sweating", "To increase body temperature", "To remove the need for meals", "Water replaces fluid lost through sweat and supports temperature regulation."],
    ["Which item is an example of personal protective equipment in sport?", "Shin guards", "A loose necklace", "An untied shoelace", "A sharp key", "Shin guards help protect the lower legs from impact."],
    ["What is the purpose of first aid?", "Give immediate help until further care is available", "Replace all medical treatment", "Diagnose every disease", "Delay emergency assistance", "First aid provides immediate care while awaiting appropriate medical support."],
  ]),
  ARTS: buildQuestionBank([
    ["Which set contains the three traditional primary colours in painting?", "Red, yellow and blue", "Green, orange and purple", "Black, white and grey", "Pink, brown and gold", "In traditional pigment colour theory, red, yellow and blue are primary colours."],
    ["What is sculpture?", "Art created by shaping or combining materials in three dimensions", "Writing a news report", "A type of rainfall", "A musical scale only", "Sculpture is a three-dimensional visual art form."],
    ["What is rhythm in music?", "The organised pattern of sounds and beats", "The size of a canvas", "The colour of a costume", "The weight of an instrument", "Rhythm organises beats and durations in music."],
    ["Which material is commonly used for pottery?", "Clay", "Glass fibre only", "Petrol", "Cotton thread", "Clay can be shaped and fired to make pottery."],
    ["What is a motif in visual art?", "A repeated decorative design or element", "The final audience applause", "The price of a painting", "A type of camera lens", "A motif is a recurring design element."],
    ["Which element of art refers to the lightness or darkness of a colour?", "Value", "Texture", "Shape", "Space", "Value describes how light or dark a colour appears."],
    ["What is choreography?", "The design and arrangement of dance movements", "The mixing of paint", "The carving of wood", "The tuning of a piano", "Choreography organises movement in a dance."],
    ["Which tool is commonly used to apply paint to a canvas?", "Paintbrush", "Spanner", "Sickle", "Compass only", "A paintbrush transfers and shapes paint on a surface."],
    ["What is a melody?", "A sequence of musical notes forming a tune", "The loudness of an audience", "The speed of a runner", "A type of sculpture base", "A melody is a recognisable sequence of pitches."],
    ["Which activity is an example of textile art?", "Weaving", "Welding a pipe", "Measuring rainfall", "Planting maize", "Weaving creates fabric by interlacing threads or fibres."],
  ]),
  HOME_ECONOMICS: buildQuestionBank([
    ["Which meal pattern is most likely to provide a balanced diet?", "A variety of foods from different food groups", "Only sugary drinks", "Only fried snacks", "Only one food every day", "A balanced diet includes variety and appropriate proportions of food groups."],
    ["Why should raw and cooked foods be kept separate?", "To reduce cross-contamination", "To increase dust", "To make food spoil faster", "To remove all nutrients", "Separating raw and cooked food reduces transfer of harmful microbes."],
    ["Which method can preserve food by removing moisture?", "Drying", "Leaving it uncovered in rain", "Adding dirt", "Keeping it warm and wet", "Drying lowers moisture available for microbial growth."],
    ["What is a household budget?", "A plan for expected income and expenditure", "A list of favourite songs", "A cooking temperature", "A type of sewing needle", "A budget plans how income will be allocated to expenses and savings."],
    ["Which stitch is commonly used for temporary joining of fabric?", "Tacking stitch", "Blanket stitch only", "Buttonhole stitch only", "Chain stitch only", "Tacking is a temporary stitch used to hold fabric pieces together."],
    ["What should be checked before using an electrical kitchen appliance?", "The cord, plug and appliance condition", "Whether the floor is wet", "Whether the appliance is near water", "Whether the plug is damaged", "Checking the cord, plug and body helps identify hazards before use."],
    ["Which nutrient is important for growth and tissue repair?", "Protein", "Water only", "Fibre only", "Salt only", "Protein supplies amino acids needed for growth and tissue repair."],
    ["What is the safest way to handle a kitchen knife?", "Cut on a stable board and keep fingers clear", "Wave it while walking", "Leave it hidden in a sink", "Use it with a loose grip", "A stable board and controlled grip reduce the risk of cuts."],
    ["Why should household cleaning products be stored safely?", "To prevent accidental poisoning and misuse", "To make them easier for toddlers to reach", "To mix them together", "To remove their labels", "Safe storage and original labels reduce accidental exposure."],
    ["What does consumer education help people do?", "Make informed choices about goods and services", "Buy every advertised product", "Ignore product labels", "Avoid comparing prices", "Consumer education supports informed purchasing decisions."],
  ]),
  TECH: buildQuestionBank([
    ["Which simple machine is a rigid bar that turns around a fixed point?", "Lever", "Pulley", "Wedge", "Screw thread", "A lever rotates around a fulcrum."],
    ["What is the main purpose of a technical drawing?", "Communicate the shape and dimensions of an object", "Record a person's favourite colour", "Measure rainfall", "Store electricity", "Technical drawings communicate design information accurately."],
    ["Which tool is designed to tighten or loosen nuts and bolts?", "Spanner", "Paintbrush", "Sickle", "Chisel", "A spanner grips and turns nuts and bolts."],
    ["What does PPE stand for in workshop safety?", "Personal Protective Equipment", "Public Power Engine", "Primary Paint Element", "Pressure Pipe Estimate", "PPE protects workers from workplace hazards."],
    ["Which line type is commonly used to show an object's visible outline?", "Continuous thick line", "Dashed thin line", "Chain thin line", "Freehand break line only", "A continuous thick line represents visible outlines in technical drawing."],
    ["What is the function of a fuse in an electrical circuit?", "Interrupt the circuit when excessive current flows", "Store drinking water", "Increase current without limit", "Measure distance", "A fuse melts and opens the circuit when current is excessive."],
    ["Which material is obtained from trees and commonly used in carpentry?", "Timber", "Copper ore", "Clay only", "Rubber latex only", "Timber is processed wood used in construction and carpentry."],
    ["What is a scale of 1:10 on a drawing?", "One unit on the drawing represents ten units in reality", "Ten units on the drawing represent one in reality", "The drawing is full size", "The drawing has no dimensions", "A 1:10 scale is a reduction; drawing length is one tenth of actual length."],
    ["Which instrument is used to measure an angle in technical drawing?", "Protractor", "Thermometer", "Ammeter", "Stopwatch", "A protractor measures angles."],
    ["Why should tools be inspected before use?", "To identify damage and reduce accidents", "To make them heavier", "To remove safety guards", "To avoid maintenance", "Inspection helps identify unsafe or defective tools."],
  ]),
  BUSINESS: buildQuestionBank([
    ["What is profit?", "Revenue minus total cost", "Total cost plus debt", "Cash withdrawn only", "The number of employees", "Profit is the excess of revenue over costs."],
    ["Who is an entrepreneur?", "A person who organises a business and takes business risks", "A customer who never buys", "A government tax form", "A person who only watches markets", "An entrepreneur identifies opportunities and organises resources while bearing risk."],
    ["What is a market?", "An arrangement where buyers and sellers exchange goods or services", "A building used only for storage", "A type of bank account", "A government ministry", "A market brings buyers and sellers together for exchange."],
    ["Which book records transactions in chronological order before posting to ledger accounts?", "Journal", "Balance sheet", "Invoice file only", "Petty cash voucher only", "Transactions are first recorded in a journal in chronological order."],
    ["What is demand?", "The quantity consumers are willing and able to buy at different prices", "The total quantity sellers own", "The cost of producing one item", "The amount of tax collected", "Demand describes consumers' willingness and ability to purchase."],
    ["Which document is commonly issued by a seller to request payment from a buyer?", "Invoice", "Receipt", "Cheque leaf", "Delivery van", "An invoice lists goods or services supplied and the amount due."],
    ["What is the main purpose of advertising?", "Inform and persuade potential customers", "Hide product information", "Record employee attendance", "Calculate depreciation", "Advertising communicates product or service information to potential buyers."],
    ["What does a balance sheet show?", "Assets, liabilities and equity at a point in time", "Only daily cash sales", "Only the names of customers", "The number of adverts", "A balance sheet reports the financial position at a specific date."],
    ["What is opportunity cost?", "The next best alternative forgone when a choice is made", "The total money in a bank", "The price of every product combined", "A compulsory tax rate", "Opportunity cost is the value of the best alternative not chosen."],
    ["Which quality is important in good customer service?", "Listening and responding respectfully", "Ignoring complaints", "Giving misleading information", "Refusing to explain products", "Good service includes listening carefully and responding helpfully."],
  ]),
  ACCOUNTING: buildQuestionBank([
    ["What is the basic accounting equation?", "Assets = Liabilities + Equity", "Assets = Revenue - Expenses", "Liabilities = Assets + Equity", "Equity = Expenses + Drawings", "The accounting equation states that assets equal liabilities plus equity."],
    ["Which account normally increases on the debit side?", "Asset account", "Revenue account", "Capital account", "Liability account", "Asset accounts normally increase with debits."],
    ["What is depreciation?", "Systematic allocation of an asset's depreciable amount over its useful life", "An increase in cash sales", "Payment of a supplier", "The owner's personal income", "Depreciation allocates an asset's depreciable amount over its useful life."],
    ["Which financial statement reports income and expenses for a period?", "Income statement", "Statement of financial position only", "Bank deposit slip", "Purchase order", "The income statement summarises income and expenses over a period."],
    ["What is a trial balance used to check?", "Arithmetical equality of debit and credit balances", "Whether every transaction was legal", "The market value of inventory", "The number of customers", "A trial balance checks whether total debit balances equal total credit balances."],
    ["Which source document is evidence that cash has been received?", "Receipt", "Purchase requisition", "Quotation", "Statement of account only", "A receipt acknowledges that payment has been received."],
    ["What is a debtor in accounting?", "A person or organisation that owes the business money", "A person who owns shares only", "A bank employee", "A supplier who has been paid", "A debtor owes money to the business."],
    ["Which method records both debit and credit effects of a transaction?", "Double-entry bookkeeping", "Single-entry notes only", "Cash counting only", "Stocktaking only", "Double-entry records equal debit and credit effects."],
    ["What is the purpose of a bank reconciliation statement?", "Explain differences between the cash book and bank statement", "Calculate employee leave", "Set selling prices", "Record production quantities", "Bank reconciliation identifies and explains timing differences and errors."],
    ["Which item is normally classified as a current liability?", "Trade payable due soon", "Land", "Motor vehicle", "Long-term investment", "Trade payables due in the operating cycle are current liabilities."],
  ]),
  LITERATURE: buildQuestionBank([
    ["What is a simile?", "A comparison using words such as 'like' or 'as'", "A repeated ending sound", "A character's biography", "The order of chapters only", "A simile compares two things using like or as."],
    ["Who is the protagonist in a story?", "The central character", "The person who prints the book", "The final paragraph", "The setting only", "The protagonist is the main character around whom the story centres."],
    ["What is the setting of a literary work?", "The time and place of the events", "The list of publishers", "The author's handwriting", "The number of pages", "Setting refers to when and where the events occur."],
    ["Which device gives human qualities to non-human things?", "Personification", "Alliteration", "Onomatopoeia", "Rhyme", "Personification attributes human actions or qualities to non-human things."],
    ["What is the theme of a literary text?", "Its central idea or underlying message", "The colour of its cover", "The author's home address", "The number of characters only", "Theme is the central idea explored in a literary work."],
    ["What is dialogue?", "A conversation between characters", "A description of the weather only", "A list of chapter titles", "A stage direction without speech", "Dialogue is speech exchanged by characters."],
    ["What is the climax of a plot?", "The point of greatest tension or turning point", "The introduction of the setting only", "The author's dedication", "The glossary", "The climax is the major turning point or peak of tension."],
    ["Which term describes the attitude of a speaker or writer?", "Tone", "Plot", "Setting", "Stanza", "Tone is the attitude conveyed by the writer or speaker."],
    ["What is a stanza?", "A grouped set of lines in a poem", "A character in a play", "The moral of a novel only", "A type of stage lighting", "A stanza is a grouped unit of lines in poetry."],
    ["What is irony?", "A contrast between expectation and what actually happens or is meant", "A repeated vowel sound only", "A list of characters", "A direct comparison using like", "Irony involves a meaningful contrast between appearance, expectation and reality."],
  ]),
  RELIGION: buildQuestionBank([
    ["Which value is encouraged by many religious and ethical traditions?", "Compassion for others", "Dishonesty", "Cruelty", "Unfairness", "Compassion is a widely shared ethical value across religious traditions."],
    ["What is the purpose of a place of worship?", "Provide a place for communal worship and religious activities", "Store industrial machinery", "Replace every school", "Operate a transport terminal", "Places of worship support prayer, teaching and community activities."],
    ["Which action demonstrates honesty?", "Telling the truth about a mistake", "Blaming an innocent person", "Changing a record secretly", "Keeping property that is not yours", "Honesty involves truthfulness and integrity."],
    ["Why do religious communities study sacred texts?", "To learn beliefs, guidance and moral teachings", "To measure rainfall", "To calculate road distances", "To replace all public laws", "Sacred texts are studied for religious teaching and guidance."],
    ["Which behaviour best demonstrates respect for people of different beliefs?", "Listening politely and avoiding discrimination", "Mocking their practices", "Preventing them from speaking", "Spreading rumours about them", "Respectful dialogue recognises the dignity of people with different beliefs."],
    ["What is charity?", "Giving help or resources to people in need", "Taking another person's property", "Refusing all assistance", "Selling every public service", "Charity is voluntary giving or assistance to people in need."],
    ["Which quality helps people settle disagreements peacefully?", "Forgiveness", "Revenge", "Intimidation", "Deception", "Forgiveness can support reconciliation and peaceful relationships."],
    ["What is prayer generally understood to be in religious practice?", "Communication with or devotion to the divine", "A form of road transport", "A scientific measuring tool", "A commercial invoice", "Prayer is a form of spiritual communication or devotion."],
    ["Which action supports a caring community?", "Helping vulnerable neighbours", "Excluding people in difficulty", "Destroying shared facilities", "Encouraging bullying", "Supporting vulnerable neighbours strengthens community care."],
    ["Why is tolerance important in a diverse society?", "It helps people live peacefully despite differences", "It requires everyone to think identically", "It prevents cooperation", "It removes individual rights", "Tolerance supports peaceful coexistence among people with different views."],
  ]),
  LANGUAGE: buildQuestionBank([
    ["In language study, what is a verb?", "A word that expresses an action or state", "A word naming a person only", "A punctuation mark", "A type of paragraph", "A verb expresses an action, occurrence or state of being."],
    ["What is a synonym?", "A word with a similar meaning", "A word with the opposite meaning", "A word with no meaning", "A punctuation symbol", "Synonyms have similar or nearly similar meanings."],
    ["What is an antonym?", "A word with an opposite meaning", "A word with a similar meaning", "A verb ending", "A letter name", "Antonyms have opposite meanings."],
    ["What does pronunciation refer to?", "The way words are spoken", "The way a book is bound", "The number of pages in a text", "The size of a classroom", "Pronunciation concerns how speech sounds and words are produced."],
    ["What is a sentence?", "A group of words expressing a complete thought", "A single letter", "A list of unrelated sounds", "A page number", "A sentence expresses a complete thought and follows grammatical rules."],
    ["What is the purpose of a dictionary?", "To provide word meanings and related information", "To calculate examination marks", "To record rainfall", "To store photographs only", "A dictionary provides definitions, spelling and often pronunciation."],
    ["What is a question word used to ask about a place?", "Where", "When", "Why", "How many", "Where asks about place or location."],
    ["What is the plural form of a regular noun usually formed by adding?", "-s or -es", "-ly", "-ing", "-ed only", "Many regular English nouns form the plural with -s or -es."],
    ["What is a greeting used for?", "Acknowledging someone politely", "Ending every conversation angrily", "Counting objects", "Describing a measurement", "Greetings are expressions used when meeting or acknowledging people."],
    ["Why is context important when interpreting a word?", "It helps determine the intended meaning", "It removes the need to read", "It changes every word into a number", "It makes punctuation irrelevant", "Context helps readers identify the meaning intended in a particular situation."],
  ]),
  ADVANCED_MATH: buildQuestionBank([
    ["What is the derivative of x² with respect to x?", "2x", "x", "x³", "2", "By the power rule, d(x²)/dx = 2x."],
    ["What is log₁₀(100)?", "2", "10", "20", "100", "10² = 100, so log base 10 of 100 is 2."],
    ["What is the value of sin 30°?", "1/2", "√3/2", "1", "0", "The standard trigonometric value sin 30° is one half."],
    ["Solve x² - 9 = 0.", "x = 3 or x = -3", "x = 9 only", "x = 0 only", "x = 1 or -1", "x² = 9, so x = ±3."],
    ["What is the gradient of y = 4x + 7?", "4", "7", "11", "1/4", "In y = mx + c, the gradient is the coefficient m, which is 4."],
    ["What is the determinant of the matrix [[2, 1], [3, 4]]?", "5", "8", "11", "-5", "The determinant is (2×4) - (1×3) = 5."],
    ["What is the sum of the interior angles of a triangle in Euclidean geometry?", "180°", "90°", "270°", "360°", "The interior angles of a Euclidean triangle sum to 180 degrees."],
    ["If f(x) = 2x + 1, what is f(3)?", "7", "5", "6", "9", "Substituting x = 3 gives 2(3) + 1 = 7."],
    ["What is the common ratio of the geometric sequence 3, 6, 12, 24?", "2", "3", "4", "6", "Each term is twice the previous term, so the common ratio is 2."],
    ["What is the probability of getting a head on a fair coin toss?", "1/2", "1/4", "1", "0", "There are two equally likely outcomes and one is a head."],
  ]),
} as const;

function resolveQuestionBank(subjectName: string, subjectCode: string): keyof typeof QUESTION_BANKS | null {
  const subject = `${subjectCode} ${subjectName}`.toLowerCase().replace(/[_-]+/g, " ");
  if (/further mathematics|advanced mathematics/.test(subject)) return "ADVANCED_MATH";
  if (/financial accounting|accounting/.test(subject)) return "ACCOUNTING";
  if (/biology/.test(subject)) return "BIOLOGY";
  if (/chemistry/.test(subject)) return "CHEMISTRY";
  if (/physics/.test(subject)) return "PHYSICS";
  if (/government|political science/.test(subject)) return "GOVERNMENT";
  if (/history/.test(subject)) return "HISTORY";
  if (/geography/.test(subject)) return "GEOGRAPHY";
  if (/literature/.test(subject)) return "LITERATURE";
  if (/agricultural|agriculture/.test(subject)) return "AGRICULTURE";
  if (/home economics|home management/.test(subject)) return "HOME_ECONOMICS";
  if (/computer|computing|digital literacy|information and communication technology|\bict\b|media studies/.test(subject)) return "DIGITAL";
  if (/physical development|physical and health|physical education|health and physical/.test(subject)) return "HEALTH";
  if (/creative arts|cultural|art and design|expressive arts|\bmusic\b|\bdrama\b/.test(subject)) return "ARTS";
  if (/christian religious|islamic studies|religious studies|religious education|religious and moral/.test(subject)) return "RELIGION";
  if (/french|spanish|german|foreign language|nigerian language/.test(subject)) return "LANGUAGE";
  if (/economics|commerce|business studies|marketing|office practice/.test(subject)) return "BUSINESS";
  if (/social studies|sociology|psychology|personal social|personal, social|\bpsed\b|\bpshe\b/.test(subject)) return "SOCIAL";
  if (/government|national values|civic|social habits/.test(subject)) return "CIVIC";
  if (/english|literacy|communication and language/.test(subject)) return "ENGLISH";
  if (/mathematics|numeracy/.test(subject)) return "MATHEMATICS";
  if (/science|understanding the world|discovery/.test(subject)) return "SCIENCE";
  if (/technical drawing|basic technology|design and technology|design technology|technology/.test(subject)) return "TECH";
  return null;
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL)) {
    throw new Error("Demo seeding is blocked in production and Vercel environments.");
  }
  if (requestedSchoolIdOverride && requestedSchoolIdOverride !== DEFAULTS.schoolId) {
    throw new Error(
      `SEED_SCHOOL_ID is set to ${requestedSchoolIdOverride}, but this script is locked to Sunrise Model (${DEFAULTS.schoolId}). Remove the override from your shell/.env before running.`,
    );
  }
  if (requestedActorMembershipOverride && requestedActorMembershipOverride !== DEFAULTS.actorMembershipId) {
    throw new Error(
      `SEED_ACTOR_MEMBERSHIP_ID is set to ${requestedActorMembershipOverride}, but this script must use the Sunrise Model owner membership (${DEFAULTS.actorMembershipId}). Remove the override from your shell/.env before running.`,
    );
  }
  if (requestedCreatedByUserOverride && requestedCreatedByUserOverride !== DEFAULTS.createdByUserId) {
    throw new Error(
      `SEED_CREATED_BY_USER_ID is set to ${requestedCreatedByUserOverride}, but this script must use the Sunrise Model owner user (${DEFAULTS.createdByUserId}). Remove the override from your shell/.env before running.`,
    );
  }

  if (!Number.isInteger(studentCount) || studentCount < 1 || studentCount > 100_000) {
    throw new Error("SEED_STUDENT_COUNT must be an integer between 1 and 100000.");
  }
  if (!Number.isInteger(parentCount) || parentCount < 1 || parentCount > studentCount) {
    throw new Error("SEED_PARENT_COUNT must be an integer between 1 and SEED_STUDENT_COUNT.");
  }
  if (!Number.isInteger(teacherCount) || teacherCount < 1 || teacherCount > 2_000) {
    throw new Error("SEED_TEACHER_COUNT must be an integer between 1 and 2000.");
  }
  if (!Number.isInteger(attendanceDays) || attendanceDays < 1 || attendanceDays > 90) {
    throw new Error("SEED_ATTENDANCE_DAYS must be an integer between 1 and 90.");
  }
  if (!Number.isInteger(requestedTermSequence) || requestedTermSequence < 1 || requestedTermSequence > 3) {
    throw new Error("SEED_TERM_SEQUENCE must be 1, 2 or 3 for the British template.");
  }
  if (
    (process.env.SEED_RANKING_SCOPE && process.env.SEED_RANKING_SCOPE.trim().toUpperCase() !== "SECTION") ||
    (process.env.SEED_TERM_RANKING_SCOPE && process.env.SEED_TERM_RANKING_SCOPE.trim().toUpperCase() !== "SECTION") ||
    (process.env.SEED_SUBJECT_RANKING_SCOPE && process.env.SEED_SUBJECT_RANKING_SCOPE.trim().toUpperCase() !== "SECTION")
  ) {
    throw new Error(
      "This Third Term seeder requires both term ranking and subject ranking to be SECTION. Remove conflicting ranking-scope environment overrides."
    );
  }

  console.log("[SEED] Starting SchoolOS Third Term section-ranking seed", {
    schoolId,
    studentCount,
    parentCount,
    teacherCount,
    attendanceDays,
    requestedTermSequence,
    termRankingScope: requestedTermRankingScope,
    subjectRankingScope: requestedSubjectRankingScope,
  });

  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { id: true, name: true, slug: true },
  });
  if (!school) throw new Error(`School ${schoolId} was not found.`);
  if (school.slug !== "sunrise-model") {
    throw new Error(
      `Safety check failed: this script is locked to Sunrise Model (sunrise-model), but ${school.name} (${school.slug}) was resolved. Do not use this script for another tenant.`,
    );
  }

  const schoolConfiguration = await prisma.schoolConfiguration.findUnique({
    where: { schoolId },
    select: {
      id: true,
      schoolId: true,
      academicTemplateId: true,
      schoolType: true,
      educationSystem: true,
      academicPeriodType: true,
      programEnabled: true,
      sectionEnabled: true,
      onboardingCompleted: true,
      isDeleted: true,
    },
  });
  if (
    !schoolConfiguration ||
    schoolConfiguration.isDeleted ||
    !schoolConfiguration.onboardingCompleted ||
    !schoolConfiguration.academicTemplateId
  ) {
    throw new Error(
      "Sunrise Model onboarding is not complete or has no selected academic template. Complete onboarding and select the British template before seeding.",
    );
  }
  if (
    schoolConfiguration.educationSystem !== "BRITISH" ||
    schoolConfiguration.schoolType !== "NURSERY_PRIMARY_SECONDARY" ||
    !schoolConfiguration.programEnabled ||
    !schoolConfiguration.sectionEnabled
  ) {
    throw new Error(
      "Sunrise Model is expected to use the British NURSERY_PRIMARY_SECONDARY setup with programmes and sections enabled. The seeder stopped rather than mixing a different academic structure.",
    );
  }

  const academicTemplate = await prisma.academicTemplate.findUnique({
    where: { id: schoolConfiguration.academicTemplateId },
    include: {
      levels: {
        orderBy: { sequence: "asc" },
        include: {
          classes: {
            orderBy: { sequence: "asc" },
            include: {
              sections: { orderBy: { sequence: "asc" } },
              programs: { include: { program: true } },
            },
          },
        },
      },
      terms: { orderBy: { sequence: "asc" } },
      programs: { orderBy: { sequence: "asc" } },
      subjects: {
        orderBy: { sequence: "asc" },
        include: {
          classMappings: {
            include: {
              academicClass: { select: { code: true } },
              program: { select: { code: true } },
            },
          },
        },
      },
    },
  });
  if (!academicTemplate || academicTemplate.code !== "BRITISH") {
    throw new Error(
      `Sunrise Model points to template ${schoolConfiguration.academicTemplateId}, but the resolved template is not BRITISH. The seed will not substitute a different template.`,
    );
  }
  if (academicTemplate.terms.length !== 3 || academicTemplate.subjects.length === 0) {
    throw new Error(
      `The selected British template is incomplete (terms: ${academicTemplate.terms.length}, subjects: ${academicTemplate.subjects.length}). Review the AcademicTemplate records before seeding.`,
    );
  }
  console.log("[SEED] Using the school's saved academic template", {
    templateId: academicTemplate.id,
    templateName: academicTemplate.name,
    educationSystem: schoolConfiguration.educationSystem,
    levels: academicTemplate.levels.length,
    classes: academicTemplate.levels.reduce((count, level) => count + level.classes.length, 0),
    sections: academicTemplate.levels.reduce(
      (count, level) => count + level.classes.reduce((classCount, item) => classCount + item.sections.length, 0),
      0,
    ),
    programmes: academicTemplate.programs.length,
    subjects: academicTemplate.subjects.length,
    subjectMappings: academicTemplate.subjects.reduce((count, subject) => count + subject.classMappings.length, 0),
  });

  const actorMembership = await prisma.schoolMembership.findFirst({
    where: {
      id: actorMembershipId,
      schoolId,
      status: "ACTIVE",
      isDeleted: false,
    },
    select: { id: true, userId: true },
  });
  if (!actorMembership || !actorMembership.userId) {
    throw new Error(
      "The assigning school membership was not found, is not active, or has no linked user. Check SEED_ACTOR_MEMBERSHIP_ID.",
    );
  }
  // Capture the non-null user ID once so every attendance `markedById` field
  // receives a definite string instead of `string | null`.
  const markedByUserId: string = actorMembership.userId;
  if (createdByUserId !== markedByUserId) {
    throw new Error(
      "SEED_CREATED_BY_USER_ID must match the user linked to SEED_ACTOR_MEMBERSHIP_ID. Use the Sunrise Model school owner's user ID from the login response.",
    );
  }

  const sessionSelect = { id: true, name: true } as const;
  let session = requestedSessionId
    ? await prisma.academicSession.findFirst({
        where: { id: requestedSessionId, schoolId, isActive: true, isDeleted: false },
        select: sessionSelect,
      })
    : await prisma.academicSession.findFirst({
        where: { schoolId, isCurrent: true, isActive: true, isDeleted: false },
        select: sessionSelect,
      });

  if (!session && !requestedSessionId) {
    const otherActiveSession = await prisma.academicSession.findFirst({
      where: { schoolId, isActive: true, isDeleted: false },
      orderBy: [{ startDate: "desc" }, { createdAt: "desc" }],
      select: sessionSelect,
    });
    if (otherActiveSession) {
      throw new Error(
        `Sunrise Model has an active academic session (${otherActiveSession.name}) but none is marked current. Mark the intended session as current in SchoolOS or provide its ID through SEED_SESSION_ID. The seeder will not silently change an existing academic calendar.`,
      );
    }

    // On a newly onboarded demo school there may not be an academic session
    // yet. Create a clearly labelled current demo session only when the tenant
    // has no active session at all; the three terms are created from the saved
    // British AcademicTemplate immediately below.
    const now = new Date();
    const currentYear = now.getUTCFullYear();
    const academicYearStart = now.getUTCMonth() >= 8 ? currentYear : currentYear - 1;
    const sessionName = `${academicYearStart}/${academicYearStart + 1} Demo Academic Session`;
    const existingDemoSession = await prisma.academicSession.findFirst({
      where: { schoolId, name: sessionName },
      select: { id: true, name: true, isDeleted: true, isActive: true },
    });
    if (existingDemoSession) {
      await prisma.academicSession.updateMany({
        where: { id: existingDemoSession.id, schoolId },
        data: {
          isDeleted: false,
          isActive: true,
          isCurrent: true,
          startDate: new Date(Date.UTC(academicYearStart, 8, 1)),
          endDate: new Date(Date.UTC(academicYearStart + 1, 6, 31)),
        },
      });
      session = { id: existingDemoSession.id, name: existingDemoSession.name };
    } else {
      session = await prisma.academicSession.create({
        data: {
          id: stableId("academic-session", `${schoolId}:${sessionName}`),
          schoolId,
          name: sessionName,
          startDate: new Date(Date.UTC(academicYearStart, 8, 1)),
          endDate: new Date(Date.UTC(academicYearStart + 1, 6, 31)),
          isCurrent: true,
          isActive: true,
        },
        select: sessionSelect,
      });
    }
    console.warn(`[SEED] Created/reused ${sessionName} because Sunrise Model had no active academic session.`);
  }

  if (!session) {
    throw new Error(
      requestedSessionId
        ? `SEED_SESSION_ID ${requestedSessionId} is not an active academic session belonging to Sunrise Model.`
        : "No current Sunrise Model academic session could be resolved.",
    );
  }

  const persistedSessionTerms = await prisma.term.findMany({
    where: { academicSessionId: session.id },
    select: {
      id: true,
      name: true,
      sequence: true,
      isCurrent: true,
      isActive: true,
      isDeleted: true,
      startDate: true,
      endDate: true,
    },
    orderBy: { sequence: "asc" },
  });
  const termRowsToReactivate: string[] = [];
  const termsToCreate = academicTemplate.terms.flatMap((templateTerm) => {
    const bySequence = persistedSessionTerms.find((termRow) => termRow.sequence === templateTerm.sequence);
    const byName = persistedSessionTerms.find((termRow) => termRow.name === templateTerm.name);
    if ((bySequence && bySequence.name !== templateTerm.name) || (byName && byName.sequence !== templateTerm.sequence)) {
      throw new Error(
        `Academic session ${session.name} has a term conflicting with the British template at sequence ${templateTerm.sequence} (${templateTerm.name}). Resolve the term structure in SchoolOS before seeding.`,
      );
    }
    const existing = bySequence ?? byName;
    if (existing) {
      if (existing.isDeleted || !existing.isActive) termRowsToReactivate.push(existing.id);
      return [];
    }
    return [{
      id: stableId("academic-term", `${schoolId}:${session.id}:${templateTerm.sequence}:${templateTerm.code}`),
      academicSessionId: session.id,
      name: templateTerm.name,
      sequence: templateTerm.sequence,
      isActive: true,
      isCurrent: false,
    }];
  });
  if (termsToCreate.length > 0) {
    await insertInBatches(
      "template academic terms",
      termsToCreate,
      (data) => prisma.term.createMany({ data, skipDuplicates: true }),
    );
  }
  if (termRowsToReactivate.length > 0) {
    await prisma.term.updateMany({
      where: { id: { in: termRowsToReactivate }, academicSessionId: session.id },
      data: { isDeleted: false, isActive: true },
    });
  }

  const sessionTerms = await prisma.term.findMany({
    where: { academicSessionId: session.id, isDeleted: false },
    select: {
      id: true,
      name: true,
      sequence: true,
      isCurrent: true,
      isActive: true,
      isDeleted: true,
      startDate: true,
      endDate: true,
    },
    orderBy: { sequence: "asc" },
  });
  for (const templateTerm of academicTemplate.terms) {
    const bySequence = sessionTerms.find((row) => row.sequence === templateTerm.sequence);
    const byName = sessionTerms.find((row) => row.name === templateTerm.name);
    if ((bySequence && bySequence.name !== templateTerm.name) || (byName && byName.sequence !== templateTerm.sequence)) {
      throw new Error(
        `Academic session ${session.name} has a term that conflicts with the selected British template at sequence ${templateTerm.sequence} (${templateTerm.name}). Resolve the term structure in SchoolOS before seeding.`,
      );
    }
    if (!bySequence || !bySequence.isActive) {
      throw new Error(
        `The selected academic session is missing active template term ${templateTerm.name}. Activate or create it in SchoolOS, then rerun the seed.`,
      );
    }
  }

  let term = requestedTermId
    ? sessionTerms.find((termRow) => termRow.id === requestedTermId && termRow.isActive)
    : sessionTerms.find((termRow) => termRow.sequence === requestedTermSequence && termRow.isActive);

  if (term && term.sequence !== requestedTermSequence) {
    throw new Error(
      `SEED_TERM_ID resolves to ${term.name} (sequence ${term.sequence}), but this runner is configured for British template term ${requestedTermSequence}. Remove the stale SEED_TERM_ID from PowerShell/.env or set the intended term sequence.`,
    );
  }
  if (!term) {
    throw new Error(
      requestedTermId
        ? `SEED_TERM_ID ${requestedTermId} is not an active term in the selected Sunrise Model session at sequence ${requestedTermSequence}.`
        : `The selected Sunrise Model session has no active template term at sequence ${requestedTermSequence}. Activate/create the requested term (Third Term when sequence is 3) in SchoolOS before seeding; this script will not change the school's academic calendar.`,
    );
  }
  const activeTemplateTerm = academicTemplate.terms.find((item) => item.sequence === term!.sequence);
  if (!activeTemplateTerm || activeTemplateTerm.name !== term.name) {
    throw new Error(
      `Selected term ${term.name} does not match the selected British template. Choose Term 1, Term 2 or Term 3 from the current session.`,
    );
  }

  // Preflight the grading policy that will supply the term-specific version
  // before inserting thousands of demo records. Existing historical policies
  // are copied, never edited in place.
  const preflightConfigurationInclude = {
    components: { where: { isDeleted: false }, orderBy: { sequence: "asc" as const } },
    gradeBands: { where: { isDeleted: false }, orderBy: { sequence: "asc" as const } },
  };
  const activePreflightConfigurations = await prisma.gradingConfiguration.findMany({
    where: {
      schoolId,
      academicSessionId: session.id,
      status: "ACTIVE",
      isDeleted: false,
    },
    include: preflightConfigurationInclude,
    orderBy: { updatedAt: "desc" },
  });
  const preflightGradingConfiguration =
    activePreflightConfigurations.find((configuration) => configuration.termId === term.id) ??
    activePreflightConfigurations.find((configuration) => configuration.termId === null) ??
    activePreflightConfigurations.find((configuration) => configuration.termId !== term.id) ??
    await prisma.gradingConfiguration.findFirst({
      where: {
        schoolId,
        academicSessionId: session.id,
        status: "ARCHIVED",
        isDeleted: false,
      },
      include: preflightConfigurationInclude,
      orderBy: { updatedAt: "desc" },
    });

  const preflightExamComponent = preflightGradingConfiguration?.components.find(
    (component) => component.type === "EXAM",
  );
  // Match each 10-question demo paper to the active examination component's
  // maximum marks when a grading policy already exists. If no policy exists,
  // the demo configuration created below uses a 100-mark examination.
  const demoExamMaximumMarks = preflightExamComponent
    ? Number(preflightExamComponent.maximumMarks)
    : 100;
  const demoQuestionMarks = round2(demoExamMaximumMarks / 10);

  if (preflightGradingConfiguration) {
    const components = [...preflightGradingConfiguration.components].sort((a, b) => a.sequence - b.sequence);
    const assessmentCount = components.filter((component) => component.type === "ASSESSMENT").length;
    const examCount = components.filter((component) => component.type === "EXAM").length;
    const totalWeightHundredths = components.reduce(
      (total, component) => total + Math.round(Number(component.weight) * 100),
      0,
    );
    const bands = [...preflightGradingConfiguration.gradeBands].sort(
      (a, b) => Number(a.minimumScore) - Number(b.minimumScore),
    );
    let nextBandMinimum = 0;
    let validBandScale = bands.length >= 2 && bands.every((band) => band.isPassing !== null);
    for (const band of bands) {
      const minimum = Math.round(Number(band.minimumScore) * 100);
      const maximum = Math.round(Number(band.maximumScore) * 100);
      if (minimum !== nextBandMinimum || maximum < minimum) validBandScale = false;
      nextBandMinimum = maximum + 1;
    }
    if (nextBandMinimum !== 10_001) validBandScale = false;
    if (
      components.length !== 3 ||
      assessmentCount !== 2 ||
      examCount !== 1 ||
      components[0]?.sequence !== 1 ||
      components[1]?.sequence !== 2 ||
      components[2]?.sequence !== 3 ||
      totalWeightHundredths !== 10_000 ||
      components.some((component) => Number(component.maximumMarks) <= 0) ||
      !validBandScale
    ) {
      throw new Error(
        "Sunrise Model has an active grading configuration that is not compatible with this result seed. It must have exactly CA 1 + CA 2 + Examination (two ASSESSMENT components and one EXAM component in sequences 1–3), weights totalling 100%, positive maximum marks, a contiguous 0–100 grade scale and explicit pass/fail flags. Configure a test-ready grading configuration in SchoolOS, then rerun. No demo records have been inserted yet.",
      );
    }
  }

  const templateClassDefinitions = academicTemplate.levels.flatMap((level) =>
    level.classes.map((templateClass) => ({
      levelCode: level.code,
      levelName: level.name,
      levelSequence: level.sequence,
      classCode: templateClass.code,
      className: templateClass.name,
      classSequence: templateClass.sequence,
      sections: templateClass.sections,
      templatePrograms: templateClass.programs
        .map((link) => link.program)
        .sort((a, b) => a.sequence - b.sequence),
    })),
  );
  const templateLevelDefinitions = academicTemplate.levels.map((level) => ({
    code: level.code,
    name: level.name,
    sequence: level.sequence,
  }));
  const expectedClassCodes = templateClassDefinitions.map((item) => item.classCode);

  const existingLevels = await prisma.level.findMany({
    where: { schoolId, code: { in: templateLevelDefinitions.map((level) => level.code) } },
    select: { id: true, code: true, isActive: true, isDeleted: true },
  });
  const existingLevelCodes = new Set(existingLevels.map((item) => item.code));
  const levelsToCreate = templateLevelDefinitions
    .filter((level) => !existingLevelCodes.has(level.code))
    .map((level) => ({
      id: stableId("level", `${schoolId}:${level.code}`),
      schoolId,
      name: level.name,
      code: level.code,
      sequence: level.sequence,
      isActive: true,
    }));
  if (levelsToCreate.length > 0) {
    await insertInBatches("British template levels", levelsToCreate,
      (data) => prisma.level.createMany({ data, skipDuplicates: true }));
  }
  const persistedLevels = await prisma.level.findMany({
    where: { schoolId, code: { in: templateLevelDefinitions.map((level) => level.code) } },
    select: { id: true, code: true, isActive: true, isDeleted: true },
  });
  const levelIdByCode = new Map(persistedLevels.map((item) => [item.code, item.id]));
  const unusableLevels = persistedLevels.filter((item) => !item.isActive || item.isDeleted);
  if (unusableLevels.length > 0) {
    throw new Error(`British template levels are inactive or deleted: ${unusableLevels.map((item) => item.code).join(", ")}. Activate them in SchoolOS before seeding.`);
  }

  const existingClasses = await prisma.academicClass.findMany({
    where: { schoolId, code: { in: expectedClassCodes } },
    select: { id: true, code: true, levelId: true, level: { select: { code: true } }, isActive: true, isDeleted: true },
  });
  const existingClassCodes = new Set(existingClasses.map((item) => item.code));
  const classesToCreate = templateClassDefinitions
    .filter((item) => !existingClassCodes.has(item.classCode))
    .map((item) => ({
      id: stableId("academic-class", `${schoolId}:${item.classCode}`),
      schoolId,
      levelId: levelIdByCode.get(item.levelCode)!,
      name: item.className,
      code: item.classCode,
      sequence: item.classSequence,
      isActive: true,
    }));
  if (classesToCreate.length > 0) {
    await insertInBatches("British template classes", classesToCreate,
      (data) => prisma.academicClass.createMany({ data, skipDuplicates: true }));
  }
  const persistedClasses = await prisma.academicClass.findMany({
    where: { schoolId, code: { in: expectedClassCodes } },
    select: { id: true, code: true, name: true, levelId: true, level: { select: { name: true, code: true, sequence: true } }, isActive: true, isDeleted: true },
  });
  const classByCode = new Map(persistedClasses.map((item) => [item.code, item]));
  const missingTemplateClasses = expectedClassCodes.filter((code) => !classByCode.has(code));
  if (missingTemplateClasses.length > 0) {
    throw new Error(`Could not resolve British template classes: ${missingTemplateClasses.join(", ")}.`);
  }
  for (const definition of templateClassDefinitions) {
    const actualClass = classByCode.get(definition.classCode)!;
    if (actualClass.level.code !== definition.levelCode) {
      throw new Error(`Class ${definition.classCode} is linked to ${actualClass.level.code}, but the British template places it under ${definition.levelCode}. Fix the class-level mapping before seeding.`);
    }
    if (!actualClass.isActive || actualClass.isDeleted) {
      throw new Error(`British template class ${definition.classCode} is inactive or deleted. Activate it in SchoolOS before seeding.`);
    }
  }

  const classIdByCode = new Map(persistedClasses.map((item) => [item.code, item.id]));
  const templateSectionDefinitions = templateClassDefinitions.flatMap((item) =>
    item.sections.map((section) => ({
      classCode: item.classCode,
      classId: classIdByCode.get(item.classCode)!,
      sectionCode: section.code,
      sectionName: section.name,
      sequence: section.sequence,
    })),
  );
  const existingSections = await prisma.section.findMany({
    where: { classId: { in: [...classIdByCode.values()] } },
    select: { id: true, classId: true, code: true, isActive: true, isDeleted: true },
  });
  const existingSectionKeys = new Set(existingSections.map((item) => `${item.classId}:${item.code}`));
  const sectionsToCreate = templateSectionDefinitions
    .filter((item) => !existingSectionKeys.has(`${item.classId}:${item.sectionCode}`))
    .map((item) => ({
      id: stableId("section", `${schoolId}:${item.classCode}:${item.sectionCode}`),
      classId: item.classId,
      name: item.sectionName,
      code: item.sectionCode,
      sequence: item.sequence,
      isActive: true,
    }));
  if (sectionsToCreate.length > 0) {
    await insertInBatches("British template sections", sectionsToCreate,
      (data) => prisma.section.createMany({ data, skipDuplicates: true }));
  }
  const activeClassIds = [...classIdByCode.values()];
  const classes = await prisma.academicClass.findMany({
    where: { schoolId, id: { in: activeClassIds }, isActive: true, isDeleted: false },
    orderBy: [{ level: { sequence: "asc" } }, { sequence: "asc" }],
    include: {
      level: { select: { name: true, code: true, sequence: true } },
      sections: {
        where: { isActive: true, isDeleted: false },
        orderBy: { sequence: "asc" },
        select: { id: true, name: true, code: true, capacity: true },
      },
    },
  });
  for (const item of templateSectionDefinitions) {
    const persistedSection = existingSections.find((row) => row.classId === item.classId && row.code === item.sectionCode);
    if (persistedSection && (!persistedSection.isActive || persistedSection.isDeleted)) {
      await prisma.section.updateMany({
        where: { id: persistedSection.id, classId: item.classId },
        data: { isActive: true, isDeleted: false },
      });
    }
  }
  // Refresh sections after optional reactivation.
  const refreshedClasses = await prisma.academicClass.findMany({
    where: { schoolId, id: { in: activeClassIds }, isActive: true, isDeleted: false },
    orderBy: [{ level: { sequence: "asc" } }, { sequence: "asc" }],
    include: {
      level: { select: { name: true, code: true, sequence: true } },
      sections: {
        where: { isActive: true, isDeleted: false },
        orderBy: { sequence: "asc" },
        select: { id: true, name: true, code: true, capacity: true },
      },
    },
  });
  const classesByCode = new Map(refreshedClasses.map((item) => [item.code, item]));
  const missingActiveClasses = expectedClassCodes.filter((code) => !classesByCode.has(code));
  if (missingActiveClasses.length > 0) {
    throw new Error(`Expected active British template classes are missing: ${missingActiveClasses.join(", ")}.`);
  }
  for (const definition of templateClassDefinitions) {
    const actualClass = classesByCode.get(definition.classCode)!;
    const actualSectionCodes = new Set(actualClass.sections.map((item) => item.code));
    const expectedSectionCodes = definition.sections.map((item) => item.code);
    const missingSections = expectedSectionCodes.filter((code) => !actualSectionCodes.has(code));
    if (missingSections.length > 0) {
      throw new Error(`Class ${definition.classCode} is missing active template sections: ${missingSections.join(", ")}.`);
    }
  }
  const orderedClasses = templateClassDefinitions.map((item) => classesByCode.get(item.classCode)!);
  const sections = orderedClasses.flatMap((academicClass) =>
    academicClass.sections.map((section) => ({
      ...section,
      classId: academicClass.id,
      className: academicClass.name,
      classCode: academicClass.code,
      levelName: academicClass.level.name,
    })),
  );
  if (orderedClasses.length !== 15 || sections.length !== 45) {
    console.warn(`[SEED] British template structure resolved to ${orderedClasses.length} classes and ${sections.length} active sections; the template API response expected 15 classes and 45 sections.`);
  }
  // From here onward, only the 15 classes belonging to the school's selected
  // British template are seeded; any unrelated classes remain untouched.

  // Never write demo marks into a term that already contains published
  // academic results. Select a fresh active term for test data instead.
  const [publishedTermResultCount, publishedSubjectResultCount] = await Promise.all([
    prisma.termResult.count({
      where: {
        schoolId,
        academicSessionId: session.id,
        termId: term.id,
        classId: { in: classes.map((academicClass) => academicClass.id) },
        status: "PUBLISHED",
        isDeleted: false,
      },
    }),
    prisma.subjectResult.count({
      where: {
        schoolId,
        academicSessionId: session.id,
        termId: term.id,
        status: "PUBLISHED",
        isDeleted: false,
        classSubject: { is: { classId: { in: classes.map((academicClass) => academicClass.id) } } },
      },
    }),
  ]);
  if (publishedTermResultCount > 0 || publishedSubjectResultCount > 0) {
    throw new Error(
      `The selected Sunrise Model term already has published results (${publishedTermResultCount} term results, ${publishedSubjectResultCount} subject results). The seeder will not add demo marks to a term with published results. Select a fresh active test term with SEED_TERM_ID or use a clean demo database.`,
    );
  }

  if (teacherCount < classes.length) {
    throw new Error(
      `SEED_TEACHER_COUNT (${teacherCount}) must be at least the number of active classes (${classes.length}) so the generated timetable can avoid assigning one teacher to multiple classes in the same period. Increase SEED_TEACHER_COUNT and rerun.`,
    );
  }

  // Ensure the programme catalogue and class/program links match the exact
  // program membership defined by the school's selected AcademicTemplate.
  const programRows = academicTemplate.programs.map((program) => ({
    id: stableId("program", `${schoolId}:${program.code}`),
    schoolId,
    name: program.name,
    code: program.code,
    isActive: true,
  }));
  const programsInserted = await insertInBatches(
    "British template programmes",
    programRows,
    (data) => prisma.program.createMany({ data, skipDuplicates: true }),
  );
  const persistedPrograms = await prisma.program.findMany({
    where: { schoolId, code: { in: programRows.map((program) => program.code) } },
    select: { id: true, code: true, isActive: true, isDeleted: true },
  });
  const programIdByCode = new Map(persistedPrograms.map((program) => [program.code, program.id]));
  const missingProgramCodes = programRows.filter((program) => !programIdByCode.has(program.code)).map((program) => program.code);
  if (missingProgramCodes.length > 0) {
    throw new Error(`Could not resolve British template programmes: ${missingProgramCodes.join(", ")}.`);
  }
  const inactiveProgramIds = persistedPrograms.filter((program) => !program.isActive || program.isDeleted).map((program) => program.id);
  if (inactiveProgramIds.length > 0) {
    await prisma.program.updateMany({
      where: { schoolId, id: { in: inactiveProgramIds } },
      data: { isActive: true, isDeleted: false },
    });
  }

  const templateProgramClassLinks = templateClassDefinitions.flatMap((definition) =>
    definition.templatePrograms.map((program) => ({
      classCode: definition.classCode,
      levelCode: definition.levelCode,
      programCode: program.code,
    })),
  );
  const programClassSeedRows = templateProgramClassLinks.map((link) => ({
    id: stableId("program-class", `${schoolId}:${link.programCode}:${link.classCode}`),
    schoolId,
    programId: programIdByCode.get(link.programCode)!,
    classId: classIdByCode.get(link.classCode)!,
    isActive: true,
  }));
  const programClassesInserted = await insertInBatches(
    "British template programme-class links",
    programClassSeedRows,
    (data) => prisma.programClass.createMany({ data, skipDuplicates: true }),
  );
  await prisma.programClass.updateMany({
    where: {
      schoolId,
      classId: { in: [...new Set(programClassSeedRows.map((row) => row.classId))] },
      programId: { in: [...new Set(programClassSeedRows.map((row) => row.programId))] },
      isActive: false,
    },
    data: { isActive: true },
  });
  const programLevelKeys = new Set<string>();
  const programLevelSeedRows = templateProgramClassLinks.flatMap((link) => {
    const levelId = levelIdByCode.get(link.levelCode)!;
    const programId = programIdByCode.get(link.programCode)!;
    const key = `${programId}:${levelId}`;
    if (programLevelKeys.has(key)) return [];
    programLevelKeys.add(key);
    return [{
      id: stableId("program-level", `${schoolId}:${link.programCode}:${link.levelCode}`),
      schoolId,
      programId,
      levelId,
      isActive: true,
    }];
  });
  const programLevelsInserted = await insertInBatches(
    "British template programme-level links",
    programLevelSeedRows,
    (data) => prisma.programLevel.createMany({ data, skipDuplicates: true }),
  );
  await prisma.programLevel.updateMany({
    where: {
      schoolId,
      levelId: { in: [...new Set(programLevelSeedRows.map((row) => row.levelId))] },
      programId: { in: [...new Set(programLevelSeedRows.map((row) => row.programId))] },
      isActive: false,
    },
    data: { isActive: true },
  });
  const programIdsByClass = new Map<string, string[]>();
  for (const definition of templateClassDefinitions) {
    const classId = classIdByCode.get(definition.classCode)!;
    const orderedProgramIds = definition.templatePrograms
      .sort((a, b) => a.sequence - b.sequence)
      .map((program) => programIdByCode.get(program.code)!)
      .filter(Boolean);
    programIdsByClass.set(classId, orderedProgramIds);
  }

  // Use the subjects and exact class/program mappings defined by the selected
  // British AcademicTemplate. This prevents a generic stage catalogue from
  // leaking subjects into the wrong year group or secondary department.
  const subjectRows = academicTemplate.subjects.map((subject) => ({
    id: stableId("subject", `${schoolId}:${subject.code}`),
    schoolId,
    name: subject.name,
    code: subject.code,
    description: subject.description,
    isCompulsory: subject.isCompulsory,
    isActive: true,
  }));
  const subjectsInserted = await insertInBatches(
    "British template subjects",
    subjectRows,
    (data) => prisma.subject.createMany({ data, skipDuplicates: true }),
  );
  const persistedSubjects = await prisma.subject.findMany({
    where: { schoolId, code: { in: subjectRows.map((subject) => subject.code) } },
    select: { id: true, code: true, isDeleted: true, isActive: true },
  });
  const subjectIdByCode = new Map(persistedSubjects.map((subject) => [subject.code, subject.id]));
  const missingSubjectCodes = subjectRows.filter((subject) => !subjectIdByCode.has(subject.code)).map((subject) => subject.code);
  if (missingSubjectCodes.length > 0) {
    throw new Error(`[SEED] Could not resolve British template subjects: ${missingSubjectCodes.join(", ")}.`);
  }
  const inactiveSubjectIds = persistedSubjects.filter((subject) => subject.isDeleted || !subject.isActive).map((subject) => subject.id);
  if (inactiveSubjectIds.length > 0) {
    await prisma.subject.updateMany({
      where: { schoolId, id: { in: inactiveSubjectIds } },
      data: { isDeleted: false, isActive: true },
    });
  }

  const templateMappingDefinitions = academicTemplate.subjects.flatMap((subject) =>
    subject.classMappings.map((mapping) => ({
      classCode: mapping.academicClass.code,
      subjectCode: subject.code,
      programCode: mapping.program?.code ?? null,
      isCompulsory: mapping.isCompulsory,
      subjectSequence: subject.sequence,
    })),
  );
  if (templateMappingDefinitions.length === 0) {
    throw new Error("The selected British template contains no class-subject mappings.");
  }
  const expectedMappingRows = templateMappingDefinitions.map((mapping) => {
    const classId = classIdByCode.get(mapping.classCode);
    const subjectId = subjectIdByCode.get(mapping.subjectCode);
    const programId = mapping.programCode ? programIdByCode.get(mapping.programCode) : null;
    if (!classId || !subjectId || (mapping.programCode && !programId)) {
      throw new Error(`Cannot resolve template mapping ${mapping.classCode} / ${mapping.subjectCode} / ${mapping.programCode ?? "GENERAL"}.`);
    }
    return {
      ...mapping,
      classId,
      subjectId,
      programId: programId ?? null,
      key: `${classId}:${subjectId}:${programId ?? "GENERAL"}`,
    };
  });
  const templateClassSubjectIds = [...new Set(expectedMappingRows.map((item) => item.classId))];
  const templateSubjectIds = [...new Set(expectedMappingRows.map((item) => item.subjectId))];
  const existingMappings = await prisma.classSubject.findMany({
    where: {
      schoolId,
      classId: { in: templateClassSubjectIds },
      subjectId: { in: templateSubjectIds },
    },
    select: { id: true, classId: true, subjectId: true, programId: true, isActive: true, isDeleted: true },
  });
  const existingMappingByKey = new Map<string, (typeof existingMappings)[number]>();
  for (const mapping of existingMappings) {
    const key = `${mapping.classId}:${mapping.subjectId}:${mapping.programId ?? "GENERAL"}`;
    if (!existingMappingByKey.has(key)) existingMappingByKey.set(key, mapping);
  }
  const mappingRowsToCreate = expectedMappingRows
    .filter((mapping) => !existingMappingByKey.has(mapping.key))
    .map((mapping) => ({
      id: stableId("class-subject", `${schoolId}:${mapping.classCode}:${mapping.subjectCode}:${mapping.programCode ?? "GENERAL"}`),
      schoolId,
      classId: mapping.classId,
      subjectId: mapping.subjectId,
      programId: mapping.programId,
      isCompulsory: mapping.isCompulsory,
      isActive: true,
    }));
  const classSubjectMappingsInserted = await insertInBatches(
    "British template class-subject mappings",
    mappingRowsToCreate,
    (data) => prisma.classSubject.createMany({ data, skipDuplicates: true }),
  );
  const inactiveTemplateMappingIds = expectedMappingRows
    .map((mapping) => existingMappingByKey.get(mapping.key))
    .filter((mapping): mapping is (typeof existingMappings)[number] => Boolean(mapping && (!mapping.isActive || mapping.isDeleted)))
    .map((mapping) => mapping.id);
  if (inactiveTemplateMappingIds.length > 0) {
    await prisma.classSubject.updateMany({
      where: { schoolId, id: { in: inactiveTemplateMappingIds } },
      data: { isActive: true, isDeleted: false },
    });
  }

  const loadedClassSubjectRows = await prisma.classSubject.findMany({
    where: {
      schoolId,
      classId: { in: templateClassSubjectIds },
      subjectId: { in: templateSubjectIds },
      isActive: true,
      isDeleted: false,
    },
    orderBy: [
      { classId: "asc" },
      { subject: { code: "asc" } },
      { programId: "asc" },
      { id: "asc" },
    ],
    select: {
      id: true,
      classId: true,
      subjectId: true,
      programId: true,
      teacherId: true,
      isCompulsory: true,
      subject: { select: { name: true, code: true } },
    },
  });
  const expectedMappingKeys = new Set(expectedMappingRows.map((mapping) => mapping.key));
  const uniqueClassSubjectMappings = new Map<string, (typeof loadedClassSubjectRows)[number]>();
  for (const row of loadedClassSubjectRows) {
    const key = `${row.classId}:${row.subjectId}:${row.programId ?? "GENERAL"}`;
    if (!expectedMappingKeys.has(key)) continue;
    const existing = uniqueClassSubjectMappings.get(key);
    if (!existing || (!existing.teacherId && row.teacherId)) uniqueClassSubjectMappings.set(key, row);
  }
  const classSubjectRows = [...uniqueClassSubjectMappings.values()];
  const unresolvedTemplateMappings = expectedMappingRows.filter((mapping) => !uniqueClassSubjectMappings.has(mapping.key));
  if (unresolvedTemplateMappings.length > 0) {
    throw new Error(
      `The seed could not resolve ${unresolvedTemplateMappings.length} active British template class-subject mappings. First examples: ${unresolvedTemplateMappings.slice(0, 10).map((item) => `${item.classCode}/${item.subjectCode}/${item.programCode ?? "GENERAL"}`).join(", ")}.`,
    );
  }
  const mappingOrder = new Map(expectedMappingRows.map((item, index) => [item.key, index]));
  classSubjectRows.sort((a, b) =>
    (mappingOrder.get(`${a.classId}:${a.subjectId}:${a.programId ?? "GENERAL"}`) ?? 0) -
    (mappingOrder.get(`${b.classId}:${b.subjectId}:${b.programId ?? "GENERAL"}`) ?? 0),
  );


  // Group students evenly into the requested number of demo families.
  // With the defaults, 3,000 students are linked to 500 parents (six students
  // per parent). Each family is kept in one section for consistent demo data.
  const studentRows = Array.from({ length: studentCount }, (_, index) => {
    const familyIndex = Math.floor((index * parentCount) / studentCount);
    const section = sections[familyIndex % sections.length];
    const sequence = index + 1;
    const firstName = firstNames[(index * 7 + 3) % firstNames.length];
    const lastName = lastNames[(familyIndex * 11 + 5) % lastNames.length];
    const gender = index % 2 === 0 ? "FEMALE" as const : "MALE" as const;
    const admissionNumber = `SUNRISE-DEMO-${String(sequence).padStart(6, "0")}`;
    // Include the tenant ID in student IDs so two schools can safely run the
    // same demo sequence without colliding on the global Student primary key.
    const id = stableId("student", `${schoolId}:${sequence}`);

    return {
      id,
      schoolId,
      userId: null,
      admissionNumber,
      firstName,
      middleName: null,
      lastName,
      dateOfBirth: dateOfBirth(ageForClass(section.classCode, section.className)),
      gender,
      email: `student${String(sequence).padStart(4, "0")}@${school.slug}.demo.schoolos.test`,
      phone: null,
      address: `${100 + (sequence % 800)} Demo Avenue, Lagos`,
      status: "ACTIVE" as const,
    };
  });

  const studentInserted = await insertInBatches(
    "students",
    studentRows,
    (data) => prisma.student.createMany({ data, skipDuplicates: true }),
  );

  // createMany(skipDuplicates) can skip rows because of ANY unique constraint,
  // not only the generated ID. Resolve the persisted IDs by the school-scoped
  // admission number before creating dependent records. This also repairs a
  // partially completed earlier run where a student existed under a different
  // ID than the one currently generated by this script.
  const persistedStudents = await prisma.student.findMany({
    where: {
      schoolId,
      admissionNumber: { in: studentRows.map((student) => student.admissionNumber) },
    },
    select: { id: true, admissionNumber: true, isDeleted: true },
  });
  const persistedStudentsByAdmission = new Map(
    persistedStudents.map((student) => [student.admissionNumber, student]),
  );
  const missingAdmissionNumbers = studentRows
    .filter((student) => !persistedStudentsByAdmission.has(student.admissionNumber))
    .map((student) => student.admissionNumber);

  if (missingAdmissionNumbers.length > 0) {
    throw new Error(
      `[SEED] Student creation was incomplete: ${missingAdmissionNumbers.length} of ${studentRows.length} generated students could not be found after insertion. First missing admission numbers: ${missingAdmissionNumbers.slice(0, 10).join(", ")}. No enrolments or attendance were created. Check Student unique constraints and any cross-school ID collisions.`,
    );
  }

  const softDeletedStudentIds = persistedStudents
    .filter((student) => student.isDeleted)
    .map((student) => student.id);
  if (softDeletedStudentIds.length > 0) {
    await prisma.student.updateMany({
      where: { schoolId, id: { in: softDeletedStudentIds } },
      data: { isDeleted: false, status: "ACTIVE" },
    });
  }

  // From this point onward every dependent row uses the actual persisted ID,
  // rather than assuming createMany inserted the proposed ID unchanged.
  for (const student of studentRows) {
    student.id = persistedStudentsByAdmission.get(student.admissionNumber)!.id;
  }
  console.log(
    `[SEED] Resolved ${studentRows.length} persisted students for this school (${studentInserted} inserted in this run).`,
  );

  const sectionPositionById = new Map<string, number>();
  const sectionsByClass = new Map<string, typeof sections>();
  for (const section of sections) {
    const classSections = sectionsByClass.get(section.classId) ?? [];
    sectionPositionById.set(section.id, classSections.length);
    classSections.push(section);
    sectionsByClass.set(section.classId, classSections);
  }

  const enrollmentRows = studentRows.map((student, index) => {
    const familyIndex = Math.floor((index * parentCount) / studentCount);
    const section = sections[familyIndex % sections.length];
    const programIds = programIdsByClass.get(section.classId) ?? [];
    const sectionPosition = sectionPositionById.get(section.id) ?? 0;
    // British secondary classes have five departments but only three sections.
    // Rotate department choice on each complete pass through the school's
    // sections, so every department receives students in every Year 7–13
    // section instead of leaving two departments empty per class.
    const programmeCycle = Math.floor(familyIndex / sections.length);
    const programIndex = programIds.length === 0
      ? -1
      : (sectionPosition + programmeCycle) % programIds.length;
    return {
      id: stableId("enrollment", `${schoolId}:${student.id}:${session.id}:${term.id}`),
      studentId: student.id,
      programId: programIndex >= 0 ? programIds[programIndex] : null,
      academicSessionId: session.id,
      termId: term.id,
      classId: section.classId,
      sectionId: section.id,
      status: "ACTIVE" as const,
    };
  });
  const enrollmentInserted = await insertInBatches(
    "enrolments",
    enrollmentRows,
    (data) => prisma.enrollment.createMany({ data, skipDuplicates: true }),
  );

  // Reconcile the seeded cohort's exact class/section/department placements on
  // reruns. createMany(skipDuplicates) alone would preserve an old programme
  // assignment if this script is upgraded after an earlier partial seed.
  const enrollmentGroups = new Map<string, typeof enrollmentRows>();
  for (const enrollment of enrollmentRows) {
    const key = `${enrollment.classId}:${enrollment.sectionId}:${enrollment.programId ?? "NO_PROGRAM"}`;
    const group = enrollmentGroups.get(key) ?? [];
    group.push(enrollment);
    enrollmentGroups.set(key, group);
  }
  const enrollmentGroupRows = [...enrollmentGroups.values()];
  let enrollmentsReconciled = 0;

  // Do not wrap dozens of updateMany statements in one Prisma transaction.
  // On Neon/pooled connections the default transaction lifetime can expire
  // while the batch is still executing (P2028). Every group contains a
  // disjoint set of students, so each updateMany is independently atomic and
  // safe to retry. Keep concurrency deliberately low for the pooled database.
  const ENROLLMENT_RECONCILE_CONCURRENCY = 4;
  for (
    let offset = 0;
    offset < enrollmentGroupRows.length;
    offset += ENROLLMENT_RECONCILE_CONCURRENCY
  ) {
    const groups = enrollmentGroupRows.slice(
      offset,
      offset + ENROLLMENT_RECONCILE_CONCURRENCY,
    );
    const results = await Promise.all(
      groups.map((group) =>
        prisma.enrollment.updateMany({
          where: {
            academicSessionId: session.id,
            termId: term.id,
            studentId: { in: group.map((enrollment) => enrollment.studentId) },
          },
          data: {
            classId: group[0]!.classId,
            sectionId: group[0]!.sectionId,
            programId: group[0]!.programId,
            status: "ACTIVE",
            isDeleted: false,
          },
        }),
      ),
    );
    enrollmentsReconciled += results.reduce((sum, result) => sum + result.count, 0);
  }
  console.log(`[SEED] Reconciled ${enrollmentsReconciled} selected-term demo enrolments to the British template placement.`);

  // Generate historical attendance for the seeded cohort. Existing normal
  // attendance sessions are never repurposed; deterministic demo sessions are
  // reused on reruns, and only missing records are inserted.
  console.log("[SEED] Preparing historical attendance sessions and records...");
  const studentsBySection = new Map<string, Array<{ studentId: string; studentIndex: number }>>();
  for (const [studentIndex, enrollment] of enrollmentRows.entries()) {
    const bucket = studentsBySection.get(enrollment.sectionId) ?? [];
    bucket.push({ studentId: enrollment.studentId, studentIndex });
    studentsBySection.set(enrollment.sectionId, bucket);
  }

  const populatedSections = sections.filter((section) =>
    (studentsBySection.get(section.id)?.length ?? 0) > 0,
  );
  const candidateAttendanceDates = recentSchoolDays(
    attendanceDays * 4 + 20,
    term.startDate,
    term.endDate,
  );
  if (candidateAttendanceDates.length === 0) {
    console.warn(
      `[SEED] ${term.name} has no past school days yet (the term may be upcoming). Attendance history will be skipped for this run; grading, examinations and report-card data will still be seeded.`,
    );
  }

  const existingAttendanceSessions = await prisma.attendanceSession.findMany({
    where: {
      schoolId,
      sectionId: { in: populatedSections.map((section) => section.id) },
    },
    select: { id: true, sectionId: true, attendanceDate: true },
  });
  const existingBySection = new Map<string, typeof existingAttendanceSessions>();
  for (const existing of existingAttendanceSessions) {
    const bucket = existingBySection.get(existing.sectionId) ?? [];
    bucket.push(existing);
    existingBySection.set(existing.sectionId, bucket);
  }

  const attendanceSessionRows: Array<{
    id: string;
    schoolId: string;
    academicSessionId: string;
    termId: string;
    classId: string;
    sectionId: string;
    attendanceDate: Date;
    status: "CLOSED";
    markedById: string;
    openedAt: Date;
    closedAt: Date;
  }> = [];
  const selectedAttendanceSessions: Array<{
    id: string;
    sectionId: string;
    attendanceDate: Date;
  }> = [];
  const existingSessionKeys = new Map<string, string>();
  for (const section of populatedSections) {
    for (const existing of existingBySection.get(section.id) ?? []) {
      existingSessionKeys.set(`${section.id}:${dateKey(existing.attendanceDate)}`, existing.id);
    }

    const seededExisting = (existingBySection.get(section.id) ?? [])
      .filter((existing) =>
        existing.id === stableId(
          "attendance-session",
          `${session.id}:${term.id}:${section.id}:${dateKey(existing.attendanceDate)}`,
        ),
      )
      .sort((a, b) => b.attendanceDate.getTime() - a.attendanceDate.getTime());

    const selectedForSection = seededExisting.slice(0, attendanceDays).map((existing) => ({
      id: existing.id,
      sectionId: section.id,
      attendanceDate: utcDay(existing.attendanceDate),
    }));

    if (selectedForSection.length < attendanceDays) {
      const needed = attendanceDays - selectedForSection.length;
      const freeDates = candidateAttendanceDates
        .filter((date) => !existingSessionKeys.has(`${section.id}:${dateKey(date)}`))
        .slice(-needed);

      for (const attendanceDate of freeDates) {
        const key = dateKey(attendanceDate);
        const id = stableId("attendance-session", `${session.id}:${term.id}:${section.id}:${key}`);
        const openedAt = new Date(attendanceDate);
        openedAt.setUTCHours(7, 0, 0, 0);
        const closedAt = new Date(attendanceDate);
        closedAt.setUTCHours(14, 0, 0, 0);
        attendanceSessionRows.push({
          id,
          schoolId,
          academicSessionId: session.id,
          termId: term.id,
          classId: section.classId,
          sectionId: section.id,
          attendanceDate,
          status: "CLOSED",
          markedById: markedByUserId,
          openedAt,
          closedAt,
        });
        selectedForSection.push({ id, sectionId: section.id, attendanceDate });
        existingSessionKeys.set(`${section.id}:${key}`, id);
      }
    }

    selectedAttendanceSessions.push(...selectedForSection);
    if (candidateAttendanceDates.length > 0 && selectedForSection.length < attendanceDays) {
      console.warn(
        `[SEED] Section ${section.code} has only ${selectedForSection.length} available school days for attendance (requested ${attendanceDays}).`,
      );
    }
  }

  const attendanceSessionsInserted = await insertInBatches(
    "attendance sessions",
    attendanceSessionRows,
    (data) => prisma.attendanceSession.createMany({ data, skipDuplicates: true }),
  );

  const attendanceRecordRows = selectedAttendanceSessions.flatMap((attendanceSession) => {
    const enrolledStudents = studentsBySection.get(attendanceSession.sectionId) ?? [];
    const dayNumber = Math.floor(attendanceSession.attendanceDate.getTime() / 86_400_000);
    return enrolledStudents.map(({ studentId, studentIndex }) => {
      const roll = (studentIndex * 17 + dayNumber * 13) % 100;
      const status = roll < 84
        ? "PRESENT" as const
        : roll < 91
          ? "LATE" as const
          : roll < 98
            ? "ABSENT" as const
            : "EXCUSED" as const;
      const checkInTime = status === "PRESENT" || status === "LATE"
        ? new Date(
            attendanceSession.attendanceDate.getTime() +
            (status === "PRESENT" ? 7 * 60 + 15 + (roll % 35) : 8 * 60 + (roll % 45)) * 60_000,
          )
        : null;
      return {
        id: stableId("attendance-record", `${attendanceSession.id}:${studentId}`),
        sessionId: attendanceSession.id,
        studentId,
        status,
        method: "MANUAL" as const,
        checkInTime,
        note: status === "ABSENT"
          ? "[DEMO] Student was marked absent."
          : status === "EXCUSED"
            ? "[DEMO] Absence recorded as excused."
            : status === "LATE"
              ? "[DEMO] Student arrived after the scheduled start time."
              : null,
        markedById: markedByUserId,
      };
    });
  });
  const attendanceRecordsInserted = await insertInBatches(
    "attendance records",
    attendanceRecordRows,
    (data) => prisma.attendanceRecord.createMany({ data, skipDuplicates: true }),
  );

  const parentRows = Array.from({ length: parentCount }, (_, index) => {
    const sequence = index + 1;
    const representativeStudentIndex = Math.floor((index * studentCount) / parentCount);
    const student = studentRows[representativeStudentIndex];
    return {
      // Tenant-scoped IDs prevent collisions with another school's demo parents.
      id: stableId("parent", `${schoolId}:${sequence}`),
      schoolId,
      userId: null,
      firstName: firstNames[(index * 13 + 9) % firstNames.length],
      lastName: student.lastName,
      email: `parent${String(sequence).padStart(4, "0")}@${school.slug}.demo.schoolos.test`,
      phone: `DEMO-PARENT-${String(sequence).padStart(5, "0")}`,
      address: student.address,
      occupation: occupations[(index * 3) % occupations.length],
      isActive: true,
    };
  });
  const parentsInserted = await insertInBatches(
    "parents",
    parentRows,
    (data) => prisma.parent.createMany({ data, skipDuplicates: true }),
  );

  // Resolve parent IDs by their school-scoped demo phone after skipDuplicates.
  // This allows a rerun to reuse rows created by an earlier version of the seed.
  const persistedParents = await prisma.parent.findMany({
    where: { schoolId, phone: { in: parentRows.map((parent) => parent.phone) } },
    select: { id: true, phone: true, isDeleted: true },
  });
  const persistedParentsByPhone = new Map(
    persistedParents.map((parent) => [parent.phone, parent]),
  );
  const missingParentPhones = parentRows
    .filter((parent) => !persistedParentsByPhone.has(parent.phone))
    .map((parent) => parent.phone);
  if (missingParentPhones.length > 0) {
    throw new Error(
      `[SEED] Parent creation was incomplete: ${missingParentPhones.length} of ${parentRows.length} generated parents could not be found. First missing phone values: ${missingParentPhones.slice(0, 10).join(", ")}. Parent-student links were not created.`,
    );
  }
  const softDeletedParentIds = persistedParents
    .filter((parent) => parent.isDeleted)
    .map((parent) => parent.id);
  if (softDeletedParentIds.length > 0) {
    await prisma.parent.updateMany({
      where: { schoolId, id: { in: softDeletedParentIds } },
      data: { isDeleted: false, isActive: true },
    });
  }
  for (const parent of parentRows) {
    parent.id = persistedParentsByPhone.get(parent.phone)!.id;
  }

  const studentParentRows = studentRows.map((student, index) => {
    const parentIndex = Math.floor((index * parentCount) / studentCount);
    return {
      id: stableId("student-parent", `${student.id}:${parentRows[parentIndex].id}`),
      schoolId,
      studentId: student.id,
      parentId: parentRows[parentIndex].id,
      relationship: parentIndex % 2 === 0 ? "MOTHER" as const : "FATHER" as const,
      isPrimary: true,
      isEmergency: true,
      canPickup: true,
      receivesAlerts: true,
    };
  });
  const studentParentInserted = await insertInBatches(
    "parent-student links",
    studentParentRows,
    (data) => prisma.studentParent.createMany({ data, skipDuplicates: true }),
  );

  const teacherRows = Array.from({ length: teacherCount }, (_, index) => {
    const sequence = index + 1;
    return {
      // Staff IDs are tenant-scoped for safe seeding across multiple schools.
      id: stableId("teacher", `${schoolId}:${sequence}`),
      schoolId,
      userId: null,
      staffNumber: `DEMO-TCH-${String(sequence).padStart(4, "0")}`,
      firstName: firstNames[(index * 5 + 4) % firstNames.length],
      middleName: null,
      lastName: lastNames[(index * 9 + 2) % lastNames.length],
      email: `teacher${String(sequence).padStart(3, "0")}@${school.slug}.demo.schoolos.test`,
      phone: `DEMO-TEACHER-${String(sequence).padStart(4, "0")}`,
      staffType: "TEACHER" as const,
      status: "ACTIVE" as const,
      employmentDate: new Date(2020 + (index % 6), (index * 2) % 12, 1),
    };
  });
  const teachersInserted = await insertInBatches(
    "teachers",
    teacherRows,
    (data) => prisma.staff.createMany({ data, skipDuplicates: true }),
  );

  // Re-resolve staff rows by their unique school/staff number before creating
  // assignments. This handles old demo rows whose IDs were generated before
  // tenant-scoped IDs were introduced.
  const persistedTeachers = await prisma.staff.findMany({
    where: {
      schoolId,
      staffNumber: { in: teacherRows.map((teacher) => teacher.staffNumber) },
    },
    select: { id: true, staffNumber: true, isDeleted: true },
  });
  const persistedTeachersByNumber = new Map(
    persistedTeachers.map((teacher) => [teacher.staffNumber, teacher]),
  );
  const missingStaffNumbers = teacherRows
    .filter((teacher) => !persistedTeachersByNumber.has(teacher.staffNumber))
    .map((teacher) => teacher.staffNumber);
  if (missingStaffNumbers.length > 0) {
    throw new Error(
      `[SEED] Teacher creation was incomplete: ${missingStaffNumbers.length} of ${teacherRows.length} generated staff records could not be found. First missing staff numbers: ${missingStaffNumbers.slice(0, 10).join(", ")}. Teaching assignments were not created.`,
    );
  }
  const softDeletedTeacherIds = persistedTeachers
    .filter((teacher) => teacher.isDeleted)
    .map((teacher) => teacher.id);
  if (softDeletedTeacherIds.length > 0) {
    await prisma.staff.updateMany({
      where: { schoolId, id: { in: softDeletedTeacherIds } },
      data: { isDeleted: false, status: "ACTIVE" },
    });
  }
  for (const teacher of teacherRows) {
    teacher.id = persistedTeachersByNumber.get(teacher.staffNumber)!.id;
  }

  // Respect any existing class-teacher assignment. Add a demo teacher only
  // where a class has no active class teacher for this academic session.
  const existingClassTeacherAssignments = await prisma.staffClassAssignment.findMany({
    where: {
      schoolId,
      academicSessionId: session.id,
      classId: { in: classes.map((academicClass) => academicClass.id) },
      isActive: true,
      isClassTeacher: true,
      OR: [{ validUntil: null }, { validUntil: { gte: new Date() } }],
    },
    select: { classId: true, staffId: true },
  });
  const classTeacherByClass = new Map(
    existingClassTeacherAssignments.map((assignment) => [assignment.classId, assignment.staffId]),
  );
  const classAssignmentRows = classes.flatMap((academicClass, index) => {
    if (classTeacherByClass.has(academicClass.id)) return [];
    const teacher = teacherRows[index % teacherRows.length];
    classTeacherByClass.set(academicClass.id, teacher.id);
    return [{
      id: stableId("class-teacher-assignment", academicClass.id),
      schoolId,
      staffId: teacher.id,
      academicSessionId: session.id,
      classId: academicClass.id,
      assignedByMembershipId: actorMembership.id,
      isClassTeacher: true,
      isActive: true,
      validFrom: new Date(),
    }];
  });
  const classAssignmentsInserted = await insertInBatches(
    "class-teacher assignments",
    classAssignmentRows,
    (data) => prisma.staffClassAssignment.createMany({ data, skipDuplicates: true }),
  );

  // Preserve an existing subject teacher. Where no teacher or active subject
  // assignment exists, use one of the seeded teachers. ClassSubject.teacherId
  // remains the visible subject-teacher link; StaffSubjectAssignment powers the
  // teacher's assigned-subject authorization scope.
  const existingSubjectAssignments = await prisma.staffSubjectAssignment.findMany({
    where: {
      schoolId,
      academicSessionId: session.id,
      classSubjectId: { in: classSubjectRows.map((row) => row.id) },
      isActive: true,
      OR: [{ validUntil: null }, { validUntil: { gte: new Date() } }],
    },
    select: { classSubjectId: true, staffId: true },
  });
  const subjectAssignmentByClassSubject = new Map(
    existingSubjectAssignments.map((assignment) => [assignment.classSubjectId, assignment.staffId]),
  );

  const timetableSubjectsByClass = new Map<string, typeof classSubjectRows>();
  const classSubjectTeacherIds = new Map<string, string>();
  const subjectTeacherUpdates: Array<Promise<{ count: number }>> = [];
  const newSubjectAssignmentRows: Array<{
    id: string;
    schoolId: string;
    staffId: string;
    classSubjectId: string;
    academicSessionId: string;
    assignedByMembershipId: string;
    isActive: boolean;
    validFrom: Date;
  }> = [];

  for (const [classIndex, academicClass] of orderedClasses.entries()) {
    const mappings = classSubjectRows.filter((row) => row.classId === academicClass.id);
    const scheduleSubjects: typeof classSubjectRows = [];

    for (const [mappingIndex, row] of mappings.entries()) {
      const existingAssignmentTeacherId = subjectAssignmentByClassSubject.get(row.id);
      const suggestedTeacher = teacherRows[(classIndex * 17 + mappingIndex) % teacherRows.length];
      const teacherId = row.teacherId ?? existingAssignmentTeacherId ?? suggestedTeacher.id;
      if (!row.teacherId) {
        subjectTeacherUpdates.push(
          prisma.classSubject.updateMany({
            where: { schoolId, id: row.id, teacherId: null },
            data: { teacherId, teacherSchoolId: schoolId },
          }),
        );
      }
      row.teacherId = teacherId;
      classSubjectTeacherIds.set(row.id, teacherId);

      if (!existingAssignmentTeacherId) {
        newSubjectAssignmentRows.push({
          id: stableId("subject-teacher-assignment", row.id),
          schoolId,
          staffId: teacherId,
          classSubjectId: row.id,
          academicSessionId: session.id,
          assignedByMembershipId: actorMembership.id,
          isActive: true,
          validFrom: new Date(),
        });
        subjectAssignmentByClassSubject.set(row.id, teacherId);
      }

      // The current timetable data model has class/section scope but no
      // programme dimension. Schedule only template-wide subjects here; the
      // department-specific subject timetable can be configured separately
      // once the product supports programme-scoped timetables.
      if (row.programId === null) scheduleSubjects.push(row);
    }

    if (scheduleSubjects.length === 0) {
      console.warn(`[SEED] ${academicClass.code} has no programme-independent subjects; its draft timetable will be created without lesson entries.`);
    }
    timetableSubjectsByClass.set(academicClass.id, scheduleSubjects);
  }
  await Promise.all(subjectTeacherUpdates);

  const subjectAssignmentsInserted = await insertInBatches(
    "subject-teacher assignments",
    newSubjectAssignmentRows,
    (data) => prisma.staffSubjectAssignment.createMany({ data, skipDuplicates: true }),
  );

  const now = new Date();
  const demoTermStart = term.startDate ? utcDay(term.startDate) : addDays(now, 7);
  const demoTermEnd = term.endDate ? utcDay(term.endDate) : addDays(demoTermStart, 70);
  const demoTermSpanDays = Math.max(
    21,
    Math.floor((demoTermEnd.getTime() - demoTermStart.getTime()) / 86_400_000),
  );
  const midtermDate = addDays(demoTermStart, Math.max(1, Math.floor(demoTermSpanDays * 0.35)));
  const finalDate = addDays(demoTermStart, Math.max(2, Math.floor(demoTermSpanDays * 0.72)));
  const examRows = classes.flatMap((academicClass, classIndex) => {
    const midtermStart = addDays(midtermDate, classIndex % 3);
    const finalStart = addDays(finalDate, classIndex % 3);
    const common = {
      schoolId,
      academicSessionId: session.id,
      termId: term.id,
      status: "DRAFT" as const,
      publicationStatus: "UNPUBLISHED" as const,
      createdById: createdByUserId || null,
      durationMinutes: 120,
      classId: academicClass.id,
      sectionId: null,
    };
    return [
      {
        id: stableId("exam", `${academicClass.id}:midterm:${term.id}`),
        ...common,
        name: `Demo Midterm Examination - ${academicClass.name}`,
        type: "MIDTERM" as const,
        description: "Synthetic demo examination record created by the SchoolOS seed script.",
        startDate: midtermStart,
        endDate: new Date(Math.min(addDays(midtermStart, 4).getTime(), demoTermEnd.getTime())),
      },
      {
        id: stableId("exam", `${academicClass.id}:final:${term.id}`),
        ...common,
        name: `Demo End-of-Term Examination - ${academicClass.name}`,
        type: "FINAL" as const,
        description: "Synthetic demo examination record created by the SchoolOS seed script.",
        startDate: finalStart,
        endDate: new Date(Math.min(addDays(finalStart, 4).getTime(), demoTermEnd.getTime())),
      },
    ];
  });
  const examsInserted = await insertInBatches(
    "examinations",
    examRows,
    (data) => prisma.exam.createMany({ data, skipDuplicates: true }),
  );

  const classSubjectsForExam = new Map<string, typeof classSubjectRows>();
  for (const classSubject of classSubjectRows) {
    const list = classSubjectsForExam.get(classSubject.classId) ?? [];
    list.push(classSubject);
    classSubjectsForExam.set(classSubject.classId, list);
  }
  const examSubjectRows = examRows.flatMap((exam) => {
    const classId = exam.classId;
    if (!classId) return [];
    const subjects = classSubjectsForExam.get(classId) ?? [];
    return subjects.map((classSubject) => ({
      id: stableId("exam-subject", `${exam.id}:${classSubject.id}`),
      examId: exam.id,
      classSubjectId: classSubject.id,
      totalMarks: decimalText(demoExamMaximumMarks),
      passMark: decimalText(demoExamMaximumMarks * 0.4),
      ...(preflightExamComponent ? { gradingComponentId: preflightExamComponent.id } : {}),
      shuffleQuestions: false,
    }));
  });
  const examSubjectsInserted = await insertInBatches(
    "examination subject papers",
    examSubjectRows,
    (data) => prisma.examSubject.createMany({ data, skipDuplicates: true }),
  );

  // Older runs of this demo seed created these same exams as SCHEDULED. Return
  // only this seeder's deterministic, still-unpublished exams to DRAFT so the
  // normal draft-only question-authoring workflow remains valid.
  const demoExamIds = examRows.map((exam) => exam.id);
  if (demoExamIds.length > 0) {
    await prisma.exam.updateMany({
      where: {
        schoolId,
        id: { in: demoExamIds },
        publicationStatus: "UNPUBLISHED",
        status: { in: ["DRAFT", "SCHEDULED"] },
        isDeleted: false,
      },
      data: { status: "DRAFT" },
    });
  }

  console.log("[SEED] Building subject-specific examination questions...");
  const classSubjectById = new Map(classSubjectRows.map((row) => [row.id, row]));
  const questionBankKeyByPaperId = new Map<string, keyof typeof QUESTION_BANKS>();
  const unsupportedSubjects = new Set<string>();
  const questionRows = examSubjectRows.flatMap((paper) => {
    const classSubject = classSubjectById.get(paper.classSubjectId);
    if (!classSubject) return [];

    const bankKey = resolveQuestionBank(
      classSubject.subject.name,
      classSubject.subject.code,
    );
    if (!bankKey) {
      unsupportedSubjects.add(`${classSubject.subject.name} (${classSubject.subject.code})`);
      return [];
    }

    questionBankKeyByPaperId.set(paper.id, bankKey);
    return QUESTION_BANKS[bankKey].map((question, index) => ({
      id: stableId("exam-question", `${paper.id}:${index + 1}`),
      examSubjectId: paper.id,
      questionType: "MULTIPLE_CHOICE" as const,
      questionText: question.questionText,
      marks: decimalText(demoQuestionMarks),
      order: index + 1,
      correctOption: question.correctOption,
      explanation: `[DEMO QUESTION] ${question.explanation}`,
    }));
  });

  const examQuestionsInserted = await insertInBatches(
    "exam questions",
    questionRows,
    (data) => prisma.examQuestion.createMany({ data, skipDuplicates: true }),
  );

  const questionOptionRows = questionRows.flatMap((question) => {
    const bankKey = questionBankKeyByPaperId.get(question.examSubjectId);
    if (!bankKey) return [];
    const questionIndex = question.order - 1;
    const bankQuestion = QUESTION_BANKS[bankKey][questionIndex];
    if (!bankQuestion) return [];
    return bankQuestion.options.map((option) => ({
      id: stableId("exam-question-option", `${question.id}:${option.option}`),
      questionId: question.id,
      option: option.option,
      text: option.text,
    }));
  });

  const examQuestionOptionsInserted = await insertInBatches(
    "exam question options",
    questionOptionRows,
    (data) => prisma.examQuestionOption.createMany({ data, skipDuplicates: true }),
  );

  if (unsupportedSubjects.size > 0) {
    console.warn(
      "[SEED] No demo question bank was matched for these subjects; their papers were left without questions:",
      [...unsupportedSubjects],
    );
  }

  // Prepare a timetable configuration and one draft class-wide weekly schedule
  // per class. Existing class/section schedules are left untouched.
  console.log("[SEED] Preparing timetable configuration and weekly schedules...");
  let timetableConfiguration = await prisma.timetableConfiguration.findFirst({
    where: { schoolId, isActive: true, isDeleted: false },
    orderBy: { createdAt: "desc" },
    include: {
      periods: {
        where: { isActive: true, isDeleted: false },
        orderBy: { sequence: "asc" },
      },
      breaks: { where: { isDeleted: false } },
    },
  });

  if (!timetableConfiguration) {
    const configurationId = stableId("timetable-configuration", schoolId);
    await prisma.timetableConfiguration.upsert({
      where: { id: configurationId },
      update: { isDeleted: false, isActive: true },
      create: {
        id: configurationId,
        schoolId,
        name: "Sunrise Model Demo Timetable",
        mode: "MANUAL",
        startTime: "08:00",
        periodDurationMinutes: 40,
        numberOfPeriods: 8,
        workingDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"],
        isActive: true,
      },
    });
    timetableConfiguration = await prisma.timetableConfiguration.findUnique({
      where: { id: configurationId },
      include: {
        periods: { where: { isActive: true, isDeleted: false }, orderBy: { sequence: "asc" } },
        breaks: { where: { isDeleted: false } },
      },
    });
  }

  if (!timetableConfiguration) {
    throw new Error("Could not create or resolve a timetable configuration for Sunrise Model.");
  }

  if (timetableConfiguration.periods.length === 0) {
    const configurationId = timetableConfiguration.id;
    const periodCount = Math.max(1, Math.min(timetableConfiguration.numberOfPeriods ?? 8, 12));
    const duration = timetableConfiguration.periodDurationMinutes ?? 40;
    const [startHourText, startMinuteText] = timetableConfiguration.startTime.split(":");
    const parsedStart = Number(startHourText) * 60 + Number(startMinuteText);
    const startMinutes = Number.isFinite(parsedStart) ? parsedStart : 8 * 60;
    const periodRows = Array.from({ length: periodCount }, (_, index) => {
      const breakOffset = index >= 4 ? 30 : 0;
      const start = startMinutes + index * duration + breakOffset;
      const end = start + duration;
      const formatClock = (minutes: number) =>
        `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
      return {
        id: stableId("timetable-period", `${configurationId}:${index + 1}`),
        configurationId,
        name: `Period ${index + 1}`,
        startTime: formatClock(start),
        endTime: formatClock(end),
        sequence: index + 1,
        isActive: true,
      };
    });
    await insertInBatches(
      "timetable periods",
      periodRows,
      (data) => prisma.timetablePeriod.createMany({ data, skipDuplicates: true }),
    );

    if (periodCount >= 5 && timetableConfiguration.breaks.length === 0) {
      await prisma.timetableBreak.createMany({
        data: [{
          id: stableId("timetable-break", `${configurationId}:morning-break`),
          configurationId,
          name: "Morning Break",
          afterPeriod: 4,
          durationMinutes: 30,
          type: "BREAK",
        }],
        skipDuplicates: true,
      });
    }

    timetableConfiguration = await prisma.timetableConfiguration.findUnique({
      where: { id: configurationId },
      include: {
        periods: { where: { isActive: true, isDeleted: false }, orderBy: { sequence: "asc" } },
        breaks: { where: { isDeleted: false } },
      },
    });
    if (!timetableConfiguration) {
      throw new Error("Timetable configuration disappeared while its periods were being prepared.");
    }
    await prisma.timetablePeriod.updateMany({
      where: { configurationId, OR: [{ isDeleted: true }, { isActive: false }] },
      data: { isDeleted: false, isActive: true },
    });
    timetableConfiguration = await prisma.timetableConfiguration.findUnique({
      where: { id: configurationId },
      include: {
        periods: { where: { isActive: true, isDeleted: false }, orderBy: { sequence: "asc" } },
        breaks: { where: { isDeleted: false } },
      },
    });
  }

  if (!timetableConfiguration || timetableConfiguration.periods.length === 0) {
    throw new Error("No active timetable periods are available for Sunrise Model.");
  }

  const timetablePeriods = timetableConfiguration.periods.slice(0, 6);
  const workingDays = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"] as const;
  const timetableDays = workingDays.filter((day) => timetableConfiguration!.workingDays.includes(day));
  const daysToSeed = timetableDays.length > 0 ? timetableDays : [...workingDays];
  const existingTimetableSchedules = await prisma.timetableSchedule.findMany({
    where: {
      schoolId,
      academicSessionId: session.id,
      termId: term.id,
      classId: { in: classes.map((academicClass) => academicClass.id) },
      scope: { in: ["CLASS", "SECTION"] },
    },
    select: { id: true, classId: true, scope: true, status: true, isDeleted: true },
  });
  const scheduleRows: Array<{
    id: string;
    schoolId: string;
    academicSessionId: string;
    termId: string;
    scope: "CLASS";
    classId: string;
    sectionId: null;
    configurationId: string;
    name: string;
    version: number;
    status: "DRAFT";
  }> = [];
  const schedulesByClass = new Map<string, { id: string; status: string }>();
  for (const academicClass of classes) {
    const schedulesForClass = existingTimetableSchedules.filter((item) => item.classId === academicClass.id);
    const expectedId = stableId(
      "timetable-schedule",
      `${schoolId}:${session.id}:${term.id}:${academicClass.id}:${timetableConfiguration.id}`,
    );

    const existing = schedulesForClass.find((item) => !item.isDeleted && item.status !== "ARCHIVED");
    const demoSchedule = schedulesForClass.find((item) => item.id === expectedId);
    if (demoSchedule?.status === "ARCHIVED") {
      console.warn(`[SEED] Demo timetable for ${academicClass.name} was archived; left it archived.`);
      continue;
    }
    if (existing && existing.id !== expectedId) {
      console.warn(
        `[SEED] Existing ${existing.scope} timetable found for ${academicClass.name}; left it untouched.`,
      );
      continue;
    }

    if (demoSchedule?.isDeleted && !existing) {
      await prisma.timetableSchedule.updateMany({
        where: { id: expectedId, schoolId },
        data: { isDeleted: false },
      });
    }
    const reusableSchedule = existing ?? (demoSchedule ? { ...demoSchedule, isDeleted: false } : undefined);
    if (reusableSchedule && reusableSchedule.status !== "DRAFT") {
      console.warn(`[SEED] Existing timetable for ${academicClass.name} is ${reusableSchedule.status}; left it untouched.`);
      continue;
    }

    schedulesByClass.set(academicClass.id, { id: expectedId, status: "DRAFT" });
    if (!reusableSchedule) {
      scheduleRows.push({
        id: expectedId,
        schoolId,
        academicSessionId: session.id,
        termId: term.id,
        scope: "CLASS",
        classId: academicClass.id,
        sectionId: null,
        configurationId: timetableConfiguration.id,
        name: `Demo Weekly Timetable - ${academicClass.name}`,
        version: 1,
        status: "DRAFT",
      });
    }
  }

  const timetableSchedulesInserted = await insertInBatches(
    "timetable schedules",
    scheduleRows,
    (data) => prisma.timetableSchedule.createMany({ data, skipDuplicates: true }),
  );

  const timetableScheduleIds = [...new Set(
    [...schedulesByClass.values()].map((schedule) => schedule.id),
  )];
  const existingTimetableEntries = await prisma.timetableEntry.findMany({
    where: {
      schoolId,
      academicSessionId: session.id,
      OR: [{ termId: term.id }, { termId: null }],
      isActive: true,
      isDeleted: false,
      schedule: { is: { isDeleted: false, status: { in: ["DRAFT", "PUBLISHED"] } } },
    },
    select: { scheduleId: true, dayOfWeek: true, periodId: true, teacherId: true },
  });
  const seededScheduleIdSet = new Set(timetableScheduleIds);
  const occupiedTimetableSlots = new Set(
    existingTimetableEntries
      .filter((entry) => seededScheduleIdSet.has(entry.scheduleId))
      .map((entry) => `${entry.scheduleId}:${entry.dayOfWeek}:${entry.periodId}`),
  );
  // Never introduce a teacher double-booking, including against another active
  // timetable that was not created by this demo seeder.
  const occupiedTeacherSlots = new Set(
    existingTimetableEntries
      .filter((entry) => entry.teacherId !== null)
      .map((entry) => `${entry.teacherId}:${entry.dayOfWeek}:${entry.periodId}`),
  );
  let timetableTeacherSlotConflictsSkipped = 0;

  const timetableEntryRows = classes.flatMap((academicClass, classIndex) => {
    const schedule = schedulesByClass.get(academicClass.id);
    const scheduleSubjects = timetableSubjectsByClass.get(academicClass.id) ?? [];
    if (!schedule || scheduleSubjects.length === 0) return [];

    return daysToSeed.flatMap((day, dayIndex) =>
      timetablePeriods.flatMap((period, periodIndex) => {
        const slotKey = `${schedule.id}:${day}:${period.id}`;
        // Respect edits made in the application after the first seed run.
        if (occupiedTimetableSlots.has(slotKey)) return [];

        const subjectIndex = (dayIndex * timetablePeriods.length + periodIndex) % scheduleSubjects.length;
        const classSubject = scheduleSubjects[subjectIndex];
        const assignedTeacherId = classSubjectTeacherIds.get(classSubject.id)
          ?? classSubject.teacherId
          ?? teacherRows[(classIndex + subjectIndex) % teacherRows.length].id;
        const teacherSlotKey = `${assignedTeacherId}:${day}:${period.id}`;
        if (occupiedTeacherSlots.has(teacherSlotKey)) {
          timetableTeacherSlotConflictsSkipped += 1;
          return [];
        }
        occupiedTimetableSlots.add(slotKey);
        occupiedTeacherSlots.add(teacherSlotKey);
        return [{
          id: stableId("timetable-entry", `${schedule.id}:${day}:${period.id}`),
          scheduleId: schedule.id,
          schoolId,
          academicSessionId: session.id,
          termId: term.id,
          classSubjectId: classSubject.id,
          teacherId: assignedTeacherId,
          periodId: period.id,
          roomId: null,
          dayOfWeek: day,
          isActive: true,
        }];
      }),
    );
  });

  const timetableEntriesInserted = await insertInBatches(
    "timetable entries",
    timetableEntryRows,
    (data) => prisma.timetableEntry.createMany({ data, skipDuplicates: true }),
  );


  // ---------------------------------------------------------------------------
  // Grade configuration, marks, calculated results and report-card details.
  // ---------------------------------------------------------------------------
  console.log("[SEED] Preparing grading configuration and result data...");

  const gradingConfigurationInclude = {
    components: {
      where: { isDeleted: false },
      orderBy: { sequence: "asc" as const },
    },
    gradeBands: {
      where: { isDeleted: false },
      orderBy: { sequence: "asc" as const },
    },
  };

  const activeConfigurationWhere = {
    schoolId,
    academicSessionId: session.id,
    status: "ACTIVE" as const,
    isDeleted: false,
  };

  const activeTermConfigurations = await prisma.gradingConfiguration.findMany({
    where: { ...activeConfigurationWhere, termId: term.id },
    include: gradingConfigurationInclude,
    orderBy: { updatedAt: "desc" },
  });
  if (activeTermConfigurations.length > 1) {
    throw new Error(
      `${term.name} has more than one ACTIVE term-specific grading configuration. Resolve the duplicate active policies in SchoolOS before seeding.`,
    );
  }

  // If this term already contains records but has no active term-specific
  // policy, they may belong to a session-wide or archived configuration.
  // Do not create a new SECTION policy on top of those records.
  if (activeTermConfigurations.length === 0) {
    const [
      existingTermScore,
      existingTermSubjectResult,
      existingTermResult,
      existingTermPublicationBatch,
      existingPublishedAssessment,
      existingPublishedExamPaper,
    ] = await Promise.all([
      prisma.subjectComponentScore.findFirst({
        where: { schoolId, academicSessionId: session.id, termId: term.id, isDeleted: false },
        select: { id: true },
      }),
      prisma.subjectResult.findFirst({
        where: { schoolId, academicSessionId: session.id, termId: term.id, isDeleted: false },
        select: { id: true, status: true },
      }),
      prisma.termResult.findFirst({
        where: { schoolId, academicSessionId: session.id, termId: term.id, isDeleted: false },
        select: { id: true, status: true },
      }),
      prisma.resultPublicationBatch.findFirst({
        where: {
          schoolId,
          academicSessionId: session.id,
          termId: term.id,
          status: { in: ["SUBMITTED", "APPROVED", "PUBLISHED"] },
          isDeleted: false,
        },
        select: { id: true, status: true },
      }),
      prisma.assessment.findFirst({
        where: {
          schoolId,
          academicSessionId: session.id,
          termId: term.id,
          status: "PUBLISHED",
          isDeleted: false,
        },
        select: { id: true },
      }),
      prisma.examSubject.findFirst({
        where: {
          isDeleted: false,
          exam: {
            is: {
              schoolId,
              academicSessionId: session.id,
              termId: term.id,
              status: { in: ["CLOSED", "PUBLISHED"] },
              publicationStatus: "PUBLISHED",
              isDeleted: false,
            },
          },
        },
        select: { id: true },
      }),
    ]);
    if (
      existingTermScore ||
      existingTermSubjectResult ||
      existingTermResult ||
      existingTermPublicationBatch ||
      existingPublishedAssessment ||
      existingPublishedExamPaper
    ) {
      throw new Error(
        `${term.name} already contains scores, results or published assessment/examination sources but has no active term-specific grading configuration. The seeder stopped before creating a replacement policy. Review the historical configuration and use the guarded migration workflow first.`,
      );
    }
  }

  // Prisma findMany() array indexing is typed as a non-null element unless
  // noUncheckedIndexedAccess is enabled. Declare the nullable lifecycle
  // explicitly because an unused policy may be archived before replacement.
  type SeedGradingConfiguration = Prisma.GradingConfigurationGetPayload<{
    include: typeof gradingConfigurationInclude;
  }>;
  let gradingConfiguration: SeedGradingConfiguration | null =
    activeTermConfigurations[0] ?? null;
  let gradingConfigurationCreated = false;
  let previousActiveTermConfigurationId: string | null = null;

  // If either ranking policy differs from the required Third Term SECTION
  // policy and no marks/results depend on it, archive that configuration and
  // create a fresh term-specific version. Never replace a policy with data.
  const hasRequestedRankingPolicies = Boolean(
    gradingConfiguration &&
    gradingConfiguration.rankingScope === requestedTermRankingScope &&
    gradingConfiguration.subjectRankingScope === requestedSubjectRankingScope
  );
  if (gradingConfiguration && !hasRequestedRankingPolicies) {
    const [
      oldComponentScores,
      oldSubjectResults,
      oldTermResults,
      activePublicationBatch,
      oldAssessments,
      oldPublishedExamPapers,
    ] = await Promise.all([
      prisma.subjectComponentScore.findFirst({
        where: {
          schoolId,
          academicSessionId: session.id,
          termId: term.id,
          isDeleted: false,
        },
        select: { id: true },
      }),
      prisma.subjectResult.findFirst({
        where: { schoolId, academicSessionId: session.id, termId: term.id, isDeleted: false },
        select: { id: true, status: true },
      }),
      prisma.termResult.findFirst({
        where: { schoolId, academicSessionId: session.id, termId: term.id, isDeleted: false },
        select: { id: true, status: true },
      }),
      prisma.resultPublicationBatch.findFirst({
        where: {
          schoolId,
          academicSessionId: session.id,
          termId: term.id,
          status: { in: ["SUBMITTED", "APPROVED", "PUBLISHED"] },
          isDeleted: false,
        },
        select: { id: true, status: true },
      }),
      prisma.assessment.findFirst({
        where: {
          schoolId,
          academicSessionId: session.id,
          termId: term.id,
          status: "PUBLISHED",
          isDeleted: false,
        },
        select: { id: true },
      }),
      prisma.examSubject.findFirst({
        where: {
          isDeleted: false,
          exam: {
            is: {
              schoolId,
              academicSessionId: session.id,
              termId: term.id,
              status: { in: ["CLOSED", "PUBLISHED"] },
              publicationStatus: "PUBLISHED",
              isDeleted: false,
            },
          },
        },
        select: { id: true },
      }),
    ]);

    if (
      oldComponentScores ||
      oldSubjectResults ||
      oldTermResults ||
      activePublicationBatch ||
      oldAssessments ||
      oldPublishedExamPapers
    ) {
      throw new Error(
        `The active ${term.name} grading configuration (${gradingConfiguration.name}) uses term ranking ${gradingConfiguration.rankingScope} and subject ranking ${gradingConfiguration.subjectRankingScope}. It already has dependent scores, results, assessment/exam sources or a publication batch. The seeder will not replace a policy that has data. Use the guarded grading-configuration migration for eligible draft records, or create a clean Third Term test period.`,
      );
    }

    previousActiveTermConfigurationId = gradingConfiguration.id;
    console.warn(
      `[SEED] Archiving unused ${gradingConfiguration.rankingScope} configuration ${gradingConfiguration.name}; no score/result/source records depend on it.`,
    );
    gradingConfiguration = null;
  }

  // Never inherit a session-wide CLASS policy for this isolated test. A
  // term-specific SECTION version is created by copying the active settings
  // from the term/session policy already used elsewhere in the same session.
  if (!gradingConfiguration) {
    const sourceConfigurations = await prisma.gradingConfiguration.findMany({
      where: {
        schoolId,
        academicSessionId: session.id,
        status: { in: ["ACTIVE", "ARCHIVED"] },
        isDeleted: false,
      },
      include: gradingConfigurationInclude,
      orderBy: { updatedAt: "desc" },
    });
    const sourceConfiguration =
      (previousActiveTermConfigurationId
        ? preflightGradingConfiguration
        : undefined) ??
      preflightGradingConfiguration ??
      sourceConfigurations.find((item) => item.termId === null) ??
      sourceConfigurations.find((item) => item.termId !== term.id) ??
      null;

    if (sourceConfiguration) {
      const sourceComponents = [...sourceConfiguration.components].sort((a, b) => a.sequence - b.sequence);
      const sourceAssessmentCount = sourceComponents.filter((component) => component.type === "ASSESSMENT").length;
      const sourceExamCount = sourceComponents.filter((component) => component.type === "EXAM").length;
      const sourceWeightHundredths = sourceComponents.reduce(
        (total, component) => total + Math.round(Number(component.weight) * 100),
        0,
      );
      const sourceBands = [...sourceConfiguration.gradeBands].sort(
        (a, b) => Number(a.minimumScore) - Number(b.minimumScore),
      );
      let sourceNextMinimum = 0;
      let sourceBandsValid = sourceBands.length >= 2 && sourceBands.every((band) => band.isPassing !== null);
      for (const band of sourceBands) {
        const minimum = Math.round(Number(band.minimumScore) * 100);
        const maximum = Math.round(Number(band.maximumScore) * 100);
        if (minimum !== sourceNextMinimum || maximum < minimum) sourceBandsValid = false;
        sourceNextMinimum = maximum + 1;
      }
      if (
        sourceComponents.length !== 3 ||
        sourceAssessmentCount !== 2 ||
        sourceExamCount !== 1 ||
        sourceComponents[0]?.sequence !== 1 ||
        sourceComponents[1]?.sequence !== 2 ||
        sourceComponents[2]?.sequence !== 3 ||
        sourceWeightHundredths !== 10_000 ||
        sourceComponents.some((component) => Number(component.maximumMarks) <= 0) ||
        !sourceBandsValid ||
        sourceNextMinimum !== 10_001
      ) {
        throw new Error(
          `The source grading configuration ${sourceConfiguration.name} cannot be safely copied to ${term.name}. It must have CA 1, CA 2 and Examination, 100% total weight, positive maximum marks, a contiguous 0–100 grade scale and explicit pass/fail values. Fix it in SchoolOS or create the intended ${term.name} SECTION configuration manually.`,
        );
      }
    }

    const configurationId = stableId(
      "grading-configuration",
      `${schoolId}:${session.id}:${term.id}:sunrise-demo:term-${requestedTermRankingScope}:subject-${requestedSubjectRankingScope}:v1`,
    );
    const defaultEntryMode = process.env.SEED_DEFAULT_ENTRY_MODE?.trim().toUpperCase() || sourceConfiguration?.entryMode || "HYBRID";
    if (!["MANUAL", "HYBRID", "AUTOMATIC"].includes(defaultEntryMode)) {
      throw new Error("SEED_DEFAULT_ENTRY_MODE must be MANUAL, HYBRID or AUTOMATIC.");
    }

    const componentDefinitions = sourceConfiguration?.components.length
      ? sourceConfiguration.components.map((component) => ({
          id: stableId("grading-component", `${configurationId}:${component.sequence}:${component.type}`),
          name: component.name,
          type: component.type,
          maximumMarks: decimalText(Number(component.maximumMarks)),
          weight: decimalText(Number(component.weight)),
          sequence: component.sequence,
        }))
      : [
          { id: stableId("grading-component", `${configurationId}:ca-1`), name: "CA 1", type: "ASSESSMENT" as const, maximumMarks: "20.00", weight: "10.00", sequence: 1 },
          { id: stableId("grading-component", `${configurationId}:ca-2`), name: "CA 2", type: "ASSESSMENT" as const, maximumMarks: "20.00", weight: "10.00", sequence: 2 },
          { id: stableId("grading-component", `${configurationId}:examination`), name: "Examination", type: "EXAM" as const, maximumMarks: "100.00", weight: "80.00", sequence: 3 },
        ];

    const gradeBandDefinitions = sourceConfiguration?.gradeBands.length
      ? sourceConfiguration.gradeBands.map((band) => ({
          id: stableId("grade-band", `${configurationId}:${band.sequence}:${band.grade}`),
          minimumScore: decimalText(Number(band.minimumScore)),
          maximumScore: decimalText(Number(band.maximumScore)),
          grade: band.grade,
          remark: band.remark,
          isPassing: band.isPassing,
          sequence: band.sequence,
        }))
      : [
          { id: stableId("grade-band", `${configurationId}:F`), minimumScore: "0.00", maximumScore: "39.99", grade: "F", remark: "Needs significant improvement", isPassing: false, sequence: 1 },
          { id: stableId("grade-band", `${configurationId}:E`), minimumScore: "40.00", maximumScore: "44.99", grade: "E", remark: "Pass", isPassing: true, sequence: 2 },
          { id: stableId("grade-band", `${configurationId}:D`), minimumScore: "45.00", maximumScore: "49.99", grade: "D", remark: "Fair", isPassing: true, sequence: 3 },
          { id: stableId("grade-band", `${configurationId}:C`), minimumScore: "50.00", maximumScore: "59.99", grade: "C", remark: "Credit", isPassing: true, sequence: 4 },
          { id: stableId("grade-band", `${configurationId}:B`), minimumScore: "60.00", maximumScore: "69.99", grade: "B", remark: "Very good", isPassing: true, sequence: 5 },
          { id: stableId("grade-band", `${configurationId}:A`), minimumScore: "70.00", maximumScore: "100.00", grade: "A", remark: "Excellent", isPassing: true, sequence: 6 },
        ];

    gradingConfiguration = await prisma.gradingConfiguration.create({
      data: {
        id: configurationId,
        schoolId,
        academicSessionId: session.id,
        termId: term.id,
        name: `Sunrise Model - ${term.name} - Section Ranking`,
        status: "ACTIVE",
        entryMode: defaultEntryMode as "MANUAL" | "HYBRID" | "AUTOMATIC",
        rankingScope: requestedTermRankingScope,
        subjectRankingScope: requestedSubjectRankingScope,
        components: { create: componentDefinitions },
        gradeBands: { create: gradeBandDefinitions },
      },
      include: gradingConfigurationInclude,
    });
    gradingConfigurationCreated = true;
    console.log("[SEED] Created a term-specific grading configuration", {
      name: gradingConfiguration.name,
      copiedFrom: sourceConfiguration?.name ?? "built-in demo defaults",
      entryMode: gradingConfiguration.entryMode,
      termRankingScope: gradingConfiguration.rankingScope,
      subjectRankingScope: gradingConfiguration.subjectRankingScope,
      components: gradingConfiguration.components.length,
      gradeBands: gradingConfiguration.gradeBands.length,
    });
  }

  if (
    gradingConfiguration.rankingScope !== requestedTermRankingScope ||
    gradingConfiguration.subjectRankingScope !== requestedSubjectRankingScope
  ) {
    throw new Error(
      `The active ${term.name} configuration must use SECTION for both overall term ranking and subject ranking. Current settings: term=${gradingConfiguration.rankingScope}, subject=${gradingConfiguration.subjectRankingScope}.`,
    );
  }

  const gradingComponents = [...gradingConfiguration.components].sort(
    (a, b) => a.sequence - b.sequence,
  );
  const assessmentComponents = gradingComponents.filter((component) => component.type === "ASSESSMENT");
  const examinationComponents = gradingComponents.filter((component) => component.type === "EXAM");
  const weightHundredths = gradingComponents.reduce(
    (total, component) => total + Math.round(Number(component.weight) * 100),
    0,
  );

  if (
    gradingComponents.length !== 3 ||
    assessmentComponents.length !== 2 ||
    examinationComponents.length !== 1 ||
    gradingComponents[0]?.sequence !== 1 ||
    gradingComponents[1]?.sequence !== 2 ||
    gradingComponents[2]?.sequence !== 3 ||
    weightHundredths !== 10_000 ||
    gradingComponents.some((component) => Number(component.maximumMarks) <= 0)
  ) {
    throw new Error(
      "The active grading configuration must contain CA 1, CA 2 and Examination in sequences 1–3, with two ASSESSMENT components, one EXAM component, positive maximum marks and weights totalling exactly 100%. Review the active configuration before seeding results.",
    );
  }

  // Do not silently edit the school's active grading policy. The calculator
  // needs explicit pass/fail flags, so ask the owner to configure any missing
  // values in the UI rather than guessing the school's standard.
  const gradeBands = [...gradingConfiguration.gradeBands].sort(
    (a, b) => a.sequence - b.sequence,
  );
  if (gradeBands.length < 2 || gradeBands.some((band) => band.isPassing === null)) {
    throw new Error(
      "The active grading configuration needs at least two grade bands, each with an explicit pass/fail setting.",
    );
  }

  // Validate a contiguous 0–100 grade scale so every seeded mark is calculable.
  const gradeBandsByScore = [...gradeBands].sort(
    (a, b) => Number(a.minimumScore) - Number(b.minimumScore),
  );
  let nextMinimumHundredths = 0;
  for (const band of gradeBandsByScore) {
    const minimum = Math.round(Number(band.minimumScore) * 100);
    const maximum = Math.round(Number(band.maximumScore) * 100);
    if (minimum !== nextMinimumHundredths || maximum < minimum) {
      throw new Error(
        `The active grade scale has a gap or overlap at grade ${band.grade}. It must cover 0.00–100.00 contiguously.`,
      );
    }
    nextMinimumHundredths = maximum + 1;
  }
  if (nextMinimumHundredths !== 10_001) {
    throw new Error("The active grade scale must end at 100.00%.");
  }

  const existingForeignComponentScore = await prisma.subjectComponentScore.findFirst({
    where: {
      schoolId,
      academicSessionId: session.id,
      termId: term.id,
      isDeleted: false,
      gradingComponent: { is: { configurationId: { not: gradingConfiguration.id } } },
    },
    select: { id: true },
  });
  const existingForeignSubjectResult = await prisma.subjectResult.findFirst({
    where: {
      schoolId,
      academicSessionId: session.id,
      termId: term.id,
      isDeleted: false,
      OR: [
        { gradingConfigurationId: null },
        { gradingConfigurationId: { not: gradingConfiguration.id } },
      ],
    },
    select: { id: true, status: true },
  });
  const existingForeignTermResult = await prisma.termResult.findFirst({
    where: {
      schoolId,
      academicSessionId: session.id,
      termId: term.id,
      isDeleted: false,
      OR: [
        { gradingConfigurationId: null },
        { gradingConfigurationId: { not: gradingConfiguration.id } },
      ],
    },
    select: { id: true, status: true },
  });
  if (existingForeignComponentScore || existingForeignSubjectResult || existingForeignTermResult) {
    throw new Error(
      `Existing ${term.name} score or result records reference another grading configuration. The seeder will not mix configuration versions. Review the configuration migration preview in Results → Calculations before proceeding.`,
    );
  }

  const examComponent = examinationComponents[0]!;
  // Ensure both the draft question papers and the closed result-source papers
  // point to the same active grading examination component. This is important
  // when a configuration was created after the initial demo paper setup.
  const examComponentMaximumMarks = Number(examComponent.maximumMarks);
  const draftExamPaperLink = await prisma.examSubject.updateMany({
    where: {
      examId: { in: examRows.map((exam) => exam.id) },
      classSubjectId: { in: classSubjectRows.map((item) => item.id) },
      isDeleted: false,
    },
    data: {
      gradingComponentId: examComponent.id,
      totalMarks: decimalText(examComponentMaximumMarks),
      passMark: decimalText(examComponentMaximumMarks * 0.4),
    },
  });
  const nowForResults = new Date();

  // Read the actual persisted current-term enrollments. This also handles a
  // prior partial seed where createMany skipped an already-existing enrollment.
  const persistedEnrollments = await prisma.enrollment.findMany({
    where: {
      academicSessionId: session.id,
      studentId: { in: studentRows.map((student) => student.id) },
      classId: { in: classes.map((item) => item.id) },
      OR: [{ termId: term.id }, { termId: null }],
      isDeleted: false,
      status: "ACTIVE",
      student: {
        schoolId,
        isDeleted: false,
        status: "ACTIVE",
      },
    },
    select: {
      studentId: true,
      classId: true,
      sectionId: true,
      programId: true,
      termId: true,
    },
  });

  const selectedEnrollmentByStudent = new Map<
    string,
    (typeof persistedEnrollments)[number]
  >();
  for (const enrollment of persistedEnrollments) {
    const current = selectedEnrollmentByStudent.get(enrollment.studentId);
    if (!current || (current.termId === null && enrollment.termId === term.id)) {
      selectedEnrollmentByStudent.set(enrollment.studentId, enrollment);
    }
  }
  const activeTermEnrollments = [...selectedEnrollmentByStudent.values()];
  if (activeTermEnrollments.length === 0) {
    throw new Error("No active Sunrise Model student enrollments were found for the selected term.");
  }
  if (
    requestedTermRankingScope === "SECTION" ||
    requestedSubjectRankingScope === "SECTION"
  ) {
    const enrollmentsWithoutSection = activeTermEnrollments.filter((enrollment) => !enrollment.sectionId);
    if (enrollmentsWithoutSection.length > 0) {
      throw new Error(
        `${enrollmentsWithoutSection.length} active Third Term enrollment(s) have no section. Section-based subject and overall rankings cannot be calculated safely until every student is assigned to a section.`,
      );
    }
  }

  const studentSequenceById = new Map(
    studentRows.map((student, index) => [student.id, index + 1]),
  );
  const enrollmentsByClass = new Map<string, typeof activeTermEnrollments>();
  for (const enrollment of activeTermEnrollments) {
    const bucket = enrollmentsByClass.get(enrollment.classId) ?? [];
    bucket.push(enrollment);
    enrollmentsByClass.set(enrollment.classId, bucket);
  }

  function eligibleEnrollmentsForSubject(classSubject: (typeof classSubjectRows)[number]) {
    return (enrollmentsByClass.get(classSubject.classId) ?? []).filter((enrollment) => {
      if (classSubject.programId !== null) {
        return enrollment.programId === classSubject.programId;
      }
      // A programme-specific mapping takes precedence over a shared/general
      // mapping for that programme. This prevents a student from receiving the
      // same subject twice in their calculated term result.
      const hasProgramSpecificOverride = enrollment.programId !== null && classSubjectRows.some(
        (candidate) =>
          candidate.classId === classSubject.classId &&
          candidate.subject.code === classSubject.subject.code &&
          candidate.programId === enrollment.programId,
      );
      return !hasProgramSpecificOverride;
    });
  }

  function eligibleClassSubjectsForEnrollment(enrollment: (typeof activeTermEnrollments)[number]) {
    const mappings = classSubjectRows.filter((classSubject) => classSubject.classId === enrollment.classId);
    const programSpecificCodes = new Set(
      mappings
        .filter((classSubject) => classSubject.programId !== null && classSubject.programId === enrollment.programId)
        .map((classSubject) => classSubject.subject.code),
    );
    return mappings.filter((classSubject) =>
      classSubject.programId === enrollment.programId && classSubject.programId !== null
        ? true
        : classSubject.programId === null && !programSpecificCodes.has(classSubject.subject.code),
    );
  }

  // Two published continuous-assessment sources per class subject. In HYBRID
  // mode teachers still enter these two components manually in the result
  // entry sheet; AUTOMATIC mode can synchronize them from the published rows.
  const assessmentRows = classSubjectRows.flatMap((classSubject) =>
    assessmentComponents.map((component) => ({
      id: stableId(
        "demo-assessment",
        `${schoolId}:${session.id}:${term.id}:${classSubject.id}:${component.id}`,
      ),
      schoolId,
      academicSessionId: session.id,
      termId: term.id,
      classSubjectId: classSubject.id,
      name: `Demo ${component.name} - ${classSubject.subject.name} (${classSubject.classId.slice(0, 6)})`,
      type: "CONTINUOUS_ASSESSMENT" as const,
      totalMarks: decimalText(Number(component.maximumMarks)),
      status: "PUBLISHED" as const,
      gradingComponentId: component.id,
    })),
  );
  const assessmentsInserted = await insertInBatches(
    "published assessment sources",
    assessmentRows,
    (data) => prisma.assessment.createMany({ data, skipDuplicates: true }),
  );

  const assessmentScoreRows = assessmentRows.flatMap((assessment) => {
    const classSubject = classSubjectById.get(assessment.classSubjectId);
    if (!classSubject) return [];
    const component = gradingComponents.find((item) => item.id === assessment.gradingComponentId)!;
    const classSubjectSequence = classSubjectRows.findIndex((item) => item.id === classSubject.id) + 1;
    return eligibleEnrollmentsForSubject(classSubject).map((enrollment) => {
      const studentSequence = studentSequenceById.get(enrollment.studentId) ?? 1;
      const percent = percentageForDemo(studentSequence, classSubjectSequence, component.sequence);
      const score = round2(Number(assessment.totalMarks) * percent / 100);
      return {
        id: stableId("demo-assessment-score", `${assessment.id}:${enrollment.studentId}`),
        assessmentId: assessment.id,
        studentId: enrollment.studentId,
        score: decimalText(score),
        feedback: "[DEMO] Synthetic assessment mark for grading and report-card testing.",
      };
    });
  });
  const assessmentScoresInserted = await insertInBatches(
    "assessment scores",
    assessmentScoreRows,
    (data) => prisma.assessmentScore.createMany({ data, skipDuplicates: true }),
  );

  // One closed/published class-wide exam per class provides a valid automatic
  // examination source for HYBRID/AUTOMATIC result synchronization. It is
  // separate from the DRAFT midterm/final exams, whose question banks remain
  // available for testing exam authoring and publication.
  const resultSourceExamStart = addDays(demoTermStart, Math.max(1, Math.floor(demoTermSpanDays * 0.78)));
  const resultSourceExamEnd = new Date(Math.min(
    addDays(resultSourceExamStart, 1).getTime(),
    demoTermEnd.getTime(),
  ));
  const examSourceRows = classes.map((academicClass) => ({
    id: stableId("demo-result-exam", `${schoolId}:${session.id}:${term.id}:${academicClass.id}`),
    schoolId,
    academicSessionId: session.id,
    termId: term.id,
    name: `Demo Completed Examination Results - ${academicClass.name}`,
    type: "FINAL" as const,
    status: "CLOSED" as const,
    publicationStatus: "PUBLISHED" as const,
    description: "[DEMO] Closed examination with synthetic marks for result-entry synchronization.",
    startDate: resultSourceExamStart,
    endDate: resultSourceExamEnd,
    durationMinutes: 120,
    createdById: markedByUserId,
    classId: academicClass.id,
    sectionId: null,
  }));
  const resultExamsInserted = await insertInBatches(
    "closed and published result-source exams",
    examSourceRows,
    (data) => prisma.exam.createMany({ data, skipDuplicates: true }),
  );

  const resultExamIdByClass = new Map(
    examSourceRows.map((exam) => [exam.classId, exam.id]),
  );
  const examSourcePaperRows = classSubjectRows.flatMap((classSubject) => {
    const examId = resultExamIdByClass.get(classSubject.classId);
    if (!examId) return [];
    const totalMarks = Number(examComponent.maximumMarks);
    return [{
      id: stableId("demo-result-exam-subject", `${examId}:${classSubject.id}`),
      examId,
      classSubjectId: classSubject.id,
      sectionId: null,
      gradingComponentId: examComponent.id,
      totalMarks: decimalText(totalMarks),
      passMark: decimalText(totalMarks * 0.4),
      publicationStatus: "PUBLISHED" as const,
      shuffleQuestions: false,
    }];
  });
  const resultExamPapersInserted = await insertInBatches(
    "published examination subject sources",
    examSourcePaperRows,
    (data) => prisma.examSubject.createMany({ data, skipDuplicates: true }),
  );
  if (examSourceRows.length > 0 && examSourcePaperRows.length > 0) {
    await prisma.examSubject.updateMany({
      where: {
        examId: { in: examSourceRows.map((exam) => exam.id) },
        classSubjectId: { in: classSubjectRows.map((item) => item.id) },
        isDeleted: false,
      },
      data: {
        gradingComponentId: examComponent.id,
        totalMarks: decimalText(examComponentMaximumMarks),
        passMark: decimalText(examComponentMaximumMarks * 0.4),
      },
    });
  }

  const resultExamPaperByClassSubject = new Map(
    examSourcePaperRows.map((paper) => [paper.classSubjectId, paper]),
  );
  const resultItemRows = classSubjectRows.flatMap((classSubject) => {
    const paper = resultExamPaperByClassSubject.get(classSubject.id);
    if (!paper) return [];
    const classSubjectSequence = classSubjectRows.findIndex((item) => item.id === classSubject.id) + 1;
    const totalMarks = Number(examComponent.maximumMarks);
    return eligibleEnrollmentsForSubject(classSubject).map((enrollment) => {
      const studentSequence = studentSequenceById.get(enrollment.studentId) ?? 1;
      const percent = percentageForDemo(studentSequence, classSubjectSequence, examComponent.sequence);
      const score = round2(totalMarks * percent / 100);
      const band = findDemoGradeBand(percent, gradeBands);
      return {
        id: stableId("demo-exam-result-item", `${paper.id}:${enrollment.studentId}`),
        studentId: enrollment.studentId,
        examSubjectId: paper.id,
        attemptId: null,
        score: decimalText(score),
        totalMarks: decimalText(totalMarks),
        percentage: decimalText((score / totalMarks) * 100),
        grade: band.grade,
        remark: `[DEMO] ${band.remark}`,
      };
    });
  });
  const resultItemsInserted = await insertInBatches(
    "examination result items",
    resultItemRows,
    (data) => prisma.resultItem.createMany({ data, skipDuplicates: true }),
  );

  // Build immutable component-score snapshots. HYBRID: CA marks are manual and
  // exam marks are automatic. AUTOMATIC: all three are automatic. MANUAL: all
  // three are manual. Source references point back to the synthetic source rows.
  const assessmentIdByClassSubjectComponent = new Map(
    assessmentRows.map((assessment) => [
      `${assessment.classSubjectId}:${assessment.gradingComponentId}`,
      assessment.id,
    ]),
  );
  const assessmentScoreValueById = new Map(
    assessmentScoreRows.map((score) => [
      `${score.assessmentId}:${score.studentId}`,
      Number(score.score),
    ]),
  );
  const resultItemIdByPaperStudent = new Map(
    resultItemRows.map((item) => [
      `${item.examSubjectId}:${item.studentId}`,
      item.id,
    ]),
  );
  const componentScoreRows = classSubjectRows.flatMap((classSubject) => {
    const subjectSequence = classSubjectRows.findIndex((item) => item.id === classSubject.id) + 1;
    return eligibleEnrollmentsForSubject(classSubject).flatMap((enrollment) => {
      const studentSequence = studentSequenceById.get(enrollment.studentId) ?? 1;
      return gradingComponents.map((component) => {
        const expectedSource =
          gradingConfiguration!.entryMode === "MANUAL" ||
          (gradingConfiguration!.entryMode === "HYBRID" && component.type === "ASSESSMENT")
            ? "MANUAL" as const
            : "AUTOMATIC" as const;
        let score: number;
        const references: Array<Record<string, string | number>> = [];

        if (component.type === "ASSESSMENT") {
          const assessmentId = assessmentIdByClassSubjectComponent.get(`${classSubject.id}:${component.id}`);
          if (!assessmentId) {
            throw new Error(`Missing demo assessment source for ${classSubject.subject.name} / ${component.name}.`);
          }
          const sourceScore = assessmentScoreValueById.get(`${assessmentId}:${enrollment.studentId}`);
          if (sourceScore === undefined) {
            throw new Error(`Missing demo assessment score for student ${enrollment.studentId} / ${classSubject.subject.name}.`);
          }
          score = sourceScore;
          if (expectedSource === "AUTOMATIC") {
            references.push({
              kind: "ASSESSMENT",
              assessmentId,
              assessmentName: `Demo ${component.name} - ${classSubject.subject.name}`,
              score: sourceScore,
              maximumMarks: Number(component.maximumMarks),
            });
          }
        } else {
          const paper = resultExamPaperByClassSubject.get(classSubject.id);
          if (!paper) {
            throw new Error(`Missing demo examination paper for ${classSubject.subject.name}.`);
          }
          const paperTotal = Number(examComponent.maximumMarks);
          const percent = percentageForDemo(studentSequence, subjectSequence, component.sequence);
          score = round2(paperTotal * percent / 100);
          if (expectedSource === "AUTOMATIC") {
            const resultItemId = resultItemIdByPaperStudent.get(`${paper.id}:${enrollment.studentId}`);
            if (!resultItemId) {
              throw new Error(`Missing demo examination result for student ${enrollment.studentId} / ${classSubject.subject.name}.`);
            }
            references.push({
              kind: "EXAM",
              examId: paper.examId,
              examName: `Demo Completed Examination Results - ${classSubject.classId.slice(0, 6)}`,
              examSubjectId: paper.id,
              resultItemId,
              score,
              maximumMarks: paperTotal,
            });
          }
        }

        const maximumMarks = Number(component.maximumMarks);
        const percentage = round2((score / maximumMarks) * 100);
        const contribution = round2((percentage * Number(component.weight)) / 100);
        return {
          id: stableId(
            "demo-component-score",
            `${schoolId}:${enrollment.studentId}:${session.id}:${term.id}:${classSubject.id}:${component.id}`,
          ),
          schoolId,
          studentId: enrollment.studentId,
          academicSessionId: session.id,
          termId: term.id,
          classSubjectId: classSubject.id,
          gradingComponentId: component.id,
          componentName: component.name,
          score: decimalText(score),
          maximumMarks: decimalText(maximumMarks),
          weight: decimalText(Number(component.weight)),
          percentage: decimalText(percentage),
          contribution: decimalText(contribution),
          source: expectedSource,
          ...(expectedSource === "MANUAL"
            ? { enteredById: markedByUserId }
            : {
                enteredById: null,
                sourceReferences: references as unknown as Prisma.InputJsonValue,
                syncedAt: nowForResults,
              }),
        };
      });
    });
  });
  const componentScoresInserted = await insertInBatches(
    "subject component scores",
    componentScoreRows,
    (data) => prisma.subjectComponentScore.createMany({ data, skipDuplicates: true }),
  );

  // Calculate draft SubjectResult rows with the same weighted calculation and
  // competition ranking rules used by SchoolOS. Subject ranking is grouped by
  // section and programme when subjectRankingScope is SECTION.
  const subjectResultRows: Array<{
    id: string;
    schoolId: string;
    studentId: string;
    academicSessionId: string;
    termId: string;
    classSubjectId: string;
    position: number;
    assessmentPercentage: string;
    assessmentContribution: string;
    examPercentage: string;
    examContribution: string;
    finalPercentage: string;
    grade: string;
    remark: string;
    status: "DRAFT";
    gradingConfigurationId: string;
  }> = [];
  let incompleteSubjectResultStudents = 0;

  for (const classSubject of classSubjectRows) {
    const eligible = eligibleEnrollmentsForSubject(classSubject);
    if (eligible.length === 0) continue;
    const scores = await prisma.subjectComponentScore.findMany({
      where: {
        schoolId,
        academicSessionId: session.id,
        termId: term.id,
        classSubjectId: classSubject.id,
        studentId: { in: eligible.map((item) => item.studentId) },
        gradingComponentId: { in: gradingComponents.map((item) => item.id) },
        isDeleted: false,
      },
      select: {
        id: true,
        studentId: true,
        gradingComponentId: true,
        score: true,
        maximumMarks: true,
        weight: true,
        source: true,
      },
    });

    const scoreMapByStudent = new Map<string, Map<string, (typeof scores)[number]>>();
    for (const score of scores) {
      const map = scoreMapByStudent.get(score.studentId) ?? new Map();
      map.set(score.gradingComponentId, score);
      scoreMapByStudent.set(score.studentId, map);
    }

    const calculatedRows: Array<{
      id: string;
      studentId: string;
      assessmentPercentage: number;
      assessmentContribution: number;
      examPercentage: number;
      examContribution: number;
      finalPercentage: number;
      grade: string;
      remark: string;
    }> = [];

    for (const enrollment of eligible) {
      const savedByComponent = scoreMapByStudent.get(enrollment.studentId) ?? new Map();
      const savedScores = gradingComponents.map((component) => savedByComponent.get(component.id));
      if (savedScores.some((saved) => !saved)) {
        incompleteSubjectResultStudents += 1;
        continue;
      }

      let assessmentWeight = 0;
      let assessmentContribution = 0;
      let examPercentage = 0;
      let examContribution = 0;
      let finalContribution = 0;
      let sourceMismatch = false;

      for (const [index, component] of gradingComponents.entries()) {
        const saved = savedScores[index]!;
        const expectedSource =
          gradingConfiguration.entryMode === "MANUAL" ||
          (gradingConfiguration.entryMode === "HYBRID" && component.type === "ASSESSMENT")
            ? "MANUAL"
            : "AUTOMATIC";
        if (
          saved.source !== expectedSource ||
          Math.round(Number(saved.maximumMarks) * 100) !== Math.round(Number(component.maximumMarks) * 100) ||
          Math.round(Number(saved.weight) * 100) !== Math.round(Number(component.weight) * 100)
        ) {
          sourceMismatch = true;
          break;
        }
        const percentage = (Number(saved.score) / Number(saved.maximumMarks)) * 100;
        const contribution = (percentage * Number(saved.weight)) / 100;
        finalContribution += contribution;
        if (component.type === "ASSESSMENT") {
          assessmentWeight += Number(saved.weight);
          assessmentContribution += contribution;
        } else {
          examPercentage = percentage;
          examContribution = contribution;
        }
      }
      if (sourceMismatch || assessmentWeight <= 0) {
        incompleteSubjectResultStudents += 1;
        continue;
      }

      const finalPercentage = round2(finalContribution);
      const gradeBand = findDemoGradeBand(finalPercentage, gradeBands);
      calculatedRows.push({
        id: stableId("demo-subject-result", `${schoolId}:${enrollment.studentId}:${session.id}:${term.id}:${classSubject.id}`),
        studentId: enrollment.studentId,
        assessmentPercentage: round2((assessmentContribution / assessmentWeight) * 100),
        assessmentContribution: round2(assessmentContribution),
        examPercentage: round2(examPercentage),
        examContribution: round2(examContribution),
        finalPercentage,
        grade: gradeBand.grade,
        remark: gradeBand.remark,
      });
    }

    // Each class-subject mapping can contain students from multiple sections.
    // Rank those students independently within their own section, while keeping
    // programme cohorts isolated just as the live SchoolOS calculator does.
    const enrollmentByStudentId = new Map(
      eligible.map((enrollment) => [enrollment.studentId, enrollment]),
    );
    const subjectRankingGroups = new Map<string, typeof calculatedRows>();
    for (const row of calculatedRows) {
      const enrollment = enrollmentByStudentId.get(row.studentId);
      if (!enrollment) continue;
      const programKey = enrollment.programId ?? "NO_PROGRAM";
      const scopeKey = gradingConfiguration.subjectRankingScope === "SECTION"
        ? `${enrollment.classId}:${enrollment.sectionId}:${programKey}`
        : `${enrollment.classId}:${programKey}`;
      const group = subjectRankingGroups.get(scopeKey) ?? [];
      group.push(row);
      subjectRankingGroups.set(scopeKey, group);
    }
    const subjectPositions = new Map<string, number>();
    for (const group of subjectRankingGroups.values()) {
      const ranks = competitionRanks(
        group.map((row) => ({ id: row.id, score: row.finalPercentage })),
      );
      for (const [id, position] of ranks) subjectPositions.set(id, position);
    }
    for (const row of calculatedRows) {
      subjectResultRows.push({
        id: row.id,
        schoolId,
        studentId: row.studentId,
        academicSessionId: session.id,
        termId: term.id,
        classSubjectId: classSubject.id,
        position: subjectPositions.get(row.id) ?? 0,
        assessmentPercentage: decimalText(row.assessmentPercentage),
        assessmentContribution: decimalText(row.assessmentContribution),
        examPercentage: decimalText(row.examPercentage),
        examContribution: decimalText(row.examContribution),
        finalPercentage: decimalText(row.finalPercentage),
        grade: row.grade,
        remark: row.remark,
        status: "DRAFT",
        gradingConfigurationId: gradingConfiguration.id,
      });
    }
  }

  const subjectResultsInserted = await insertInBatches(
    "draft subject results",
    subjectResultRows,
    (data) => prisma.subjectResult.createMany({ data, skipDuplicates: true }),
  );

  // Aggregate draft term results. SECTION ranks within each section; programme
  // cohorts remain isolated. This is the overall/best-student position for the term.
  const persistedSubjectResults = await prisma.subjectResult.findMany({
    where: {
      schoolId,
      academicSessionId: session.id,
      termId: term.id,
      classSubjectId: { in: classSubjectRows.map((item) => item.id) },
      studentId: { in: activeTermEnrollments.map((item) => item.studentId) },
      isDeleted: false,
    },
    select: {
      id: true,
      studentId: true,
      classSubjectId: true,
      finalPercentage: true,
      gradingConfigurationId: true,
    },
  });
  const subjectResultByStudent = new Map<string, Map<string, (typeof persistedSubjectResults)[number]>>();
  for (const result of persistedSubjectResults) {
    const map = subjectResultByStudent.get(result.studentId) ?? new Map();
    map.set(result.classSubjectId, result);
    subjectResultByStudent.set(result.studentId, map);
  }

  const termCandidates: Array<{
    id: string;
    studentId: string;
    classId: string;
    sectionId: string;
    programId: string | null;
    totalScore: number;
    averageScore: number;
    totalSubjects: number;
    passedSubjects: number;
    failedSubjects: number;
    grade: string;
    remark: string;
  }> = [];
  let incompleteTermResultStudents = 0;

  for (const enrollment of activeTermEnrollments) {
    const eligibleSubjects = eligibleClassSubjectsForEnrollment(enrollment);
    const studentResults = subjectResultByStudent.get(enrollment.studentId) ?? new Map();
    const includedScores: Array<{ finalPercentage: number; isPassing: boolean }> = [];
    let missingCompulsory = false;

    for (const classSubject of eligibleSubjects) {
      const result = studentResults.get(classSubject.id);
      if (!result || result.gradingConfigurationId !== gradingConfiguration.id) {
        if (classSubject.isCompulsory) missingCompulsory = true;
        continue;
      }
      const band = findDemoGradeBand(Number(result.finalPercentage), gradeBands);
      includedScores.push({
        finalPercentage: Number(result.finalPercentage),
        isPassing: band.isPassing === true,
      });
    }

    if (missingCompulsory || includedScores.length === 0) {
      incompleteTermResultStudents += 1;
      continue;
    }

    const totalScore = round2(includedScores.reduce((sum, item) => sum + item.finalPercentage, 0));
    const averageScore = round2(totalScore / includedScores.length);
    const overallBand = findDemoGradeBand(averageScore, gradeBands);
    const id = stableId("demo-term-result", `${schoolId}:${enrollment.studentId}:${session.id}:${term.id}`);
    termCandidates.push({
      id,
      studentId: enrollment.studentId,
      classId: enrollment.classId,
      sectionId: enrollment.sectionId,
      programId: enrollment.programId,
      totalScore,
      averageScore,
      totalSubjects: includedScores.length,
      passedSubjects: includedScores.filter((item) => item.isPassing).length,
      failedSubjects: includedScores.filter((item) => !item.isPassing).length,
      grade: overallBand.grade,
      remark: overallBand.remark,
    });
  }

  const rankingGroups = new Map<string, typeof termCandidates>();
  for (const candidate of termCandidates) {
    const programKey = candidate.programId ?? "NO_PROGRAM";
    const scopeKey = gradingConfiguration.rankingScope === "SECTION"
      ? `${candidate.classId}:${candidate.sectionId}:${programKey}`
      : `${candidate.classId}:${programKey}`;
    const bucket = rankingGroups.get(scopeKey) ?? [];
    bucket.push(candidate);
    rankingGroups.set(scopeKey, bucket);
  }

  const termResultRows = [...rankingGroups.values()].flatMap((group) => {
    const ranks = competitionRanks(group.map((row) => ({ id: row.id, score: row.averageScore })));
    return group.map((row) => ({
      id: row.id,
      schoolId,
      studentId: row.studentId,
      academicSessionId: session.id,
      termId: term.id,
      totalScore: decimalText(row.totalScore),
      averageScore: decimalText(row.averageScore),
      totalSubjects: row.totalSubjects,
      passedSubjects: row.passedSubjects,
      failedSubjects: row.failedSubjects,
      grade: row.grade,
      remark: row.remark,
      status: "DRAFT" as const,
      position: ranks.get(row.id) ?? 0,
      classId: row.classId,
      sectionId: row.sectionId,
      programId: row.programId,
      gradingConfigurationId: gradingConfiguration!.id,
    }));
  });

  const termResultsInserted = await insertInBatches(
    "draft term results",
    termResultRows,
    (data) => prisma.termResult.createMany({ data, skipDuplicates: true }),
  );

  const termResultStudentIds = new Set(termResultRows.map((row) => row.studentId));
  const nextTermBegins = addDays(term.endDate ?? nowForResults, 14);
  const reportCardDetailsRows = activeTermEnrollments
    .filter((enrollment) => termResultStudentIds.has(enrollment.studentId))
    .map((enrollment) => {
      const studentSequence = studentSequenceById.get(enrollment.studentId) ?? 1;
      const teacherRemarks = [
        "Shows steady improvement and participates actively in class. Continued practice will strengthen confidence.",
        "Demonstrates good understanding of the topics covered. Maintain consistency and complete assignments promptly.",
        "Is making progress and responds well to guidance. Regular revision will help improve performance.",
        "Works well with others and shows a positive attitude toward learning. Keep building on this progress.",
      ];
      return {
        id: stableId("demo-report-card-details", `${schoolId}:${enrollment.studentId}:${session.id}:${term.id}`),
        schoolId,
        studentId: enrollment.studentId,
        academicSessionId: session.id,
        termId: term.id,
        classId: enrollment.classId,
        sectionId: enrollment.sectionId,
        teacherRemark: `[DEMO] ${teacherRemarks[studentSequence % teacherRemarks.length]}`,
        principalRemark: "[DEMO] Congratulations on completing the term. Continue to work hard and aim for excellent performance.",
        affectiveRatings: {
          punctuality: 3 + (studentSequence % 3),
          neatness: 3 + ((studentSequence + 1) % 3),
          cooperation: 3 + ((studentSequence + 2) % 3),
        } as Prisma.InputJsonValue,
        psychomotorRatings: {
          handwriting: 3 + (studentSequence % 3),
          sports: 3 + ((studentSequence + 1) % 3),
          drawing: 3 + ((studentSequence + 2) % 3),
        } as Prisma.InputJsonValue,
        nextTermBegins,
        status: "DRAFT" as const,
        createdById: markedByUserId,
        updatedById: markedByUserId,
      };
    });

  const reportCardDetailsInserted = await insertInBatches(
    "draft report-card remarks and ratings",
    reportCardDetailsRows,
    (data) => prisma.termReportCardDetails.createMany({ data, skipDuplicates: true }),
  );

  console.log("[SEED] Grading and report-card preparation completed", {
    gradingConfigurationId: gradingConfiguration.id,
    gradingConfigurationCreated,
    gradingEntryMode: gradingConfiguration.entryMode,
    termRankingScope: gradingConfiguration.rankingScope,
    subjectRankingScope: gradingConfiguration.subjectRankingScope,
    requestedTermRankingScope,
    requestedSubjectRankingScope,
    configurationVersion: gradingConfigurationCreated ? "created-for-term" : "reused-active-term-version",
    gradingComponents: gradingComponents.map((component) => ({
      name: component.name,
      type: component.type,
      maximumMarks: Number(component.maximumMarks),
      weight: Number(component.weight),
    })),
    assessmentsInserted,
    assessmentScoresInserted,
    resultExamsInserted,
    resultExamPapersInserted,
    resultItemsInserted,
    componentScoresInserted,
    subjectResultsInserted,
    termResultsInserted,
    reportCardDetailsInserted,
    incompleteSubjectResultStudents,
    incompleteTermResultStudents,
    reportCardPublicationNote: "SubjectResult and TermResult are deliberately DRAFT. Publish them through the SchoolOS workflow before official report-card retrieval.",
  });

  console.log("\n[SEED] SchoolOS Sunrise Model end-to-end demo data seed completed", {
    school: school.name,
    template: academicTemplate.name,
    templateId: academicTemplate.id,
    templateLevels: academicTemplate.levels.length,
    templateClasses: templateClassDefinitions.length,
    templateSections: sections.length,
    templateProgrammes: academicTemplate.programs.length,
    templateSubjects: academicTemplate.subjects.length,
    templateSubjectMappings: templateMappingDefinitions.length,
    programsInserted,
    programClassesInserted,
    programLevelsInserted,
    session: session.name,
    term: term.name,
    termSequence: term.sequence,
    termRankingScope: gradingConfiguration.rankingScope,
    subjectRankingScope: gradingConfiguration.subjectRankingScope,
    requestedStudents: studentCount,
    studentsInserted: studentInserted,
    subjectsInserted,
    classSubjectMappingsInserted,
    enrolmentsInserted: enrollmentInserted,
    enrolmentsReconciled: enrollmentsReconciled,
    attendanceDaysRequestedPerSection: attendanceDays,
    attendanceSessionsInserted,
    attendanceRecordsInserted,
    attendanceRecordsPrepared: attendanceRecordRows.length,
    requestedParents: parentCount,
    parentsInserted,
    parentStudentLinksInserted: studentParentInserted,
    requestedTeachers: teacherCount,
    teachersInserted,
    classTeacherAssignmentsInserted: classAssignmentsInserted,
    subjectTeacherAssignmentsInserted: subjectAssignmentsInserted,
    examsInserted,
    examSubjectPapersInserted: examSubjectsInserted,
    draftExamPapersLinkedToGrading: draftExamPaperLink.count,
    examQuestionsInserted,
    examQuestionOptionsInserted,
    timetableConfigurationId: timetableConfiguration.id,
    timetablePeriodsAvailable: timetableConfiguration.periods.length,
    timetableSchedulesInserted,
    timetableEntriesInserted,
    timetableTeacherSlotConflictsSkipped,
    gradingAndReportCardSeeded: true,
    unsupportedQuestionBankSubjects: [...unsupportedSubjects],
  });
}

main()
  .catch((error: unknown) => {
    console.error("[SEED] SchoolOS demo data seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
