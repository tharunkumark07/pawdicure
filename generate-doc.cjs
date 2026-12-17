const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
  convertInchesToTwip
} = require('docx');

async function generateDoc() {
  const primaryColor = "1E293B"; // Slate 800
  const accentColor = "0F766E";  // Teal 700
  const lightBg = "F8FAFC";      // Slate 50
  const borderGrey = "CBD5E1";   // Slate 300

  const cellBorder = {
    top: { style: BorderStyle.SINGLE, size: 4, color: borderGrey },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: borderGrey },
    left: { style: BorderStyle.SINGLE, size: 4, color: borderGrey },
    right: { style: BorderStyle.SINGLE, size: 4, color: borderGrey },
  };

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1),
            },
          },
        },
        children: [
          // Title
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: "🐾 PAWdiCURE – Comprehensive Project Documentation",
                bold: true,
                size: 34,
                color: accentColor,
                font: "Segoe UI",
              }),
            ],
          }),

          // Subtitle
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
            children: [
              new TextRun({
                text: "Pet Care & Bond Journey Companion — Architecture, Components, Flow, APK Conversion & Interview Cheatsheet",
                italics: true,
                size: 20,
                color: "64748B",
                font: "Segoe UI",
              }),
            ],
          }),

          // Section 1: Executive Summary
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 120 },
            children: [
              new TextRun({
                text: "1. Project Overview & Executive Summary",
                bold: true,
                size: 26,
                color: primaryColor,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: "PAWdiCURE is a production-grade, responsive, mobile-first pet wellness and health companion web and mobile application. It seamlessly unites clinical pet healthcare management (vaccination timelines, medical records, medication dosage tracking, vet consultations, and weight analytics) with daily lifestyle bonding (feeding logs, dynamic D3 biometry charts, milestone rewards, and interactive care routines).",
                size: 22,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: "Key Objectives:",
                bold: true,
                size: 22,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: "Centralize Healthcare: Prevent missed doses, overdue vaccinations, and lost clinic receipts with a dedicated clinical records hub.",
                size: 21,
                font: "Segoe UI",
              }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: "Drive Daily Engagement: Gamified habit loops (points, streak tracking, unlockable dynamic vector trophies) incentivize consistent pet care.",
                size: 21,
                font: "Segoe UI",
              }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: "Cross-Platform & Offline-First: Built for high-performance mobile browsers and convertible directly into a native Android APK via Capacitor.",
                size: 21,
                font: "Segoe UI",
              }),
            ],
          }),

          // Section 2: Tech Stack & Architecture
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 120 },
            children: [
              new TextRun({
                text: "2. Technology Stack & System Architecture",
                bold: true,
                size: 26,
                color: primaryColor,
                font: "Segoe UI",
              }),
            ],
          }),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    shading: { fill: "0F766E", type: ShadingType.CLEAR },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Layer", bold: true, color: "FFFFFF", size: 20, font: "Segoe UI" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    shading: { fill: "0F766E", type: ShadingType.CLEAR },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Technology", bold: true, color: "FFFFFF", size: 20, font: "Segoe UI" }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    shading: { fill: "0F766E", type: ShadingType.CLEAR },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Responsibility & Architectural Value", bold: true, color: "FFFFFF", size: 20, font: "Segoe UI" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Frontend Framework", bold: true, size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "React 19 + TypeScript + Vite 6", size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Fast rendering, typed components, strict data models, and instant module bundling.", size: 20, font: "Segoe UI" })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Styling & Icons", bold: true, size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Tailwind CSS v4 + Lucide React", size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Zero-runtime CSS, safe-area mobile layout adjustments, dynamic achievement vector icons.", size: 20, font: "Segoe UI" })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Data Visualizations", bold: true, size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "D3.js (v7)", size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Custom responsive SVGs for radar health pillars, multi-week activity trends, and weight history.", size: 20, font: "Segoe UI" })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Animations & FX", bold: true, size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Framer Motion + Canvas Confetti", size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Smooth modal transitions, bottom sheet gestures, milestone unlock particle celebrations.", size: 20, font: "Segoe UI" })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Backend Server", bold: true, size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Express.js (Node v22)", size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "API endpoints, push notification triggers (Web-Push), and server-side integration proxies.", size: 20, font: "Segoe UI" })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Database & Auth", bold: true, size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Firebase Firestore + LocalStorage", size: 20, font: "Segoe UI" })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: "Real-time cross-device data synchronization paired with offline-first client storage.", size: 20, font: "Segoe UI" })] })],
                  }),
                ],
              }),
            ],
          }),

          // Section 3: Views and Components Breakdown
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 120 },
            children: [
              new TextRun({
                text: "3. Detailed Component & View Breakdown",
                bold: true,
                size: 26,
                color: primaryColor,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: "A. Primary Navigation Views (/src/views)",
                bold: true,
                size: 22,
                color: accentColor,
                font: "Segoe UI",
              }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "HomeView.tsx: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Active pet selector, quick vitals card, care streak indicator, daily routine interactive checklist, and activity timeline.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "HealthView.tsx: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Clinical dashboard for tracking vaccination status (Up-to-date/Overdue), vet visits with doctor notes, medications, and emergency clinic finder.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "BiometryView.tsx: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Analytical engine rendering interactive D3.js radar charts for wellness balance (Nutrition, Activity, Mental, Hygiene, Vitals) and weight progression curves.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "FeedView.tsx: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Custom nutrition timers, meal portion calculators, water intake logging, and automatic food restock reminders.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "BondView.tsx: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Memory album with photo uploads, pet milestone log, and dynamic vector trophy display (Bone for feeding, Heart for bonding, Shield for healthcare).", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 160 },
            children: [
              new TextRun({ text: "RewardsView.tsx: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Gamified reward store, point redemptions, daily quest completions, and care badges widget.", size: 21, font: "Segoe UI" }),
            ],
          }),

          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: "B. Key Reusable Components & Modals (/src/components)",
                bold: true,
                size: 22,
                color: accentColor,
                font: "Segoe UI",
              }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "RadialQuickCare.tsx & QuickCareSheet.tsx: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "One-tap circular menu for instantly recording walks, feeding, pills, and bathroom breaks.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "D3RadarChart.tsx & D3WeightChart.tsx: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Engineered with pure D3 calculations wrapped in React useEffect refs for zero-overhead SVG chart rendering.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Clinical Modals: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "AddVaccineModal, AddMedicationModal, AddVetVisitModal, AddReminderModal for complete CRUD operations on medical data.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 200 },
            children: [
              new TextRun({ text: "Onboarding & Auth: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "SplashAndAuth, BuddyIntro, WelcomeAnimation with interactive pet profile creator and tutorial guides.", size: 21, font: "Segoe UI" }),
            ],
          }),

          // Section 4: Data Flow & State Management
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 120 },
            children: [
              new TextRun({
                text: "4. Data Flow & State Architecture",
                bold: true,
                size: 26,
                color: primaryColor,
                font: "Segoe UI",
              }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "1. Optimistic UI Updates: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "When a user logs a feeding, medication, or walk, the React Context state updates immediately, triggering instant feedback animations (points counter, confetti, badge unlock).", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "2. Dual Storage Layer: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Data is immediately serialized to LocalStorage for zero-latency offline persistence, while background async workers sync with Firestore for multi-device harmony.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 200 },
            children: [
              new TextRun({ text: "3. Gamification Engine: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Points algorithm computes daily streaks, calculates level tiers, and unlocks vector trophy categories (Bone, Heart, Shield, Activity).", size: 21, font: "Segoe UI" }),
            ],
          }),

          // Section 5: APK Conversion
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 120 },
            children: [
              new TextRun({
                text: "5. How to Convert the Web App into an Android APK",
                bold: true,
                size: 26,
                color: primaryColor,
                font: "Segoe UI",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: "Recommended Strategy: Capacitor by Ionic (Native Web-to-App Bridge)",
                bold: true,
                size: 22,
                color: accentColor,
                font: "Segoe UI",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Execute the following terminal commands in the project directory:", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Step 1: Install Capacitor Dependencies\n", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "npm install @capacitor/core @capacitor/cli @capacitor/android\n", font: "Consolas", size: 20, color: "0F766E" }),
              new TextRun({ text: "npx cap init pawdicure com.pawdicure.app --web-dir=dist", font: "Consolas", size: 20, color: "0F766E" }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Step 2: Compile Web Assets for Production\n", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "npm run build", font: "Consolas", size: 20, color: "0F766E" }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Step 3: Add Android Platform & Sync Web Assets\n", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "npx cap add android\n", font: "Consolas", size: 20, color: "0F766E" }),
              new TextRun({ text: "npx cap sync", font: "Consolas", size: 20, color: "0F766E" }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({ text: "Step 4: Generate the .apk in Android Studio\n", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "npx cap open android\n", font: "Consolas", size: 20, color: "0F766E" }),
              new TextRun({ text: "In Android Studio: Select Build > Build Bundle(s) / APK(s) > Build APK(s). The output APK will be located at: android/app/build/outputs/apk/debug/app-debug.apk.", size: 21, font: "Segoe UI" }),
            ],
          }),

          // Section 6: Hardware & IoT Integration
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 120 },
            children: [
              new TextRun({
                text: "6. Hardware & IoT Integration Architecture",
                bold: true,
                size: 26,
                color: primaryColor,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: "Target Hardware Ecosystem & Sensors:",
                bold: true,
                size: 22,
                color: accentColor,
                font: "Segoe UI",
              }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Smart Pet Collar (ESP32 / Nordic nRF52): ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Equipped with 3-axis accelerometer for step/activity tracking, optical PPG sensor for vitals (heart rate/pulse), temperature sensor, and GPS for geofencing.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Smart Feeder & Water Fountain: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Utilizes load cells (HX711) for gram-accurate food intake measurement and ultrasonic/IR sensors for tracking daily hydration levels.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 140 },
            children: [
              new TextRun({ text: "Smart Weighing Mat: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Strain-gauge scale mat that automatically streams pet weight measurements into the D3 progression charts whenever the pet steps on it.", size: 21, font: "Segoe UI" }),
            ],
          }),

          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: "Communication & Ingestion Protocols:",
                bold: true,
                size: 22,
                color: accentColor,
                font: "Segoe UI",
              }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "1. Bluetooth Low Energy (BLE): ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "Used for direct mobile collar sync via @capacitor-community/bluetooth-le or Web Bluetooth API. Subscribes to standard GATT characteristics for real-time vitals and telemetry.", size: 21, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 140 },
            children: [
              new TextRun({ text: "2. MQTT / WebSockets over WiFi/Cellular: ", bold: true, size: 21, font: "Segoe UI" }),
              new TextRun({ text: "For remote stationary devices (feeders/home gateways). Publishes telemetry topics (e.g., pawdicure/pet/{id}/telemetry) to an MQTT Broker -> Firestore backend -> Real-time UI updates.", size: 21, font: "Segoe UI" }),
            ],
          }),

          // Section 7: Interview Preparation Q&A
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 120 },
            children: [
              new TextRun({
                text: "7. Key Technical Interview Q&A Cheatsheet",
                bold: true,
                size: 26,
                color: primaryColor,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Q1: What problem does PAWdiCURE solve?", bold: true, size: 22, color: primaryColor, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({
                text: "Answer: Pet owners often juggle multiple fragmented apps (paper vet logs, note apps, reminder alarms). PAWdiCURE unifies clinical medical history, biometric trends, nutritional schedules, and daily engagement into a single, intuitive mobile application.",
                size: 21,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Q2: Why integrate D3.js directly into React instead of using a prebuilt library like Chart.js?", bold: true, size: 22, color: primaryColor, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({
                text: "Answer: D3 gives direct mathematical control over custom SVG paths, such as the multi-axis health polygon radar and dynamic weight area gradients, while maintaining lightweight bundle size and ensuring full styling cohesion with Tailwind CSS.",
                size: 21,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Q3: How does the application handle offline usage?", bold: true, size: 22, color: primaryColor, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({
                text: "Answer: All user interactions are cached immediately to browser LocalStorage and synced through an optimistic UI update model. When network connectivity is established, Firestore synchronizes changes across authenticated sessions seamlessly.",
                size: 21,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Q4: What makes the UX mobile-native friendly?", bold: true, size: 22, color: primaryColor, font: "Segoe UI" }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({
                text: "Answer: Safe-area padding support for mobile notches, bottom sticky navigation, one-thumb reachable quick-care radial buttons, responsive slide-up sheets with Framer Motion, and zero-alert toast notifications.",
                size: 21,
                font: "Segoe UI",
              }),
            ],
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(__dirname, 'public', 'PAWdiCURE_Project_Documentation.docx'), buffer);
  fs.writeFileSync(path.join(__dirname, 'PAWdiCURE_Project_Documentation.docx'), buffer);
  console.log('Successfully generated PAWdiCURE_Project_Documentation.docx');
}

generateDoc().catch(err => {
  console.error(err);
  process.exit(1);
});
