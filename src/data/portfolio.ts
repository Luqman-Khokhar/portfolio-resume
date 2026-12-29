// Content mirrors info.md (single source of truth). Update info.md first.

export const identity = {
  fullName: "Muhammad Luqman Khokhar",
  firstName: "Muhammad",
  displayLines: ["LUQMAN", "KHOKHAR"],
  role: "Full Stack Software Engineer",
  location: "Daska City, Pakistan",
  // Pakistan has no summer time.
  utcOffset: 5,
  timeZoneLabel: "PKT",
  email: "mluqmangn@gmail.com",
  phone: "+92 3016630613",
  phoneHref: "tel:+923016630613",
  github: "https://github.com/Luqman-Khokhar",
  linkedin: "https://www.linkedin.com/in/mluqmangn/",
  cv: "/CV/Muhammad_Luqman_Khokhar_Universal_CV.pdf",
  portrait: "/portrait-gold.webp",
  availability: "Remote · PKT (UTC+5)",
  site: "https://muhammadluqmankhokhar.vercel.app/",
};

export const hero = {
  heading: "Muhammad Luqman Khokhar, Full-Stack Software Engineer",
  eyebrow: "Full-Stack Software Engineer · Web & Mobile",
  headline: "I build and ship web and mobile products.",
  sub: "From scalable web apps to store-ready iOS and Android apps, I take products from idea to launch: database, API, interface and release.",
  primaryCta: { label: "Start a project", href: "#contact" },
  secondaryCta: { label: "Explore my work", href: "#projects" },
  proof: "Apps live on the App Store & Google Play",
};

export const navItems = [
  { name: "About", href: "#about" },
  { name: "Services", href: "#services" },
  { name: "Work", href: "#projects" },
  { name: "Experience", href: "#experience" },
  { name: "Stack", href: "#skills" },
  { name: "Process", href: "#process" },
  { name: "Contact", href: "#contact" },
];

export const navCta = { label: "Start a project", href: "#contact" };

/** The framed line in the scene between hero and About. */
export const portal = {
  headline: "Turning ideas into digital reality",
};

export const about = {
  statement: "I'm Luqman, a full-stack engineer shipping production web and mobile apps since 2023.",
  paragraphs: [
    "I work across the whole product: MongoDB, Express and Node.js on the server, React and Next.js on the web, and React Native for iOS and Android. Most of what I've built is real-time — live chat, instant updates, notifications and maps — inside small teams where shipping mattered.",
    "Today I'm at Contrive Solutions, where I work across the MERN stack and own the Saleem Mosque Finder app end to end, from feature planning to App Store and Google Play releases.",
  ],
  facts: [
    { value: "2023", label: "Shipping since" },
    { value: "11", label: "Products in this portfolio" },
    { value: "Mobile · Web · Desktop", label: "Platforms shipped" },
  ],
};

export type Service = {
  title: string;
  /** Where it runs, in a few words. */
  runsOn: string;
  /** The kinds of software, one card each. */
  builds: string[];
  /** The same in one sentence, for search engines and screen readers. */
  line: string;
};

export const servicesIntro = {
  heading: "What can I build for you?",
  sub: "Software for web, mobile and desktop.",
};

// Web, mobile, desktop: the section plays them in this order.
export const services: Service[] = [
  {
    title: "Web",
    runsOn: "Every screen size",
    builds: ["Websites", "Online stores", "Admin panels", "Booking systems"],
    line: "Websites, online stores, admin panels and booking systems.",
  },
  {
    title: "Mobile",
    runsOn: "iPhone and Android",
    builds: ["Chat apps", "Map apps"],
    line: "Chat, map and booking apps for iPhone and Android.",
  },
  {
    title: "Desktop",
    runsOn: "Windows, macOS, Linux",
    builds: ["Screen recorders", "Offline tools"],
    line: "Offline tools and screen recorders for Windows, macOS and Linux.",
  },
];

export type ProcessStep = {
  title: string;
  /** What happens in this stage. */
  text: string;
  /** What the client has at the end of it. Follows the words "You get". */
  result: string;
};

export const processIntro = {
  heading: "How a project runs",
  sub: "Three stages, and what you get from each one.",
};

export const process: ProcessStep[] = [
  {
    title: "Plan",
    text: "We start with your goals, your users and your limits. No code is written until we agree what to build.",
    result: "an agreed scope and a roadmap with clear milestones.",
  },
  {
    title: "Build",
    text: "I work in short cycles, so you see the product grow and can change direction early.",
    result: "working demos and regular progress updates.",
  },
  {
    title: "Launch",
    text: "I test everything, put it live and submit it to the app stores. Then I keep fixing and improving it.",
    result: "a live product, and support after launch.",
  },
];

// `layer` names the part of an app each group builds; the skills section stacks them from UI / UX down to Deployment.
export const skills = [
  {
    category: "Frontend",
    layer: "What the screens are built with",
    items: ["React.js", "React Native", "Next.js", "TypeScript", "Tailwind CSS", "Ant Design", "Material UI", "Bootstrap", "Aceternity UI", "Formik & Yup"],
  },
  {
    category: "State Management",
    layer: "How the app remembers",
    items: ["Context API", "Redux", "Redux Toolkit", "Redux Thunk", "Redux Saga", "React Query", "Zustand"],
  },
  {
    category: "Real-time & APIs",
    layer: "How it talks, live",
    items: ["Socket.io", "Pusher", "Firebase", "Supabase", "REST APIs", "WebSockets", "GraphQL"],
  },
  {
    category: "Backend",
    layer: "The servers and data behind the screens",
    items: ["Node.js", "Express.js", "MongoDB", "Ruby on Rails", "KeystoneJS", "Laravel"],
  },
  {
    category: "Deployment",
    layer: "Where it ships",
    items: ["Vercel", "Netlify", "GoDaddy", "Hostinger", "Google Play Store", "Apple App Store"],
  },
  {
    category: "UI / UX",
    layer: "The part people touch",
    items: ["Responsive Design", "Animations & Transitions", "Modern UI Libraries", "Component Design", "MVC / MVVM Structure"],
  },
];

export const experienceIntro = "Four teams since 2023, from agency client work to owning a product.";

export const experience = [
  {
    year: "2026",
    period: "2026 – Present",
    role: "MERN Stack & React Native Developer",
    company: "Contrive Solutions",
    summary: "Joined as a React.js developer; now work across the MERN stack and own the company's mobile app.",
    points: [
      "Build and maintain full stack web features with MongoDB, Express.js, React.js and Node.js.",
      "Own the Saleem Mosque Finder mobile app solo, a React Native Expo project shipped to Android and iOS.",
      "Handle the mobile release cycle end to end, from feature planning and API integration to Google Play and App Store submissions.",
    ],
  },
  {
    year: "2025",
    period: "2025 – 2026",
    role: "React.js & React Native Developer",
    company: "Adroid IT Solutions",
    summary: "Led front-end work on web and mobile products with React.js and React Native.",
    points: [
      "Built the front end of several web and mobile products.",
      "Integrated an AI chatbot and real-time notifications into client products.",
      "Worked with backend teams on Node.js, KeystoneJS and Laravel integrations.",
    ],
  },
  {
    year: "2024",
    period: "2024 – 2025",
    role: "React Native Developer",
    company: "AppCrates",
    summary: "Built and maintained production React and React Native apps.",
    points: [
      "Built responsive UI components for web and mobile.",
      "Simplified state management and component structure to speed up feature work.",
      "Shipped features alongside design and backend teammates.",
    ],
  },
  {
    year: "2023",
    period: "2023 – 2024",
    role: "React.js & React Native Developer",
    company: "Al-Salam Tech House",
    summary: "Built CRM web applications and a ride-booking mobile app.",
    points: [
      "Developed CRM web applications with React.",
      "Built a ride-booking mobile app with React Native.",
      "Worked on performance, UI polish and state management.",
    ],
  },
];

/** A project as a building in the city: what its sign and the info bar say, and the short text in the room behind its window. */
export type CityText = {
  id: string;
  line: string;
  role: string;
  /** The small words on the building itself. */
  sign: string;
  about: string;
  part: string;
  does: string[];
  note?: string;
};

export type Project = {
  title: string;
  type: string;
  platform: "mobile" | "web" | "all" | "desktop";
  description: string;
  tech: string[];
  cover: string;
  logo: string;
  coverAlt: string;
  city: CityText;
  company?: string;
  demo?: string;
  appStore?: string;
  portal?: string;
  download?: string;
  context: string;
  contribution?: string;
  features: string[];
  featured?: { problem: string; solution: string; outcome: string };
  status: "live" | "private";
  note?: string;
};

// Links that failed a live check on 2026-10-31 are left out so a client never hits a dead page:
// Chirpbyte demo (Play Store 404), Skip2Beat company site and Ace Live demo (domain does not resolve).
// Chirpbyte now links its App Store listing instead. Kroolo Play Store listing verified 2026-11-14.
export const projectsIntro = {
  title: "Project City",
  sub: "Most of these projects are live on the App Store, Google Play or the web, and one is a free app for Linux.",
};

/** The empty plot at the end of the city: the visitor's own project. */
export const nextProject: { title: string; city: CityText } = {
  title: "Your project",
  city: {
    id: "yours",
    line: "Empty plot. Not built yet.",
    role: "Start a project",
    sign: "goes here",
    about: "Every other building in this city is a product somebody needed. Tell me what you need, and this plot gets a name.",
    part: "Not built yet.",
    does: ["Websites and web apps", "Mobile apps for iPhone and Android", "Desktop apps"],
  },
};

export const projects: Project[] = [
  {
    title: "Saleem Mosque Finder",
    type: "Mosque & Prayer Location Finder App",
    platform: "mobile",
    description: "A prayer location finder for Muslims: find nearby mosques and prayer areas, request new locations or edits, and join or start congregations for the next prayer.",
    tech: ["Expo React Native", "Ruby on Rails", "Redux", "Firebase", "TypeScript"],
    cover: "/Projects/covers/saleem.webp",
    logo: "/Projects/icons/saleem.webp",
    coverAlt: "Three Saleem app screens: a mosque map, active congregation prayers and a form to propose a prayer location",
    city: {
      id: "saleem",
      line: "Mobile app. Finds a mosque near you.",
      role: "Sole mobile engineer",
      sign: "Mobile app. Sole engineer",
      about: "Find nearby mosques and prayer areas, add missing ones, and pray the next prayer together with others.",
      part: "Sole mobile engineer. I built the app, connected it to the API and released it on both stores.",
      does: ["Map of mosques and prayer areas", "Start or join a group for the next prayer", "Suggest new places or fix old ones"],
    },
    demo: "https://play.google.com/store/apps/details?id=com.akhie.saleem&hl=en",
    appStore: "https://apps.apple.com/us/app/saleem-mosque-finder/id6760958351",
    context: "Contrive Solutions · sole mobile engineer",
    contribution: "Sole mobile engineer: built the Expo React Native app, integrated it with the Ruby on Rails API, and handled releases to Google Play and the App Store.",
    features: ["Map of nearby mosques and prayer areas", "Propose new locations or edits to existing ones", "Start or join a congregation for the next prayer"],
    featured: {
      problem: "Muslims who are travelling or new to an area need to find a place to pray, and to know whether others are about to pray there.",
      solution: "A location-first app: find nearby mosques and prayer areas, suggest missing ones, and gather a congregation for the next prayer.",
      outcome: "Live on Google Play and the App Store.",
    },
    status: "live",
  },
  {
    title: "NexGen Tracker",
    type: "Vehicle Tracking Company Website",
    platform: "web",
    description: "The website for NexGen Tracker, a GPS vehicle-tracking company in Pakistan: what the service is, its features, how it works and how to get in touch, with a sign-in to the separate web app where customers track their vehicles.",
    tech: ["Astro.js", "Three.js", "Tailwind CSS"],
    cover: "/Projects/covers/nexgen.webp",
    logo: "/Projects/icons/nexgen.webp",
    coverAlt: "NexGen Tracker homepage: a headline about a GPS tracker for your car or bike, with a tracking web app and phone app preview",
    city: {
      id: "nexgen",
      line: "Website for a GPS tracking company.",
      role: "Solo developer",
      sign: "Website. Solo developer",
      about: "The website of a GPS vehicle tracking company in Pakistan: what the service does, how it is fitted and how to get in touch.",
      part: "Solo developer. I built and deployed the whole website.",
      does: ["Explains live location, zone alerts and route replay", "How it works, questions and answers", "Contact by form, phone and WhatsApp"],
    },
    demo: "https://nexgentracker.com/",
    portal: "https://app.nexgentracker.com/",
    context: "Web project",
    features: ["Service information: live location, zone alerts, route replay and over-speed alerts", "How-it-works walkthrough and FAQ", "Sign-in link to the separate tracking web app", "Contact form, phone and WhatsApp"],
    featured: {
      problem: "Car and bike owners want to know where their vehicle is, and to be alerted when it leaves a zone or crosses a speed limit.",
      solution: "A company website that explains the tracking service and how it is fitted, with a sign-in to the separate web app where customers track their vehicles.",
      outcome: "Live at nexgentracker.com.",
    },
    status: "live",
  },
  {
    title: "TFC Academy",
    type: "Academy Website & Certificate Platform",
    platform: "web",
    description: "A website and certificate platform for Two Fast Computer College in Daska: a course catalogue, student certificates they can look up by ID, teacher bulk certificate management from Excel and PDF files, and admin course management.",
    tech: ["Next.js", "Tailwind CSS"],
    cover: "/Projects/covers/tfc.webp",
    logo: "/Projects/icons/tfc.webp",
    coverAlt: "Two Fast Computer College homepage: a headline about learning computer skills, over a photo of a classroom lab, with course and student counts",
    city: {
      id: "tfc",
      line: "College website. Certificates by student ID.",
      role: "Solo developer",
      sign: "Website. Solo developer",
      about: "A computer college website where a student types an ID and gets the certificate, ready to print and verify.",
      part: "Solo developer. I built the full platform, staff tools included.",
      does: ["Course list with length and fee", "Certificates by student ID, checked by QR code", "Teachers upload certificates from Excel and PDF"],
    },
    demo: "https://tfcacademy.vercel.app/",
    context: "Web project",
    features: ["Course catalogue with duration and fee for each course", "Students look up their certificate by ID to print or download it, with QR verification", "Teachers manage certificates in bulk from Excel and PDF files", "Admins manage courses"],
    status: "live",
    note: "Teacher and admin tools are behind a staff login.",
  },
  {
    title: "Chirpbyte",
    type: "Customer Support & Engagement App",
    platform: "mobile",
    description: "A mobile app for chatting with website/social visitors, handling their issues, and scheduling meetings.",
    tech: ["React Native", "Notifee", "Socket.io", "Pusher"],
    cover: "/Projects/covers/chirpbyte.webp",
    logo: "/Projects/icons/chirpbyte.webp",
    coverAlt: "Three Chirpbyte app screens: a visitor dashboard, live conversations and a customer chat",
    city: {
      id: "chirpbyte",
      line: "Mobile app. Chat with website visitors.",
      role: "React Native, in a team",
      sign: "Mobile app",
      about: "Support teams talk to website and social media visitors, solve their problems and book meetings.",
      part: "React Native developer in a team: live conversations, instant updates and push notifications.",
      does: ["Live chat with visitors", "Push notifications", "Visitor dashboard and meetings"],
    },
    company: "https://chirpbyte.com/",
    appStore: "https://apps.apple.com/us/app/chirpbyte/id6670273736",
    context: "Team project",
    contribution: "React Native development of the mobile app: live conversations, real-time updates with Socket.io and Pusher, and push notifications with Notifee.",
    features: ["Live chat with website and social-media visitors", "Real-time conversation updates and push notifications", "Visitor dashboard and meeting scheduling"],
    status: "live",
  },
  {
    title: "Skip2Beat",
    type: "Social Fitness & Workout Tracking App",
    platform: "mobile",
    description: "A fitness app that combines guided 7-minute workouts with music, real-time chat, and geolocation to connect, compete, and stay motivated with friends.",
    tech: ["React Native", "Socket.io", "Google Maps"],
    cover: "/Projects/covers/skip2beat.webp",
    logo: "/Projects/icons/skip2beat.webp",
    coverAlt: "Three Skip2Beat app screens: workouts, a live session and a map of nearby members",
    city: {
      id: "skip2beat",
      line: "Mobile app. 7-minute workouts.",
      role: "React Native, in a team",
      sign: "Mobile app",
      about: "Short guided workouts set to music, with chat and a map to train and compete with friends.",
      part: "React Native developer in a team: workouts, live chat and location.",
      does: ["Guided 7-minute workouts", "Chat between members", "Members near you on a map"],
    },
    demo: "https://play.google.com/store/apps/details?id=com.skip2beat.app&hl=en",
    context: "Team project",
    contribution: "React Native development: guided workout flows, real-time chat with Socket.io, and location features with Google Maps.",
    features: ["Guided 7-minute workouts set to music", "Real-time chat between members", "Nearby members on a map, to connect and compete"],
    status: "live",
  },
  {
    title: "Kroolo",
    type: "Management & Team Collaboration App",
    platform: "mobile",
    description: "A project management platform that lets teams organize tasks, manage roles, and collaborate through real-time chat and group communication.",
    tech: ["React Native", "Socket.io", "Firebase", "Google / Apple / Facebook Login"],
    cover: "/Projects/covers/kroolo.webp",
    logo: "/Projects/icons/kroolo.webp",
    coverAlt: "Three Kroolo app screens showing task lists and a calendar",
    city: {
      id: "kroolo",
      line: "Mobile app for team tasks and chat.",
      role: "React Native, in a team",
      sign: "Mobile app",
      about: "Teams organise tasks, manage roles and talk to each other in real time.",
      part: "React Native developer in a team: tasks, roles, live chat and login.",
      does: ["Tasks, roles and team spaces", "Group and direct chat", "Google, Apple and Facebook sign-in"],
    },
    company: "https://kroolo.com/",
    demo: "https://play.google.com/store/apps/details?id=com.kroolo.app&hl=en",
    context: "Team project",
    contribution: "React Native development: task and role management, real-time chat, and Google, Apple and Facebook sign-in.",
    features: ["Tasks, roles and team spaces", "Real-time group and direct chat", "Google, Apple and Facebook sign-in"],
    status: "live",
  },
  {
    title: "Health In Mobile",
    type: "Health & Fitness Motivation App",
    platform: "mobile",
    description: "A mobile app designed to encourage healthy habits through motivation and guided lifestyle changes to prevent and manage chronic diseases.",
    tech: ["Expo React Native", "KeystoneJS", "Google Magic Link"],
    cover: "/Projects/covers/health.webp",
    logo: "/Projects/icons/health.webp",
    coverAlt: "Three Health In Mobile app screens with health tips and reminders",
    city: {
      id: "health",
      line: "Mobile app for healthy habits.",
      role: "React Native, in a team",
      sign: "Mobile app",
      about: "Encourages healthy habits with motivation, guided lifestyle content and reminders.",
      part: "React Native developer in a team, with a KeystoneJS backend.",
      does: ["Guided lifestyle content", "Habit reminders", "Sign-in without a password"],
    },
    demo: "https://play.google.com/store/apps/details?id=org.hksr.healthinmobile&hl=en",
    context: "Team project",
    contribution: "Expo React Native development with a KeystoneJS backend and Google magic-link sign-in.",
    features: ["Motivation and guided lifestyle content", "Habit reminders", "Passwordless magic-link sign-in"],
    status: "live",
  },
  {
    title: "AlSalaam Tourism",
    type: "Tour & Event Booking Web Application",
    platform: "all",
    description: "A tour and event booking platform that lets users discover, compare, and book curated travel experiences.",
    tech: ["Next.js", "Tailwind CSS", "Ant Design"],
    cover: "/Projects/covers/alsalaam.webp",
    logo: "/Projects/icons/alsalaam.webp",
    coverAlt: "AlSalaam Tourism homepage with a travel booking search bar",
    city: {
      id: "alsalaam",
      line: "Website for booking tours in Dubai.",
      role: "Front end, in a team",
      sign: "Website",
      about: "Travellers find, compare and book tours and events in Dubai.",
      part: "Front-end developer in a team, built with Next.js.",
      does: ["Browse and compare tours", "Search by date and guests", "Works on phone and computer"],
    },
    demo: "https://alsalaamtourism.com/",
    context: "Team project",
    contribution: "Front-end development in Next.js with Tailwind CSS and Ant Design.",
    features: ["Browse and compare curated tours and events", "Booking search", "Responsive on web and mobile"],
    status: "live",
  },
  {
    title: "Primax Portal",
    type: "Role-Based Data Management Web Application",
    platform: "web",
    description: "A web platform that allows admins, brokers, telemarketers, account managers, and data managers to manage, track, and organize business data efficiently.",
    tech: ["Laravel", "Vite", "Bootstrap", "MySQL"],
    cover: "/Projects/covers/primax.webp",
    logo: "/Projects/icons/primax.webp",
    coverAlt: "Primax Portal sign-in screen",
    city: {
      id: "primax",
      line: "Web app for records.",
      role: "Front-end developer",
      sign: "Web app",
      about: "Admins, brokers, telemarketers and managers each get their own view of the same business data.",
      part: "Front-end work on a Laravel and Bootstrap portal.",
      does: ["A separate view for each role", "Track and organise records"],
      note: "It is behind a login, so only the sign-in page is shown. More screens on request.",
    },
    demo: "https://primaxportal.com/login",
    context: "Client portal · login-gated",
    contribution: "Front-end work on a Laravel and Bootstrap portal with role-based views.",
    features: ["Separate views for admins, brokers, telemarketers, account and data managers", "Track and organize business records", "Role-based access"],
    status: "live",
    note: "Login-gated client system; screens available on request.",
  },
  {
    title: "Ace Live",
    type: "Live Streaming & Interactive Chat Web Application",
    platform: "all",
    description: "A platform where users can watch live streams, chat in real time, and interact with streamers who can manage or promote participants.",
    tech: ["React.js", "KeystoneJS", "TypeScript", "OBS", "Supabase", "GraphQL", "Prisma", "MySQL"],
    cover: "/Projects/covers/acelive.webp",
    logo: "/Projects/icons/acelive.webp",
    coverAlt: "Ace Live title artwork with a live badge and audio bars",
    city: {
      id: "acelive",
      line: "Web app for live streams.",
      role: "Front-end developer",
      sign: "Web app",
      about: "People watch live streams and chat in real time. Streamers manage and promote the people who join.",
      part: "Front-end developer in React and TypeScript.",
      does: ["Live streams with real-time chat", "Streamers manage and promote guests"],
      note: "Private client project, so only its title picture is shown.",
    },
    context: "Private client build",
    contribution: "Front-end development in React and TypeScript, working against a KeystoneJS/GraphQL backend with Supabase.",
    features: ["Watch live streams with real-time chat", "Streamers can manage and promote participants"],
    status: "private",
    note: "Private build, not publicly launched.",
  },
  {
    title: "Frameo",
    type: "Screenshot & Screen Recording App",
    platform: "desktop",
    description: "An offline screenshot and screen-recording app for Linux Mint: capture the screen, a window or a region, draw on it, record with sound, then trim or compress the video. Its own controls never appear in the capture.",
    tech: ["Tauri", "Rust", "JavaScript", "C", "FFmpeg"],
    cover: "/Projects/covers/frameo.webp",
    logo: "/Projects/icons/frameo.webp",
    coverAlt: "Frameo's trim window: a screen recording above a timeline, with the part to keep marked and an Export button",
    city: {
      id: "frameo",
      line: "Desktop app. Records your screen.",
      role: "My own project",
      sign: "Desktop app, my own",
      about: "Screenshots and screen recording for Linux Mint. Draw on the screen, record with sound, then trim the video.",
      part: "My own project, free and open source.",
      does: ["Record a screen, a window or a part of it", "Draw and write on screenshots", "Trim and compress without internet"],
    },
    download: "https://github.com/Luqman-Khokhar/Frameo/releases",
    context: "Personal project · open source",
    features: ["Record the screen with system sound and microphone, and draw on it while recording", "Screenshots of the full screen, a window or a region, with arrows, text and pixelate", "Trim, split and compress videos without going online"],
    status: "live",
    note: "Runs on Linux Mint (Cinnamon on X11). Free, under the MIT licence.",
  },
];

/** A project's public links, the store or live site first. */
export const projectLinks = (project: Pick<Project, "demo" | "company" | "appStore" | "portal" | "download">) => [
  ...(project.demo ? [{ href: project.demo, label: project.demo.includes("play.google.com") ? "Open on Google Play" : project.demo.endsWith("/login") ? "Open sign-in page" : "Visit live site" }] : []),
  ...(project.appStore ? [{ href: project.appStore, label: "Open on App Store" }] : []),
  ...(project.portal ? [{ href: project.portal, label: "Tracking portal" }] : []),
  ...(project.company ? [{ href: project.company, label: "Company site" }] : []),
  ...(project.download ? [{ href: project.download, label: "Download for Linux" }] : []),
];

export const platformLabel: Record<Project["platform"], string> = {
  mobile: "Mobile",
  web: "Web",
  all: "Web + Mobile",
  desktop: "Linux desktop",
};

/** What a detail sheet shows: a project, or anything shaped like one. */
export type CaseSheet = Omit<Project, "cover" | "logo" | "coverAlt" | "context" | "contribution" | "features" | "featured" | "status" | "note"> &
  Partial<Pick<Project, "context" | "contribution" | "features" | "featured" | "status" | "note">> & {
  cover?: string;
  coverAlt?: string;
  techLabel?: string;
  links?: { href: string; label: string }[];
};

export type TableCard = {
  label: string;
  title: string;
  sub: string;
  accent?: string;
  note?: string;
  sheet: CaseSheet;
};

const projectNamed = (title: string) => projects.find((p) => p.title === title) as Project;

// The projects table holds the eleven projects.
export const tableCards: TableCard[] = [
  { label: "Prayer Finder", title: "Saleem", sub: "Mobile App", sheet: projectNamed("Saleem Mosque Finder") },
  { label: "Vehicle Tracking", title: "NexGen Tracker", sub: "Web App", sheet: projectNamed("NexGen Tracker") },
  { label: "Academy Platform", title: "TFC Academy", sub: "Web App", sheet: projectNamed("TFC Academy") },
  { label: "Customer Support", title: "Chirpbyte", sub: "Mobile App", sheet: projectNamed("Chirpbyte") },
  { label: "Social Fitness", title: "Skip2Beat", sub: "Mobile App", note: "React Native, Socket.io, Google Maps", sheet: projectNamed("Skip2Beat") },
  { label: "Team Collaboration", title: "Kroolo", sub: "Mobile App", accent: "Live Chat", note: "React Native, Socket.io, Firebase", sheet: projectNamed("Kroolo") },
  { label: "Health & Fitness", title: "Health In Mobile", sub: "Mobile App", sheet: projectNamed("Health In Mobile") },
  { label: "Travel Booking", title: "AlSalaam Tourism", sub: "Web + Mobile", sheet: projectNamed("AlSalaam Tourism") },
  { label: "Data Management", title: "Primax Portal", sub: "Web App", sheet: projectNamed("Primax Portal") },
  { label: "Live Streaming", title: "Ace Live", sub: "Web + Mobile", sheet: projectNamed("Ace Live") },
  { label: "Screen Recording", title: "Frameo", sub: "Desktop App", sheet: projectNamed("Frameo") },
];

// A store is proof when the project's demo link is its listing there.
const STORE_HOSTS: Record<string, string> = { "Google Play Store": "play.google.com", "Apple App Store": "apps.apple.com" };

/** The project cards whose tech list names this skill. Stat cards don't count: only a shipped project is proof. */
export const cardsUsing = (skill: string): TableCard[] =>
  tableCards.filter((card) => {
    if (!projects.includes(card.sheet as Project)) return false;
    const host = STORE_HOSTS[skill];
    if (host) return [(card.sheet as Project).demo, (card.sheet as Project).appStore].some((link) => link?.includes(host));
    return card.sheet.tech.some((tech) => tech.includes(skill));
  });

export const contact = {
  heading: "Let's Build",
  intro: "Tell me about your idea, and let's explore how to bring it to life.",
  helper: "A few lines on what you're building, who it's for and when you'd like to launch is plenty.",
  projectTypes: ["Web app", "Mobile app", "Desktop app", "Not sure yet"],
  submit: "Let's talk",
  // Kept for the current contact layout until the contact section is redesigned.
  connect: "Let's connect!",
  connectBody: "I'm always open to discussing new projects, creative ideas, or opportunities to be part of your vision.",
  subject: "Portfolio enquiry",
};
