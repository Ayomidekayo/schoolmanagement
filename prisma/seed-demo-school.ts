import { createHash } from "node:crypto";
import { prisma } from "../apps/api/src/database/prisma.js";

/**
 * SchoolOS demo-data seeder.
 *
 * Creates school-scoped demo profiles, academic records, attendance history,
 * and subject-specific multiple-choice questions. It does NOT create User/login
 * accounts, passwords, invitations, student exam attempts, answers, scores,
 * payments, or authentication credentials.
 *
 * Idempotency: IDs and business identifiers are deterministic for the school,
 * and every bulk insert uses skipDuplicates. The script can safely be rerun.
 */

const DEFAULTS = {
  schoolId: "6ef72a5e-93d2-4137-a5ca-133a45fa34bb",
  actorMembershipId: "325c4e9d-b68c-4f25-b2aa-380fb57a6128",
  sessionId: "efaa7806-3d4b-4e9f-809c-2ed5cc21c3c5",
  termId: "26fc120c-7675-4a50-b1ec-9b21e666efa0",
  createdByUserId: "513f9274-3bfd-4ce1-8eb4-e34ebcb1fc38",
  studentCount: 2_000,
  teacherCount: 50,
  batchSize: 500,
};

const schoolId = process.env.SEED_SCHOOL_ID ?? DEFAULTS.schoolId;
const actorMembershipId =
  process.env.SEED_ACTOR_MEMBERSHIP_ID ?? DEFAULTS.actorMembershipId;
const requestedSessionId = process.env.SEED_SESSION_ID ?? DEFAULTS.sessionId;
const requestedTermId = process.env.SEED_TERM_ID ?? DEFAULTS.termId;
const createdByUserId =
  process.env.SEED_CREATED_BY_USER_ID ?? DEFAULTS.createdByUserId;
const studentCount = Number(
  process.env.SEED_STUDENT_COUNT ?? DEFAULTS.studentCount,
);
const teacherCount = Number(
  process.env.SEED_TEACHER_COUNT ?? DEFAULTS.teacherCount,
);
const batchSize = DEFAULTS.batchSize;
const attendanceDays = Number(process.env.SEED_ATTENDANCE_DAYS ?? 20);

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

function ageForClass(className: string, levelName: string, classIndex: number): number {
  const value = `${levelName} ${className}`.toUpperCase();
  const grade = Number(value.match(/(?:PRI|PRIMARY|JSS|SS)[ _-]?(\d+)/)?.[1] ?? 1);
  if (/JSS|JUNIOR/.test(value)) return 11 + grade;
  if (/(^|\b)SS|SENIOR/.test(value)) return 14 + grade;
  if (/PRI|PRIMARY/.test(value)) return 5 + grade;
  return 6 + Math.max(0, classIndex);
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
  if (/computer|computing|digital literacy|information and communication technology|\bict\b/.test(subject)) return "DIGITAL";
  if (/physical and health|physical education|health and physical/.test(subject)) return "HEALTH";
  if (/creative arts|cultural|art and design|expressive arts|\bmusic\b/.test(subject)) return "ARTS";
  if (/christian religious|islamic studies|religious studies|religious education|religious and moral/.test(subject)) return "RELIGION";
  if (/french|spanish|german|foreign language|nigerian language/.test(subject)) return "LANGUAGE";
  if (/economics|commerce|business studies|marketing|office practice/.test(subject)) return "BUSINESS";
  if (/social studies|sociology|psychology/.test(subject)) return "SOCIAL";
  if (/government|national values|civic|social habits/.test(subject)) return "CIVIC";
  if (/english|literacy|communication and language/.test(subject)) return "ENGLISH";
  if (/mathematics|numeracy/.test(subject)) return "MATHEMATICS";
  if (/science|understanding the world|discovery/.test(subject)) return "SCIENCE";
  if (/technical drawing|basic technology|design and technology|technology/.test(subject)) return "TECH";
  return null;
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL)) {
    throw new Error("Demo seeding is blocked in production and Vercel environments.");
  }

  if (!Number.isInteger(studentCount) || studentCount < 1 || studentCount > 100_000) {
    throw new Error("SEED_STUDENT_COUNT must be an integer between 1 and 100000.");
  }
  if (!Number.isInteger(teacherCount) || teacherCount < 1 || teacherCount > 2_000) {
    throw new Error("SEED_TEACHER_COUNT must be an integer between 1 and 2000.");
  }
  if (!Number.isInteger(attendanceDays) || attendanceDays < 1 || attendanceDays > 90) {
    throw new Error("SEED_ATTENDANCE_DAYS must be an integer between 1 and 90.");
  }

  console.log("[SEED] Starting SchoolOS demo data seed", {
    schoolId,
    studentCount,
    parentCount: Math.ceil(studentCount / 2),
    teacherCount,
    attendanceDays,
  });

  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { id: true, name: true },
  });
  if (!school) throw new Error(`School ${schoolId} was not found.`);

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

  const session = requestedSessionId
    ? await prisma.academicSession.findFirst({
        where: { id: requestedSessionId, schoolId, isDeleted: false },
        select: { id: true, name: true },
      })
    : await prisma.academicSession.findFirst({
        where: { schoolId, isCurrent: true, isDeleted: false },
        select: { id: true, name: true },
      });
  if (!session) {
    throw new Error("The target academic session was not found for this school.");
  }

  const term = requestedTermId
    ? await prisma.term.findFirst({
        where: {
          id: requestedTermId,
          academicSessionId: session.id,
          isDeleted: false,
        },
        select: { id: true, name: true, startDate: true, endDate: true },
      })
    : await prisma.term.findFirst({
        where: { academicSessionId: session.id, isCurrent: true, isDeleted: false },
        select: { id: true, name: true, startDate: true, endDate: true },
      });
  if (!term) {
    throw new Error("The target current term was not found in the selected session.");
  }

  const classes = await prisma.academicClass.findMany({
    where: { schoolId, isActive: true, isDeleted: false },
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
  const sections = classes.flatMap((academicClass) =>
    academicClass.sections.map((section) => ({
      ...section,
      classId: academicClass.id,
      className: academicClass.name,
      classCode: academicClass.code,
      levelName: academicClass.level.name,
    })),
  );
  if (classes.length === 0 || sections.length === 0) {
    throw new Error("No active classes and sections exist. Complete onboarding first.");
  }

  const [programClassRows, classSubjectRows] = await Promise.all([
    prisma.programClass.findMany({
      where: { schoolId, isActive: true },
      select: { classId: true, programId: true },
    }),
    prisma.classSubject.findMany({
      where: { schoolId, isActive: true, isDeleted: false },
      select: {
        id: true,
        classId: true,
        programId: true,
        subject: { select: { name: true, code: true } },
      },
    }),
  ]);

  const programIdsByClass = new Map<string, string[]>();
  for (const row of programClassRows) {
    const list = programIdsByClass.get(row.classId) ?? [];
    list.push(row.programId);
    programIdsByClass.set(row.classId, list);
  }

  if (classSubjectRows.length === 0) {
    throw new Error("No active class-subject mappings exist. Complete subject allocation first.");
  }

  // Place sibling pairs in the same section. This keeps a parent record linked
  // to two children and distributes the generated cohort evenly across sections.
  const studentRows = Array.from({ length: studentCount }, (_, index) => {
    const familyIndex = Math.floor(index / 2);
    const section = sections[familyIndex % sections.length];
    const classIndex = classes.findIndex((item) => item.id === section.classId);
    const programIds = programIdsByClass.get(section.classId) ?? [];
    const programId = programIds.length
      ? programIds[familyIndex % programIds.length]
      : null;
    const sequence = index + 1;
    const firstName = firstNames[(index * 7 + 3) % firstNames.length];
    const lastName = lastNames[(index * 11 + 5) % lastNames.length];
    const gender = index % 2 === 0 ? "FEMALE" as const : "MALE" as const;
    const admissionNumber = `ASC-DEMO-${new Date().getFullYear()}-${String(sequence).padStart(6, "0")}`;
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
      dateOfBirth: dateOfBirth(ageForClass(section.className, section.levelName, classIndex)),
      gender,
      email: `student${String(sequence).padStart(4, "0")}@demo.schoolos.test`,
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

  const enrollmentRows = studentRows.map((student, index) => {
    const familyIndex = Math.floor(index / 2);
    const section = sections[familyIndex % sections.length];
    const programIds = programIdsByClass.get(section.classId) ?? [];
    return {
      id: stableId("enrollment", `${schoolId}:${student.id}:${session.id}:${term.id}`),
      studentId: student.id,
      programId: programIds.length ? programIds[familyIndex % programIds.length] : null,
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
    throw new Error(
      "No past school days are available inside the selected term for attendance seeding. Set the term dates correctly or select a term that has started.",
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
    if (selectedForSection.length < attendanceDays) {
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

  const parentCount = Math.ceil(studentCount / 2);
  const parentRows = Array.from({ length: parentCount }, (_, index) => {
    const sequence = index + 1;
    const student = studentRows[index * 2];
    return {
      // Tenant-scoped IDs prevent collisions with another school's demo parents.
      id: stableId("parent", `${schoolId}:${sequence}`),
      schoolId,
      userId: null,
      firstName: firstNames[(index * 13 + 9) % firstNames.length],
      lastName: student.lastName,
      email: `parent${String(sequence).padStart(4, "0")}@demo.schoolos.test`,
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
    const parentIndex = Math.floor(index / 2);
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
      email: `teacher${String(sequence).padStart(3, "0")}@demo.schoolos.test`,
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

  const classAssignmentRows = classes.map((academicClass, index) => {
    const teacher = teacherRows[index % teacherRows.length];
    return {
      id: stableId("class-teacher-assignment", academicClass.id),
      schoolId,
      staffId: teacher.id,
      academicSessionId: session.id,
      classId: academicClass.id,
      assignedByMembershipId: actorMembership.id,
      isClassTeacher: true,
      isActive: true,
      validFrom: new Date(),
    };
  });
  const classAssignmentsInserted = await insertInBatches(
    "class-teacher assignments",
    classAssignmentRows,
    (data) => prisma.staffClassAssignment.createMany({ data, skipDuplicates: true }),
  );

  const subjectAssignmentRows = classSubjectRows.map((classSubject, index) => {
    const teacher = teacherRows[index % teacherRows.length];
    return {
      id: stableId("subject-teacher-assignment", classSubject.id),
      schoolId,
      staffId: teacher.id,
      classSubjectId: classSubject.id,
      academicSessionId: session.id,
      assignedByMembershipId: actorMembership.id,
      isActive: true,
      validFrom: new Date(),
    };
  });
  const subjectAssignmentsInserted = await insertInBatches(
    "subject-teacher assignments",
    subjectAssignmentRows,
    (data) => prisma.staffSubjectAssignment.createMany({ data, skipDuplicates: true }),
  );

  const now = new Date();
  const examRows = classes.flatMap((academicClass, classIndex) => {
    const classStart = addDays(now, 7 + (classIndex % 5));
    const midtermStart = classStart;
    const finalStart = addDays(classStart, 14);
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
        endDate: addDays(midtermStart, 4),
      },
      {
        id: stableId("exam", `${academicClass.id}:final:${term.id}`),
        ...common,
        name: `Demo End-of-Term Examination - ${academicClass.name}`,
        type: "FINAL" as const,
        description: "Synthetic demo examination record created by the SchoolOS seed script.",
        startDate: finalStart,
        endDate: addDays(finalStart, 4),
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
      totalMarks: "100.00",
      passMark: "40.00",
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
      marks: "10.00",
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

  console.log("\n[SEED] SchoolOS demo data seed completed", {
    school: school.name,
    session: session.name,
    term: term.name,
    requestedStudents: studentCount,
    studentsInserted: studentInserted,
    enrolmentsInserted: enrollmentInserted,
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
    examQuestionsInserted,
    examQuestionOptionsInserted,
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
