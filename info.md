---
doc: portfolio-content-source
owner: Muhammad Luqman Khokhar
purpose: Single source of truth for all portfolio content. Use it to build or restyle the site in any theme, and for AI models to read about the owner and projects.
updated: 2026-11-14
---

# Muhammad Luqman Khokhar — Portfolio Content

> Theme-independent content. Any theme/design must render this data as-is. When site content changes, update this file first.

## 1. Identity

| Field | Value |
|---|---|
| Full name | Muhammad Luqman Khokhar |
| Short name | Luqman |
| Role | Full Stack Software Engineer |
| Shipping since | 2023 |
| Location | Daska City, Pakistan |
| Email | mluqmangn@gmail.com |
| Phone | +92 3016630613 |
| GitHub | https://github.com/Luqman-Khokhar |
| LinkedIn | https://www.linkedin.com/in/mluqmangn/ |
| Live site | https://muhammadluqmankhokhar.vercel.app/ |
| Availability | Remote · PKT (UTC+5) |
| CV file | `/CV/Muhammad_Luqman_Khokhar_Universal_CV.pdf` (in `public/`) |
| Profile image | `/about-removebg.png` (in `public/`) |

## 2. Site copy

- **Page title:** Muhammad Luqman Khokhar
- **Meta description:** Portfolio of a Full Stack Software Engineer building web and mobile applications with the MERN stack and React Native.
- **OG title:** Full Stack Software Engineer | Portfolio
- **Hero eyebrow:** Full-Stack Software Engineer · Web & Mobile
- **Hero headline (visible h1):** I build and ship web and mobile products.
- **Hero sub:** From scalable web apps to store-ready iOS and Android apps, I take products from idea to launch: database, API, interface and release.
- **Hero CTAs:** Start a project (→ `#contact`), Explore my work (→ `#projects`)
- **Hero proof line:** Apps live on the App Store & Google Play · Remote · PKT (UTC+5)
- **Footer:** © {year} Muhammad Luqman Khokhar. All rights reserved.
- **Nav items (page order):** About `#about`, Services `#services`, Work `#projects`, Experience `#experience`, Stack `#skills`, Process `#process`, Contact `#contact`. Nav CTA: Start a project (→ `#contact`)
- **Page order:** Hero `#home`, About, Services, Work, Experience, Stack, Process, Contact

## 3. About

**Statement:** I'm Luqman, a full-stack engineer shipping production web and mobile apps since 2023.

**Paragraph 1:** I work across the whole product: MongoDB, Express and Node.js on the server, React and Next.js on the web, and React Native for iOS and Android. Most of what I've built is real-time — live chat, instant updates, notifications and maps — inside small teams where shipping mattered.

**Paragraph 2:** Today I'm at Contrive Solutions, where I work across the MERN stack and own the Saleem Mosque Finder app end to end, from feature planning to App Store and Google Play releases.

**Facts:**

| Value | Label |
|---|---|
| 2023 | Shipping since |
| 11 | Products in this portfolio |
| Mobile · Web · Desktop (one line) | Platforms shipped |

## 3b. Services

Heading: What can I build for you? Sub: Software for web, mobile and desktop.

| Platform | Runs on | Cards | In one line |
|---|---|---|---|
| Web | Every screen size | Websites, Online stores, Admin panels, Booking systems | Websites, online stores, admin panels and booking systems. |
| Mobile | iPhone and Android | Chat apps, Map apps | Chat, map and booking apps for iPhone and Android. |
| Desktop | Windows, macOS, Linux | Screen recorders, Offline tools | Offline tools and screen recorders for Windows, macOS and Linux. |

The section ("Not built yet", code in `src/components/site/notbuilt/`) arrives as an unstyled page and builds itself while the visitor scrolls: plain page, cards, online store, phone app, desktop app. The Projects folder on the desktop opens into Work. "Get it built" fills in the contact form with the name, platform and message the visitor gave.

- **First line on the plain page:** It isn't broken. It isn't built yet. Keep scrolling.
- **Chat answers:** Map: "Like Saleem, my mosque finder on both app stores." Booking: "Pick a time." Chat: "You are using one. I have built live chat into Chirpbyte and Kroolo too."
- **Last line on the desktop:** You built this in {seconds} seconds. (the visitor's real time)

## 3c. Process

Heading: How a project runs. Sub: Three stages, and what you get from each one.

| Stage | What happens | You get |
|---|---|---|
| Plan | We start with your goals, your users and your limits. No code is written until we agree what to build. | an agreed scope and a roadmap with clear milestones. |
| Build | I work in short cycles, so you see the product grow and can change direction early. | working demos and regular progress updates. |
| Launch | I test everything, put it live and submit it to the app stores. Then I keep fixing and improving it. | a live product, and support after launch. |

The section is a staircase in the city's style: Plan, Build and Launch are three steps going up. The visitor's own building, "Your project" from the city, stands on each one: a dashed plan, half built with a crane, then open with a flag. On phones and tablets the stairs come first, then the three stages in the same colours. It has no animation. Code: `ProcessSection.tsx`, `processBuildings.ts` and `process.css` in `src/components/site/`.

## 4. Skills

| Category | Layer | Skills |
|---|---|---|
| Frontend | What the screens are built with | React.js, React Native, Next.js, TypeScript, Tailwind CSS, Ant Design, Material UI, Bootstrap, Aceternity UI, Formik & Yup |
| State Management | How the app remembers | Context API, Redux, Redux Toolkit, Redux Thunk, Redux Saga, React Query, Zustand |
| Real-time & APIs | How it talks, live | Socket.io, Pusher, Firebase, Supabase, REST APIs, WebSockets, GraphQL |
| Backend | The servers and data behind the screens | Node.js, Express.js, MongoDB, Ruby on Rails, KeystoneJS, Laravel |
| Deployment | Where it ships | Vercel, Netlify, GoDaddy, Hostinger, Google Play Store, Apple App Store |
| UI / UX | The part people touch | Responsive Design, Animations & Transitions, Modern UI Libraries, Component Design, MVC / MVVM Structure |

The skills section shows the six groups as the layers of one app, top to bottom: UI / UX, Frontend, State Management, Real-time & APIs, Backend, Deployment.

## 5. Work experience (newest first)

Intro: Four teams since 2023, from agency client work to owning a product.

### MERN Stack & React Native Developer — Contrive Solutions
- **Period:** 2026 – Present (current)
- **Summary:** Joined as a React.js developer; now work across the MERN stack and own the company's mobile app.
- Build and maintain full stack web features with MongoDB, Express.js, React.js and Node.js.
- Own the Saleem Mosque Finder mobile app solo, a React Native Expo project shipped to Android and iOS.
- Handle the mobile release cycle end to end, from feature planning and API integration to Google Play and App Store submissions.

### React.js & React Native Developer — Adroid IT Solutions
- **Period:** 2025 – 2026
- **Summary:** Led front-end work on web and mobile products with React.js and React Native.
- Built the front end of several web and mobile products.
- Integrated an AI chatbot and real-time notifications into client products.
- Worked with backend teams on Node.js, KeystoneJS and Laravel integrations.

### React Native Developer — AppCrates
- **Period:** 2024 – 2025
- **Summary:** Built and maintained production React and React Native apps.
- Built responsive UI components for web and mobile.
- Simplified state management and component structure to speed up feature work.
- Shipped features alongside design and backend teammates.

### React.js & React Native Developer — Al-Salam Tech House
- **Period:** 2023 – 2024
- **Summary:** Built CRM web applications and a ride-booking mobile app.
- Developed CRM web applications with React.
- Built a ride-booking mobile app with React Native.
- Worked on performance, UI polish and state management.

## 6. Projects

`platform`: `mobile` | `web` | `all` (web + mobile). Images live in `public/Projects/`. Order below = display order on the site.

### 1. Saleem Mosque Finder
- **Type:** Mosque & Prayer Location Finder App
- **Platform:** mobile
- **Status:** live
- **Context:** Contrive Solutions · sole mobile engineer
- **Description:** A prayer location finder for Muslims: find nearby mosques and prayer areas, request new locations or edits, and join or start congregations for the next prayer.
- **My role:** Sole mobile engineer: built the Expo React Native app, integrated it with the Ruby on Rails API, and handled releases to Google Play and the App Store.
- **Key features:** Map of nearby mosques and prayer areas; Propose new locations or edits to existing ones; Start or join a congregation for the next prayer
- **Tech:** Expo React Native, Ruby on Rails, Redux, Firebase, TypeScript
- **Image:** `/Projects/covers/saleem.webp (App Store screenshots)`
- **Google Play:** https://play.google.com/store/apps/details?id=com.akhie.saleem&hl=en
- **App Store:** https://apps.apple.com/us/app/saleem-mosque-finder/id6760958351
- **Problem:** Muslims who are travelling or new to an area need to find a place to pray, and to know whether others are about to pray there.
- **Solution:** A location-first app: find nearby mosques and prayer areas, suggest missing ones, and gather a congregation for the next prayer.
- **Outcome:** Live on Google Play and the App Store.

### 2. NexGen Tracker
- **Type:** Vehicle Tracking Company Website
- **Platform:** web
- **Status:** live
- **Context:** Web project
- **Description:** The website for NexGen Tracker, a GPS vehicle-tracking company in Pakistan: what the service is, its features, how it works and how to get in touch, with a sign-in to the separate web app where customers track their vehicles.
- **My role:** (not stated; omitted, not shown on the site)
- **Key features:** Service information: live location, zone alerts, route replay and over-speed alerts; How-it-works walkthrough and FAQ; Sign-in link to the separate tracking web app; Contact form, phone and WhatsApp
- **Tech:** Astro.js, Three.js, Tailwind CSS
- **Image:** `/Projects/covers/nexgen.webp` (screenshot of the live site)
- **Live site:** https://nexgentracker.com/
- **Tracking portal:** https://app.nexgentracker.com/
- **Problem:** Car and bike owners want to know where their vehicle is, and to be alerted when it leaves a zone or crosses a speed limit.
- **Solution:** A company website that explains the tracking service and how it is fitted, with a sign-in to the separate web app where customers track their vehicles.
- **Outcome:** Live at nexgentracker.com.

### 3. TFC Academy
- **Type:** Academy Website & Certificate Platform
- **Platform:** web
- **Status:** live
- **Context:** Web project
- **Description:** A website and certificate platform for Two Fast Computer College in Daska: a course catalogue, student certificates they can look up by ID, teacher bulk certificate management from Excel and PDF files, and admin course management.
- **My role:** (not stated; omitted)
- **Key features:** Course catalogue with duration and fee for each course; Students look up their certificate by ID to print or download it, with QR verification; Teachers manage certificates in bulk from Excel and PDF files; Admins manage courses
- **Tech:** Next.js, Tailwind CSS
- **Image:** `/Projects/covers/tfc.webp` (screenshot of the live site)
- **Live site:** https://tfcacademy.vercel.app/
- **Note:** Teacher and admin tools are behind a staff login.

### 4. Chirpbyte
- **Type:** Customer Support & Engagement App
- **Platform:** mobile
- **Status:** live
- **Context:** Team project
- **Description:** A mobile app for chatting with website/social visitors, handling their issues, and scheduling meetings.
- **My role:** React Native development of the mobile app: live conversations, real-time updates with Socket.io and Pusher, and push notifications with Notifee.
- **Key features:** Live chat with website and social-media visitors; Real-time conversation updates and push notifications; Visitor dashboard and meeting scheduling
- **Tech:** React Native, Notifee, Socket.io, Pusher
- **Image:** `/Projects/covers/chirpbyte.webp (App Store screenshots)`
- **Company site:** https://chirpbyte.com/
- **App Store:** https://apps.apple.com/us/app/chirpbyte/id6670273736

### 5. Skip2Beat
- **Type:** Social Fitness & Workout Tracking App
- **Platform:** mobile
- **Status:** live
- **Context:** Team project
- **Description:** A fitness app that combines guided 7-minute workouts with music, real-time chat, and geolocation to connect, compete, and stay motivated with friends.
- **My role:** React Native development: guided workout flows, real-time chat with Socket.io, and location features with Google Maps.
- **Key features:** Guided 7-minute workouts set to music; Real-time chat between members; Nearby members on a map, to connect and compete
- **Tech:** React Native, Socket.io, Google Maps
- **Image:** `/Projects/covers/skip2beat.webp`
- **Google Play:** https://play.google.com/store/apps/details?id=com.skip2beat.app&hl=en

### 6. Kroolo
- **Type:** Management & Team Collaboration App
- **Platform:** mobile
- **Status:** live
- **Context:** Team project
- **Description:** A project management platform that lets teams organize tasks, manage roles, and collaborate through real-time chat and group communication.
- **My role:** React Native development: task and role management, real-time chat, and Google, Apple and Facebook sign-in.
- **Key features:** Tasks, roles and team spaces; Real-time group and direct chat; Google, Apple and Facebook sign-in
- **Tech:** React Native, Socket.io, Firebase, Google / Apple / Facebook Login
- **Image:** `/Projects/covers/kroolo.webp`
- **Company site:** https://kroolo.com/
- **Google Play:** https://play.google.com/store/apps/details?id=com.kroolo.app&hl=en (verified 2026-11-14)

### 7. Health In Mobile
- **Type:** Health & Fitness Motivation App
- **Platform:** mobile
- **Status:** live
- **Context:** Team project
- **Description:** A mobile app designed to encourage healthy habits through motivation and guided lifestyle changes to prevent and manage chronic diseases.
- **My role:** Expo React Native development with a KeystoneJS backend and Google magic-link sign-in.
- **Key features:** Motivation and guided lifestyle content; Habit reminders; Passwordless magic-link sign-in
- **Tech:** Expo React Native, KeystoneJS, Google Magic Link
- **Image:** `/Projects/covers/health.webp`
- **Google Play:** https://play.google.com/store/apps/details?id=org.hksr.healthinmobile&hl=en

### 8. AlSalaam Tourism
- **Type:** Tour & Event Booking Web Application
- **Platform:** all
- **Status:** live
- **Context:** Team project
- **Description:** A tour and event booking platform that lets users discover, compare, and book curated travel experiences.
- **My role:** Front-end development in Next.js with Tailwind CSS and Ant Design.
- **Key features:** Browse and compare curated tours and events; Booking search; Responsive on web and mobile
- **Tech:** Next.js, Tailwind CSS, Ant Design
- **Image:** `/Projects/covers/alsalaam.webp`
- **Live site:** https://alsalaamtourism.com/

### 9. Primax Portal
- **Type:** Role-Based Data Management Web Application
- **Platform:** web
- **Status:** live
- **Context:** Client portal · login-gated
- **Description:** A web platform that allows admins, brokers, telemarketers, account managers, and data managers to manage, track, and organize business data efficiently.
- **My role:** Front-end work on a Laravel and Bootstrap portal with role-based views.
- **Key features:** Separate views for admins, brokers, telemarketers, account and data managers; Track and organize business records; Role-based access
- **Tech:** Laravel, Vite, Bootstrap, MySQL
- **Image:** `/Projects/covers/primax.webp`
- **Login page:** https://primaxportal.com/login
- **Note:** Login-gated client system; screens available on request.

### 10. Ace Live
- **Type:** Live Streaming & Interactive Chat Web Application
- **Platform:** all
- **Status:** private
- **Context:** Private client build
- **Description:** A platform where users can watch live streams, chat in real time, and interact with streamers who can manage or promote participants.
- **My role:** Front-end development in React and TypeScript, working against a KeystoneJS/GraphQL backend with Supabase.
- **Key features:** Watch live streams with real-time chat; Streamers can manage and promote participants
- **Tech:** React.js, KeystoneJS, TypeScript, OBS, Supabase, GraphQL, Prisma, MySQL
- **Image:** `/Projects/covers/acelive.webp`
- **Note:** Private build, not publicly launched.

### 11. Frameo
- **Type:** Screenshot & Screen Recording App
- **Platform:** desktop (Linux only; Windows and macOS are not supported)
- **Status:** live
- **Context:** Personal project · open source
- **Description:** An offline screenshot and screen-recording app for Linux Mint: capture the screen, a window or a region, draw on it, record with sound, then trim or compress the video. Its own controls never appear in the capture.
- **My role:** (not stated; omitted, not shown on the site)
- **Key features:** Record the screen with system sound and microphone, and draw on it while recording; Screenshots of the full screen, a window or a region, with arrows, text and pixelate; Trim, split and compress videos without going online
- **Tech:** Tauri, Rust, JavaScript, C, FFmpeg
- **Image:** `/Projects/covers/frameo.webp` (screenshot of the app's trim window)
- **Download:** https://github.com/Luqman-Khokhar/Frameo/releases
- **Note:** Runs on Linux Mint (Cinnamon on X11). Free, under the MIT licence.

### Projects section copy
Title: Project City (no number in it, so it stays true when projects come or go). Sub (for screen readers and search engines): Most of these projects are live on the App Store, Google Play or the web, and one is a free app for Linux.

The section ("The City", code in `src/components/site/city/`) is one city at night, and every project is a building in it. Pointing at a building lights it up and darkens the rest, and the bar below says what it is and what my part was. A click goes in through its window to a room with the details; "Next" walks on to the next building in the order above. On phones the city swipes sideways. Room pictures are in `public/Projects/city/`, small copies for the street in `public/Projects/city/street/`. The city stands still for a short stretch of scrolling (70% of a screen, a full screen on touch) while its lights come on; the line above the bar shows how much of it is left.

- **Hint in the bar:** Every building is something I helped build. Point at one to light it up. Click to go inside. (touch: Swipe through the city. Tap a building to go inside.)
- **Buttons:** Go inside, Back to city, Next: {project}, Start a project. The link to a login page is called "Open sign-in page".

| Building | On the sign | In the bar | Role |
|---|---|---|---|
| Saleem Mosque Finder | Mobile app. Sole engineer | Mobile app. Finds a mosque near you. | Sole mobile engineer |
| NexGen Tracker | Website. Solo developer | Website for a GPS tracking company. | Solo developer |
| TFC Academy | Website. Solo developer | College website. Certificates by student ID. | Solo developer |
| Chirpbyte | Mobile app | Mobile app. Chat with website visitors. | React Native, in a team |
| Skip2Beat | Mobile app | Mobile app. 7-minute workouts. | React Native, in a team |
| Kroolo | Mobile app | Mobile app for team tasks and chat. | React Native, in a team |
| Health In Mobile | Mobile app | Mobile app for healthy habits. | React Native, in a team |
| AlSalaam Tourism | Website | Website for booking tours in Dubai. | Front end, in a team |
| Primax Portal | Web app | Web app for records. | Front-end developer |
| Ace Live | Web app | Web app for live streams. | Front-end developer |
| Frameo | Desktop app, my own | Desktop app. Records your screen. | My own project |
| Your project | goes here | Empty plot. Not built yet. | Start a project |

In the rooms:

- **Saleem Mosque Finder:** Find nearby mosques and prayer areas, add missing ones, and pray the next prayer together with others. Sole mobile engineer. I built the app, connected it to the API and released it on both stores. (Map of mosques and prayer areas; Start or join a group for the next prayer; Suggest new places or fix old ones)
- **NexGen Tracker:** The website of a GPS vehicle tracking company in Pakistan: what the service does, how it is fitted and how to get in touch. Solo developer. I built and deployed the whole website. (Explains live location, zone alerts and route replay; How it works, questions and answers; Contact by form, phone and WhatsApp)
- **TFC Academy:** A computer college website where a student types an ID and gets the certificate, ready to print and verify. Solo developer. I built the full platform, staff tools included. (Course list with length and fee; Certificates by student ID, checked by QR code; Teachers upload certificates from Excel and PDF)
- **Chirpbyte:** Support teams talk to website and social media visitors, solve their problems and book meetings. React Native developer in a team: live conversations, instant updates and push notifications. (Live chat with visitors; Push notifications; Visitor dashboard and meetings)
- **Skip2Beat:** Short guided workouts set to music, with chat and a map to train and compete with friends. React Native developer in a team: workouts, live chat and location. (Guided 7-minute workouts; Chat between members; Members near you on a map)
- **Kroolo:** Teams organise tasks, manage roles and talk to each other in real time. React Native developer in a team: tasks, roles, live chat and login. (Tasks, roles and team spaces; Group and direct chat; Google, Apple and Facebook sign-in)
- **Health In Mobile:** Encourages healthy habits with motivation, guided lifestyle content and reminders. React Native developer in a team, with a KeystoneJS backend. (Guided lifestyle content; Habit reminders; Sign-in without a password)
- **AlSalaam Tourism:** Travellers find, compare and book tours and events in Dubai. Front-end developer in a team, built with Next.js. (Browse and compare tours; Search by date and guests; Works on phone and computer)
- **Primax Portal:** Admins, brokers, telemarketers and managers each get their own view of the same business data. Front-end work on a Laravel and Bootstrap portal. (A separate view for each role; Track and organise records) Note: It is behind a login, so only the sign-in page is shown. More screens on request.
- **Ace Live:** People watch live streams and chat in real time. Streamers manage and promote the people who join. Front-end developer in React and TypeScript. (Live streams with real-time chat; Streamers manage and promote guests) Note: Private client project, so only its title picture is shown.
- **Frameo:** Screenshots and screen recording for Linux Mint. Draw on the screen, record with sound, then trim the video. My own project, free and open source. (Record a screen, a window or a part of it; Draw and write on screenshots; Trim and compress without internet)
- **Your project:** Every other building in this city is a product somebody needed. Tell me what you need, and this plot gets a name. Not built yet. (Websites and web apps; Mobile apps for iPhone and Android; Desktop apps)

### Projects table
Eleven cards, in `tableCards`: the eleven projects above with a short label each.

## 7. Contact section

- **Heading:** Let's Build
- **Intro:** Tell me about your idea, and let's explore how to bring it to life.
- **Helper:** A few lines on what you're building, who it's for and when you'd like to launch is plenty.
- **Project types:** Web app, Mobile app, Desktop app, Not sure yet
- **Email:** mluqmangn@gmail.com
- **Phone:** +92 3016630613
- **Location:** Daska City, Pakistan (Remote · PKT, UTC+5)
- **Socials:** GitHub, LinkedIn (URLs in section 1)
- **Form fields:** name, email, project type (optional), message (hidden subject: `Portfolio enquiry`). Submit button: Let's talk

## 8. Machine-readable summary

```json
{
  "name": "Muhammad Luqman Khokhar",
  "title": "Full Stack Software Engineer",
  "shippingSince": 2023,
  "location": "Daska City, Pakistan",
  "email": "mluqmangn@gmail.com",
  "phone": "+923016630613",
  "links": {
    "github": "https://github.com/Luqman-Khokhar",
    "linkedin": "https://www.linkedin.com/in/mluqmangn/",
    "site": "https://muhammadluqmankhokhar.vercel.app/"
  },
  "primaryStack": ["React.js", "React Native", "Node.js", "Express.js", "MongoDB", "Next.js", "TypeScript", "Redux Toolkit", "Socket.io", "Firebase"],
  "employers": ["Contrive Solutions (2026-present)", "Adroid IT Solutions (2025-2026)", "AppCrates (2024-2025)", "Al-Salam Tech House (2023-2024)"],
  "projects": ["Saleem Mosque Finder", "NexGen Tracker", "TFC Academy", "Chirpbyte", "Skip2Beat", "Kroolo", "Health In Mobile", "AlSalaam Tourism", "Primax Portal", "Ace Live", "Frameo"]
}
```

## 9. Rules for editing / reuse

- Keep this file theme-agnostic: no colors, fonts, or layout notes.
- The live design reads this data from `src/data/portfolio.ts`. Any new theme should import or copy from here, not invent content.
