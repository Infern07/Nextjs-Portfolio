export const PROFILE = {
  first: "Jay",
  last: "Pandya",
  role: "Junior Software Engineer",
  company: "Ninja Studio",
  location: "Vadodara, Gujarat, India",
  email: "jaypandya428@gmail.com",
  phone: "+91 9106321406",
  resume: "/Jay_resume.pdf",
  links: {
    github: "https://github.com/Infern07",
    linkedin: "https://www.linkedin.com/in/jay-pandya9904",
    site: "https://jaypandya.vercel.app",
  },
};

/** Stops the camera visits in the 3D showroom hero. */
export const SHOWROOM_STOPS = [
  {
    piece: "pawn",
    move: "1. e4",
    kicker: "Issue n°01 — day one",
    title: ["Jay", "Pandya"],
    body: "Junior Software Engineer at Ninja Studio. I build the front of the board, React, TypeScript and Next.js, and I'm learning the back rank too.",
  },
  {
    piece: "bishop",
    move: "2. Bc4",
    kicker: "The long diagonal",
    title: ["Frontend,", "end to end"],
    body: "I own a client product's frontend from the first component to the production release. Staging, prod, and the bugs in between.",
  },
  {
    piece: "king",
    move: "3. O-O",
    kicker: "Castled — position secured",
    title: ["Intern to", "engineer"],
    body: "Six months as an intern at Ninja Studio, converted to full-time in November 2026. Before that: Angular, Node and Oracle SQL at Reliance Industries.",
  },
  {
    piece: "queen",
    move: "…e8=Q",
    kicker: "Every pawn is a potential queen",
    title: ["One", "day"],
    body: "Scroll on. The game is still being played.",
  },
] as const;

export type Move = {
  no: string;
  san: string;
  glyph?: string;
  date: string;
  title: string;
  org: string;
  place: string;
  note: string;
  points: string[];
  stack: string[];
};

export const MOVES: Move[] = [
  {
    no: "1.",
    san: "e4",
    date: "2022 — 2026",
    title: "B.E. Computer Science and Design",
    org: "SVIT, Vasad",
    place: "Gujarat",
    note: "The opening. Learned the theory before the game began. CGPA 8.8.",
    points: ["Graduated with a CGPA of 8.8/10", "Hackathons, side projects, and too many late-night builds"],
    stack: ["C", "C++", "Java", "SQL"],
  },
  {
    no: "2.",
    san: "Nf3",
    glyph: "!",
    date: "Jan — Apr 2026",
    title: "Full Stack Development Intern",
    org: "Reliance Industries Ltd.",
    place: "On-site",
    note: "A knight's jump from college straight into enterprise software.",
    points: [
      "Full-stack features with Angular, Node.js and Oracle SQL",
      "Built and enhanced the RMEAL application UI",
      "Optimized SQL for large datasets and wrote the REST APIs around it",
      "Found and fixed data inconsistencies to improve reliability",
    ],
    stack: ["Angular", "Node.js", "Oracle SQL", "REST"],
  },
  {
    no: "3.",
    san: "Bc4",
    glyph: "!?",
    date: "May — Oct 2026",
    title: "Frontend Development Intern",
    org: "Ninja Studio",
    place: "Remote",
    note: "Development on the long diagonal: several client products at once.",
    points: [
      "Frontend for GigWorks and FutureDrx, hiring platforms for gig workers and healthcare professionals",
      "Reusable, responsive components with clean state management",
      "Contributed to TrackRaptor, an internal standup and team-data tool",
    ],
    stack: ["React", "TypeScript", "Tailwind", "Supabase"],
  },
  {
    no: "4.",
    san: "O-O",
    glyph: "!!",
    date: "Nov 2026 — now",
    title: "Junior Software Engineer",
    org: "Ninja Studio",
    place: "Remote",
    note: "Castled. Converted from intern to full-time engineer.",
    points: [
      "Own all frontend work for a client product, to production standards",
      "Ship features end to end, from UI to staging and production releases",
      "Backend logic and REST APIs for smaller features, wired into the frontend",
    ],
    stack: ["React", "TypeScript", "Node.js", "REST"],
  },
];

export type Square = `${"a" | "b" | "c" | "d" | "e" | "f" | "g" | "h"}${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`;

export type BoardPiece = {
  id: string;
  piece: "pawn" | "knight" | "bishop" | "rook" | "queen" | "king";
  color: "w" | "b";
  sq: Square;
};

export type ArchNode = { label: string; tech: string };

/**
 * The right-hand visual for each project. Every game gets a different kind so the
 * section doesn't read as five copies of one template.
 * All copy below is a draft: swap in the real milestones, decisions and media.
 */
export type Visual =
  /** the real site, framed like a tournament broadcast. `video` (in /public) beats the live iframe if given */
  | { kind: "broadcast"; video?: string; poster?: string; chapters: string[] }
  /** an engine eval bar that swings through the key moments of the build */
  | { kind: "eval"; moments: { move: string; glyph?: string; eval: number; title: string; note: string }[] }
  /** a handwritten scoresheet: milestones as moves */
  | { kind: "scoresheet"; event: string; black: string; moves: [string, string?][] }
  /** drag between the starting position (the brief) and the finished site */
  | {
      kind: "beforeafter";
      before: { label: string; img?: string; notes: string[] };
      after: { label: string; img?: string; notes: string[] };
    }
  /** each tech decision as an opening-explorer row, with the line Jay played */
  | {
      kind: "explorer";
      decisions: { question: string; options: { label: string; fit: number; picked?: boolean }[]; why: string }[];
    };

export type Line = {
  /** move played, in notation */
  san: string;
  /** the short replay shown on the mini board */
  pgn: string;
  eval: string;
  result: "1–0" | "½–½";
  tactic: string;
  name: string;
  year: string;
  summary: string;
  stack: string[];
  href?: string;
  linkLabel?: string;
  /** how a request flows through the project, left to right (no longer rendered; kept for reference) */
  arch: ArchNode[];
  visual: Visual;
  /** mini-board replay: start position, then moves played in a loop */
  board: { pieces: BoardPiece[]; moves: [Square, Square][]; threats?: Square[] };
};

/** Projects shown as replayed games, in order. */
export const LINES: Line[] = [
  {
    san: "Nxf7!!",
    pgn: "1. Nxf7!! Kxf7 2. Qh5+",
    eval: "+3.4",
    result: "1–0",
    tactic: "The sacrifice",
    name: "Cocomo Media",
    year: "2026",
    summary:
      "Agency site with cinematic art direction, scroll-driven motion and an editorial layout that still loads fast and works on every screen.",
    stack: ["Next.js", "Tailwind CSS", "Vercel"],
    href: "https://cocomo-media.vercel.app/",
    linkLabel: "Live site",
    arch: [
      { label: "Content", tech: "sections + media" },
      { label: "Next.js", tech: "pages, static build" },
      { label: "Styling", tech: "Tailwind CSS" },
      { label: "Vercel", tech: "edge CDN" },
      { label: "Visitor", tech: "any screen" },
    ],
    visual: {
      kind: "broadcast",
      // drop a muted screen recording at public/projects/cocomo.mp4 and uncomment for a lighter page:
      // video: "/projects/cocomo.mp4",
      chapters: ["Cinematic hero", "Scroll-driven motion", "Editorial layout", "Every screen"],
    },
    board: {
      pieces: [
        { id: "N", piece: "knight", color: "w", sq: "g5" },
        { id: "Q", piece: "queen", color: "w", sq: "d1" },
        { id: "p", piece: "pawn", color: "b", sq: "f7" },
        { id: "k", piece: "king", color: "b", sq: "e8" },
      ],
      moves: [
        ["g5", "f7"],
        ["e8", "f7"],
        ["d1", "h5"],
      ],
      threats: ["f7"],
    },
  },
  {
    san: "Qh5+",
    pgn: "1. Qh5+ — forks king and rook",
    eval: "+2.1",
    result: "1–0",
    tactic: "The fork",
    name: "FindMucks",
    year: "2024",
    summary:
      "Hackathon mental health platform attacking two problems at once: anonymous real-time chat and AI-powered insights.",
    stack: ["TypeScript", "Node.js", "MongoDB", "Tailwind CSS"],
    href: "https://www.youtube.com/watch?v=8utY3OLf9Xs",
    linkLabel: "Watch demo",
    arch: [
      { label: "Client", tech: "TypeScript UI" },
      { label: "Node.js API", tech: "auth, sessions" },
      { label: "Live chat", tech: "real-time, anon" },
      { label: "AI insights", tech: "mood + support" },
      { label: "MongoDB", tech: "users, history" },
    ],
    visual: {
      kind: "eval",
      moments: [
        { move: "1. e4", eval: 0, title: "The brief", note: "A mental health platform, built against a hackathon clock." },
        { move: "6. Nf3", eval: 0.7, title: "Anonymous chat", note: "Real-time rooms where nobody has to give a name." },
        { move: "11. Qh5+", glyph: "!", eval: 1.6, title: "The fork", note: "AI insights on the same sessions: two problems hit with one move." },
        { move: "18. —", eval: 2.1, title: "Demo shipped", note: "Node.js, MongoDB and a recorded walkthrough for the judges." },
      ],
    },
    board: {
      pieces: [
        { id: "Q", piece: "queen", color: "w", sq: "d1" },
        { id: "k", piece: "king", color: "b", sq: "e8" },
        { id: "r", piece: "rook", color: "b", sq: "h8" },
      ],
      moves: [["d1", "h5"]],
      threats: ["e8", "h8"],
    },
  },
  {
    san: "Bb5",
    pgn: "1. Bb5 — the knight is pinned",
    eval: "+1.6",
    result: "1–0",
    tactic: "The pin",
    name: "Expense Tracker",
    year: "2024",
    summary:
      "Full-stack expense tracking with Google sign-in, categories and spending analytics. Every rupee pinned to where it went.",
    stack: ["PHP", "MySQL", "Tailwind CSS", "Google OAuth"],
    href: "https://github.com/Infern07",
    linkLabel: "GitHub",
    arch: [
      { label: "Browser", tech: "Tailwind UI" },
      { label: "OAuth", tech: "Google sign-in" },
      { label: "PHP", tech: "sessions, routes" },
      { label: "MySQL", tech: "expense records" },
      { label: "Analytics", tech: "spending insights" },
    ],
    visual: {
      kind: "scoresheet",
      event: "Expense Tracker",
      black: "The brief",
      moves: [
        ["Google sign-in", "sessions"],
        ["MySQL schema", "categories"],
        ["add expense!", "edit · delete"],
        ["spending charts!!", "Tailwind polish"],
      ],
    },
    board: {
      pieces: [
        { id: "B", piece: "bishop", color: "w", sq: "f1" },
        { id: "n", piece: "knight", color: "b", sq: "c6" },
        { id: "k", piece: "king", color: "b", sq: "e8" },
      ],
      moves: [["f1", "b5"]],
      threats: ["c6", "e8"],
    },
  },
  {
    san: "Rd1",
    pgn: "1. Rd1 — takes the open file",
    eval: "+1.2",
    result: "1–0",
    tactic: "The open file",
    name: "NestCraft",
    year: "2024",
    summary: "E-commerce storefront with search, filters, product cards and a working cart. Clean lines, full control.",
    stack: ["JavaScript", "Tailwind CSS", "HTML", "CSS"],
    href: "https://nestcraft.vercel.app/",
    linkLabel: "Live site",
    arch: [
      { label: "Catalogue", tech: "product data" },
      { label: "Search", tech: "filters, JavaScript" },
      { label: "Products", tech: "cards, Tailwind" },
      { label: "Cart", tech: "client-side state" },
      { label: "Vercel", tech: "static hosting" },
    ],
    visual: {
      kind: "beforeafter",
      before: { label: "Move 0 · the brief", notes: ["A catalogue of products", "Find things fast", "Buy without friction"] },
      after: { label: "Rd1 · the build", notes: ["Search and filters", "Product cards", "A working cart"] },
    },
    board: {
      pieces: [
        { id: "R", piece: "rook", color: "w", sq: "a1" },
        { id: "q", piece: "queen", color: "b", sq: "d8" },
        { id: "P", piece: "pawn", color: "w", sq: "b2" },
      ],
      moves: [["a1", "d1"]],
      threats: ["d8"],
    },
  },
  {
    san: "h4",
    pgn: "1. h4 h6 2. h5 — the pawn storm",
    eval: "+0.8",
    result: "½–½",
    tactic: "The pawn storm",
    name: "ReadBooks",
    year: "",
    summary: "Cross-platform book tracking app for iOS and Android. Small, steady moves, with responsive UI and tidy state.",
    stack: ["React Native", "JavaScript"],
    href: "https://github.com/Infern07",
    linkLabel: "GitHub",
    arch: [
      { label: "React Native", tech: "iOS + Android" },
      { label: "Screens", tech: "library, progress" },
      { label: "State", tech: "reading status" },
      { label: "Device", tech: "one codebase" },
    ],
    visual: {
      kind: "explorer",
      decisions: [
        {
          question: "Framework",
          options: [
            { label: "React Native", fit: 0.85, picked: true },
            { label: "Flutter", fit: 0.55 },
            { label: "Two native apps", fit: 0.25 },
          ],
          why: "One codebase for iOS and Android.",
        },
        {
          question: "Language",
          options: [
            { label: "JavaScript", fit: 0.75, picked: true },
            { label: "TypeScript", fit: 0.65 },
          ],
          why: "Fastest to move in for a small app.",
        },
        {
          question: "Scope",
          options: [
            { label: "Library + progress", fit: 0.9, picked: true },
            { label: "Social features", fit: 0.3 },
          ],
          why: "Small, steady moves: do two things well.",
        },
      ],
    },
    board: {
      pieces: [
        { id: "P", piece: "pawn", color: "w", sq: "h2" },
        { id: "p", piece: "pawn", color: "b", sq: "h7" },
        { id: "k", piece: "king", color: "b", sq: "g8" },
      ],
      moves: [
        ["h2", "h4"],
        ["h7", "h6"],
        ["h4", "h5"],
      ],
    },
  },
];

/** Layers of the exploded rook, crown first. */
export const ROOK_LAYERS = [
  { label: "Crown", title: "Interface", items: ["React", "Next.js", "Angular", "React Native"] },
  { label: "Battlement", title: "Craft", items: ["Tailwind CSS", "HTML / CSS", "GSAP", "Figma"] },
  { label: "Tower", title: "Languages", items: ["TypeScript", "JavaScript", "Java", "C / C++", "PHP"] },
  { label: "Collar", title: "Backend", items: ["Node.js", "REST APIs", "PHP"] },
  { label: "Plinth", title: "Data and tools", items: ["MySQL", "Oracle SQL", "MongoDB", "Git", "Vercel"] },
] as const;

export const PROMOTIONS = [
  {
    piece: "queen",
    title: "Hire me",
    sub: "Full-time roles",
    subject: "Promotion: a full-time role for Jay",
  },
  {
    piece: "rook",
    title: "Build together",
    sub: "Projects and collabs",
    subject: "Promotion: let's build something",
  },
  {
    piece: "bishop",
    title: "Freelance",
    sub: "Websites, frontends",
    subject: "Promotion: freelance work",
  },
  {
    piece: "knight",
    title: "Just say hi",
    sub: "No agenda needed",
    subject: "Hi Jay",
  },
] as const;

/** Lines the About section types out, one after another. */
export const NOW_TYPING = [
  "shipping a client product's frontend at Ninja Studio",
  "taking features from UI to staging to production",
  "going deeper on Node.js, REST APIs and SQL",
  "learning the back rank, one square at a time",
] as const;

export const TICKER =
  "1. e4 e5 · 2. Nf3 Reliance! · 3. Bc4 Ninja Studio!? · 4. O-O full-time!! · 5. Nxf7 Cocomo · 6. Qh5+ FindMucks · day one · one day · ";
