/* Sri Lankan G.C.E. A/L (2027) Streams, Subjects & Syllabus Units
   All major NIE-aligned units for Physical Science, Biological Science, Commerce, Arts & Technology. */

window.AL_DATA = (function () {
  const DISTRICTS = [
    "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya",
    "Galle", "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar",
    "Vavuniya", "Mullaitivu", "Batticaloa", "Ampara", "Trincomalee",
    "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa", "Badulla",
    "Monaragala", "Ratnapura", "Kegalle"
  ];

  const PAST_PAPER_YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015];

  const STREAMS = {
    "Physical Science": {
      id: "Physical Science",
      label: "Physical Science",
      shortDesc: "Combined Maths, Physics, Chemistry (or ICT)",
      defaultSubjects: ["Combined Mathematics", "Physics", "Chemistry"],
      allowedSubjects: ["Combined Mathematics", "Physics", "Chemistry", "Information & Communication Technology"],
      icon: "atom"
    },
    "Biological Science": {
      id: "Biological Science",
      label: "Biological Science",
      shortDesc: "Biology, Chemistry, Physics (or Agricultural Sci.)",
      defaultSubjects: ["Biology", "Chemistry", "Physics"],
      allowedSubjects: ["Biology", "Chemistry", "Physics", "Agricultural Science"],
      icon: "leaf"
    },
    "Commerce": {
      id: "Commerce",
      label: "Commerce",
      shortDesc: "Accounting, Business Studies, Economics",
      defaultSubjects: ["Accounting", "Business Studies", "Economics"],
      allowedSubjects: ["Accounting", "Business Studies", "Economics", "Business Statistics", "Information & Communication Technology"],
      icon: "briefcase"
    },
    "Arts": {
      id: "Arts",
      label: "Arts",
      shortDesc: "Sinhala, Political Science, Geography, History & more",
      defaultSubjects: ["Sinhala", "Political Science", "Geography"],
      allowedSubjects: [
        "Sinhala", "Political Science", "Geography", "History", "Economics",
        "Logic & Scientific Method", "Buddhist Civilization", "Media & Communication",
        "Information & Communication Technology"
      ],
      icon: "book"
    },
    "Technology": {
      id: "Technology",
      label: "Technology",
      shortDesc: "ET / BST, Science for Technology & ICT",
      defaultSubjects: ["Engineering Technology", "Science for Technology", "Information & Communication Technology"],
      allowedSubjects: [
        "Engineering Technology",
        "Bio-systems Technology",
        "Science for Technology",
        "Information & Communication Technology",
        "Agricultural Science"
      ],
      icon: "cpu"
    }
  };

  // Paper part labels & defaults for each subject (MCQ vs Essay / Paper I vs Paper II)
  const PAPER_META = {
    "Combined Mathematics": { part1: "Paper I (Pure Maths)", part2: "Paper II (Applied Maths)", p1Max: 100, p2Max: 100, weight1: 0.5 },
    "Physics": { part1: "MCQ (Paper I)", part2: "Structured & Essay (II)", p1Max: 50, p2Max: 100, weight1: 0.5 },
    "Chemistry": { part1: "MCQ (Paper I)", part2: "Structured & Essay (II)", p1Max: 50, p2Max: 100, weight1: 0.5 },
    "Biology": { part1: "MCQ (Paper I)", part2: "Structured & Essay (II)", p1Max: 50, p2Max: 100, weight1: 0.5 },
    "Agricultural Science": { part1: "MCQ (Paper I)", part2: "Structured & Essay (II)", p1Max: 50, p2Max: 100, weight1: 0.5 },
    "Information & Communication Technology": { part1: "MCQ (Paper I)", part2: "Structured & Essay (II)", p1Max: 50, p2Max: 100, weight1: 0.5 },
    "Accounting": { part1: "MCQ & Short (I)", part2: "Problems & Cases (II)", p1Max: 100, p2Max: 100, weight1: 0.5 },
    "Business Studies": { part1: "MCQ & Short (I)", part2: "Essay (Paper II)", p1Max: 100, p2Max: 100, weight1: 0.5 },
    "Economics": { part1: "MCQ (Paper I)", part2: "Structured & Essay (II)", p1Max: 50, p2Max: 100, weight1: 0.5 },
    "Business Statistics": { part1: "Paper I", part2: "Paper II", p1Max: 100, p2Max: 100, weight1: 0.5 },
    "Engineering Technology": { part1: "MCQ (Paper I)", part2: "Structured & Essay (II)", p1Max: 50, p2Max: 100, weight1: 0.5 },
    "Bio-systems Technology": { part1: "MCQ (Paper I)", part2: "Structured & Essay (II)", p1Max: 50, p2Max: 100, weight1: 0.5 },
    "Science for Technology": { part1: "MCQ (Paper I)", part2: "Structured & Essay (II)", p1Max: 50, p2Max: 100, weight1: 0.5 }
  };

  function getPaperMeta(subject) {
    return PAPER_META[subject] || { part1: "MCQ / Part I", part2: "Essay / Part II", p1Max: 50, p2Max: 100, weight1: 0.5 };
  }

  // Short code for badges and charts
  const SUBJECT_SHORT = {
    "Combined Mathematics": "C. Maths",
    "Physics": "Physics",
    "Chemistry": "Chemistry",
    "Biology": "Biology",
    "Agricultural Science": "Agri. Sci",
    "Information & Communication Technology": "ICT",
    "Accounting": "Accounting",
    "Business Studies": "B. Studies",
    "Economics": "Economics",
    "Business Statistics": "B. Stats",
    "Engineering Technology": "Eng. Tech",
    "Bio-systems Technology": "BST",
    "Science for Technology": "SFT",
    "Sinhala": "Sinhala",
    "Political Science": "Pol. Sci",
    "Geography": "Geography",
    "History": "History",
    "Logic & Scientific Method": "Logic",
    "Buddhist Civilization": "Buddhist Civ.",
    "Media & Communication": "Media"
  };

  function getShortName(subject) {
    return SUBJECT_SHORT[subject] || subject;
  }

  // NIE-aligned Sri Lankan G.C.E. A/L syllabus unit lists
  const SYLLABUS = {
    "Combined Mathematics": [
      "Pure 1: Real Numbers & Mathematical Induction",
      "Pure 2: Polynomials, Quadratics & Inequalities",
      "Pure 3: Trigonometry & Trigonometric Equations",
      "Pure 4: Limits & Continuity",
      "Pure 5: Differentiation & Applications",
      "Pure 6: Integration & Area/Volume Applications",
      "Pure 7: Straight Line & Coordinate Geometry",
      "Pure 8: Circle, Parabola & Conic Sections",
      "Pure 9: Series, Sequences & Binomial Expansion",
      "Pure 10: Permutations, Combinations & Complex Numbers",
      "Pure 11: Matrices & Determinants",
      "Applied 1: Vectors & Vector Algebra",
      "Applied 2: Coplanar Forces & Equilibrium of Particles",
      "Applied 3: Rigid Bodies, Moments & Friction",
      "Applied 4: Centre of Gravity & Frameworks",
      "Applied 5: Kinematics (Rectilinear & Projectile Motion)",
      "Applied 6: Newton's Laws, Impulse & Momentum",
      "Applied 7: Work, Power, Energy & Collisions",
      "Applied 8: Relative Velocity",
      "Applied 9: Circular Motion & Simple Harmonic Motion",
      "Applied 10: Probability & Elementary Statistics"
    ],
    "Physics": [
      "Unit 1: Measurement & Error Analysis",
      "Unit 2: Mechanics (Kinematics, Dynamics, Statics, Fluids)",
      "Unit 3: Oscillations and Waves",
      "Unit 4: Thermal Physics",
      "Unit 5: Gravitational Field",
      "Unit 6: Electrostatic Field",
      "Unit 7: Magnetic Field",
      "Unit 8: Current Electricity",
      "Unit 9: Electronics",
      "Unit 10: Mechanical Properties of Matter",
      "Unit 11: Matter and Radiation"
    ],
    "Chemistry": [
      "Unit 1: Atomic Structure",
      "Unit 2: Structure and Bonding",
      "Unit 3: Chemical Calculations (Stoichiometry)",
      "Unit 4: Gaseous State of Matter",
      "Unit 5: Energetics (Thermochemistry)",
      "Unit 6: Chemistry of s, p, and d Block Elements",
      "Unit 7: Basic Concepts of Organic Chemistry",
      "Unit 8: Hydrocarbons & Halohydrocarbons",
      "Unit 9: Oxygen-Containing Organic Compounds",
      "Unit 10: Nitrogen-Containing Organic Compounds",
      "Unit 11: Chemical Kinetics",
      "Unit 12: Chemical Equilibrium & Ionic Equilibria",
      "Unit 13: Electrochemistry",
      "Unit 14: Industrial Chemistry & Environmental Pollution"
    ],
    "Biology": [
      "Unit 1: Introduction to Biology",
      "Unit 2: Chemical and Cellular Basis of Life",
      "Unit 3: Evolution and Diversity of Organisms",
      "Unit 4: Plant Form and Function",
      "Unit 5: Animal Form and Function",
      "Unit 6: Genetics & Molecular Basis",
      "Unit 7: Molecular Biology & Recombinant DNA Technology",
      "Unit 8: Environmental Biology",
      "Unit 9: Microbiology",
      "Unit 10: Applied Biology"
    ],
    "Agricultural Science": [
      "Unit 1: Introduction to Agriculture",
      "Unit 2: Climatic Factors & Crop Production",
      "Unit 3: Soil Science & Soil Management",
      "Unit 4: Plant Nutrition & Fertilizer Use",
      "Unit 5: Irrigation & Water Management",
      "Unit 6: Plant Propagation & Nursery Management",
      "Unit 7: Pest, Disease & Weed Management",
      "Unit 8: Post-Harvest Technology & Value Addition",
      "Unit 9: Animal Husbandry & Livestock Management",
      "Unit 10: Agricultural Economics & Farm Management"
    ],
    "Information & Communication Technology": [
      "Unit 1: Concept of ICT & Data Processing",
      "Unit 2: Introduction to Computer Systems",
      "Unit 3: Data Representation & Number Systems",
      "Unit 4: Fundamental Digital Circuits & Logic Gates",
      "Unit 5: Computer Operating Systems",
      "Unit 6: Data Communication & Networking",
      "Unit 7: System Analysis and Design",
      "Unit 8: Database Management Systems (SQL & ER)",
      "Unit 9: Programming (Python & Algorithms)",
      "Unit 10: Web Development (HTML, CSS, JS, PHP)",
      "Unit 11: Internet of Things (IoT)",
      "Unit 12: ICT in Business & Emerging Trends"
    ],
    "Accounting": [
      "Unit 1: Accounting Concepts & Environment",
      "Unit 2: Accounting Equation & Double Entry",
      "Unit 3: Books of Prime Entry & Trial Balance",
      "Unit 4: Accounting Standards & SLFRS Basics",
      "Unit 5: Financial Statements of Sole Proprietorships",
      "Unit 6: Control Accounts & Bank Reconciliation",
      "Unit 7: Rectification of Errors & Incomplete Records",
      "Unit 8: Non-Profit Organizations",
      "Unit 9: Partnership Accounts",
      "Unit 10: Company Accounts & Share Issues",
      "Unit 11: Cash Flow Statements",
      "Unit 12: Ratio Analysis & Interpretation",
      "Unit 13: Manufacturing & Cost Accounting",
      "Unit 14: Budgeting & Investment Appraisal"
    ],
    "Business Studies": [
      "Unit 1: Business Background & Environment",
      "Unit 2: Social Responsibility & Business Ethics",
      "Unit 3: Government & Business",
      "Unit 4: Business Organizations",
      "Unit 5: Entrepreneurship",
      "Unit 6: Small and Medium Enterprises (SMEs)",
      "Unit 7: Money, Banking & Financial Markets",
      "Unit 8: Insurance & Risk Management",
      "Unit 9: Communication & Information Systems",
      "Unit 10: Logistics, Transport & Trade",
      "Unit 11: Management Process & Functions",
      "Unit 12: Operations Management",
      "Unit 13: Marketing Management",
      "Unit 14: Financial & Human Resource Management",
      "Unit 15: Business Plans"
    ],
    "Economics": [
      "Unit 1: Introduction to Economics & Basic Concepts",
      "Unit 2: Demand, Supply & Market Equilibrium",
      "Unit 3: Elasticity of Demand and Supply",
      "Unit 4: Government Intervention in Markets",
      "Unit 5: Theory of Production & Cost",
      "Unit 6: Market Structures (Perfect, Monopoly, Oligopoly)",
      "Unit 7: National Income Accounting",
      "Unit 8: Macroeconomic Equilibrium & Multiplier",
      "Unit 9: Money, Banking & Price Level",
      "Unit 10: Public Finance & Fiscal Policy",
      "Unit 11: International Trade & Balance of Payments",
      "Unit 12: Economic Growth, Development & Sri Lankan Economy"
    ],
    "Business Statistics": [
      "Unit 1: Introduction & Data Collection",
      "Unit 2: Classification & Graphical Presentation",
      "Unit 3: Measures of Central Tendency",
      "Unit 4: Measures of Dispersion & Skewness",
      "Unit 5: Probability Concepts & Theorems",
      "Unit 6: Probability Distributions (Binomial, Poisson, Normal)",
      "Unit 7: Sampling & Estimation",
      "Unit 8: Hypothesis Testing",
      "Unit 9: Correlation & Linear Regression",
      "Unit 10: Time Series Analysis & Index Numbers"
    ],
    "Engineering Technology": [
      "Unit 1: Safety & Workshop Practice",
      "Unit 2: Civil Engineering Fundamentals & Surveying",
      "Unit 3: Building Construction & Materials",
      "Unit 4: Mechanical Engineering & Hydraulics",
      "Unit 5: Automobile Technology",
      "Unit 6: Electrical Engineering & Machines",
      "Unit 7: Electronic Systems & Circuits",
      "Unit 8: Engineering Drawing & CAD",
      "Unit 9: Project Planning & Entrepreneurship"
    ],
    "Bio-systems Technology": [
      "Unit 1: Introduction to Bio-systems Technology",
      "Unit 2: Soil & Water Engineering",
      "Unit 3: Plant Nursery & Protected Agriculture",
      "Unit 4: Crop Production & Mechanization",
      "Unit 5: Food Science & Preservation Technology",
      "Unit 6: Post-Harvest Technology",
      "Unit 7: Animal Systems & Aquaculture Technology",
      "Unit 8: Environmental Bio-technology & Waste Management",
      "Unit 9: Landscaping & Bio-resource Management"
    ],
    "Science for Technology": [
      "Unit 1: Measurement & Laboratory Techniques",
      "Unit 2: Mechanics & Energy Concepts",
      "Unit 3: Waves, Sound & Optics",
      "Unit 4: Electricity, Magnetism & Electronics",
      "Unit 5: Thermal Science & Thermodynamics",
      "Unit 6: Inorganic & Materials Chemistry",
      "Unit 7: Organic Chemistry & Polymers",
      "Unit 8: Microbiology & Biotechnology",
      "Unit 9: Applied Mathematics & Statistics for Tech",
      "Unit 10: ICT & Computer Applications"
    ],
    "Sinhala": [
      "Unit 1: Modern Sinhala Prose (Gadya)",
      "Unit 2: Modern & Classical Poetry (Padya)",
      "Unit 3: Literary Criticism & Aesthetics",
      "Unit 4: Classical Sinhala Texts & Grammar",
      "Unit 5: Language History & Linguistics",
      "Unit 6: Essay Writing, Comprehension & Precis",
      "Unit 7: Practical Communication & Media Writing"
    ],
    "Political Science": [
      "Unit 1: Nature & Scope of Political Science",
      "Unit 2: The State, Sovereignty & Law",
      "Unit 3: Political Ideologies & Thinkers",
      "Unit 4: Forms of Government & Constitutions",
      "Unit 5: Constitutional Evolution of Sri Lanka",
      "Unit 6: Legislature, Executive & Judiciary in SL",
      "Unit 7: Political Parties, Elections & Pressure Groups",
      "Unit 8: Public Administration & Local Government",
      "Unit 9: Conflict Resolution & Human Rights",
      "Unit 10: International Politics & Foreign Policy"
    ],
    "Geography": [
      "Unit 1: Physical Geography & Earth Systems",
      "Unit 2: Geomorphology & Landforms",
      "Unit 3: Climatology & Weather Systems",
      "Unit 4: Biogeography & Ecosystems",
      "Unit 5: Population & Settlement Geography",
      "Unit 6: Economic Geography & Agriculture",
      "Unit 7: Industrial & Transport Geography",
      "Unit 8: Environmental Issues & Hazards",
      "Unit 9: Regional Geography of Sri Lanka",
      "Unit 10: Map Interpretation, GIS & Cartography"
    ],
    "History": [
      "Unit 1: Sources & Methodology of History",
      "Unit 2: Ancient Sri Lanka (Anuradhapura & Polonnaruwa)",
      "Unit 3: Medieval Sri Lanka & Kingdoms",
      "Unit 4: Colonial Period (Portuguese, Dutch, British)",
      "Unit 5: Constitutional Reforms & Independence",
      "Unit 6: Post-Independence Sri Lanka",
      "Unit 7: European Renaissance & Industrial Revolution",
      "Unit 8: World Wars & Contemporary Global History"
    ],
    "Logic & Scientific Method": [
      "Unit 1: Nature of Logic & Reasoning",
      "Unit 2: Deductive Logic & Categorical Propositions",
      "Unit 3: Syllogisms & Venn Diagrams",
      "Unit 4: Symbolic & Propositional Logic",
      "Unit 5: Truth Tables & Rules of Inference",
      "Unit 6: Inductive Reasoning & Probability",
      "Unit 7: Scientific Method & Hypothesis Testing",
      "Unit 8: Logical Fallacies & Critical Thinking"
    ],
    "Buddhist Civilization": [
      "Unit 1: Philosophical Background of Early Buddhism",
      "Unit 2: Life of the Buddha & Early Sangha",
      "Unit 3: Fundamental Buddhist Teachings (Four Noble Truths, Paticcasamuppada)",
      "Unit 4: Buddhist Ethics & Social Philosophy",
      "Unit 5: Buddhist Political & Economic Thought",
      "Unit 6: History of Buddhism in India & Sri Lanka",
      "Unit 7: Buddhist Art, Architecture & Literature",
      "Unit 8: Buddhism in the Contemporary World"
    ],
    "Media & Communication": [
      "Unit 1: Communication Theories & Models",
      "Unit 2: Mass Media & Society in Sri Lanka",
      "Unit 3: Print Media & Journalism",
      "Unit 4: Radio & Television Broadcasting",
      "Unit 5: Cinema & Visual Storytelling",
      "Unit 6: New Media, Digital Platforms & Social Media",
      "Unit 7: Advertising, PR & Media Ethics",
      "Unit 8: Media Research & Production"
    ]
  };

  function getDefaultUnitsForSubject(subject) {
    const raw = SYLLABUS[subject] || [
      "Unit 1: Core Foundations",
      "Unit 2: Intermediate Concepts",
      "Unit 3: Advanced Applications",
      "Unit 4: Revision & Model Papers"
    ];
    return raw.map((title, idx) => ({
      id: `${subject.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-u${idx + 1}`,
      title,
      completed: false,
      flagged: false,
      completedAt: null,
      custom: false
    }));
  }

  return {
    DISTRICTS,
    PAST_PAPER_YEARS,
    STREAMS,
    getPaperMeta,
    getShortName,
    getDefaultUnitsForSubject,
    SUBJECT_COLORS: ["var(--subj-1)", "var(--subj-2)", "var(--subj-3)"],
    SUBJECT_HEX: {
      light: ["#0284c7", "#0d9488", "#6366f1"],
      dark: ["#38bdf8", "#2dd4bf", "#818cf8"]
    }
  };
})();
