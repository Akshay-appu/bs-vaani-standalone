# BS Vaani (ಬಿಎಸ್ ವಾಣಿ) — Multilingual Voice-First Farm & Agri-Trade Assistant
**Topic:** Agriculture & Rural Innovation — Problem Statement 14 (*Multilingual Voice Assistant for Farmers*)  
**Platform:** Standalone Cross-Device Web App (Desktop, Tablet & Mobile via Localhost / LAN)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20Web%20(PWA)-1B5E20?style=flat-square)]
[![Stack](https://img.shields.io/badge/Built%20With-Expo%20%7C%20React%20Native%20%7C%20TypeScript-2E7D32?style=flat-square)]
[![Storage](https://img.shields.io/badge/Storage-Local%20SQLite%20%2B%20User%20Google%20Drive-0F766E?style=flat-square)]
[![Languages](https://img.shields.io/badge/Languages-7%20Indian%20Languages%20%2B%20Mix-15803D?style=flat-square)]
[![Infrastructure](https://img.shields.io/badge/Server%20Cost-%E2%82%B90%20Zero--Cost%20Architecture-166534?style=flat-square)]

**BS Vaani** (part of the **[BhoomiShakti]** AgriTech ecosystem) is an offline-first, location-aware, voice-interactive assistant and business ledger built for **Indian farmers, retail agri-shops, wholesalers, and APMC mandi traders**.

---

## Core Philosophy

* **Voice-First Accessibility:** Designed for muddy hands, busy mandi auctions, and retail counters—speak naturally in your state's language and hear clear, fluent female-voice answers.
* **Zero-Hallucination Grounding:** Every response is backed by live APIs, curated government portals, deterministic math engines, or the user's own SQLite ledger—never fabricated numbers.
* **100% User-Owned Data (₹0 Server Cost):** All farm logs, bills, customer *khata*, and financial records live offline in on-device **SQLite** and back up strictly to the user's **own Google Drive**.

---

## Features Implemented

### 1. 7-Language Localization & GPS Auto-Switching
* **App-Wide Language Support:** Full UI, crop names, market names, units, and spoken audio across **English (`en-IN`)**, **ಕನ್ನಡ (`kn-IN`)**, **English + ಕನ್ನಡ Mix (`kn-en`)**, **తెలుగు (`te-IN`)**, **தமிழ் (`ta-IN`)**, **മലയാളം (`ml-IN`)**, and **हिन्दी (`hi-IN`)**.
* **Automatic State-to-Language Detection:** Reverse-geocodes GPS coordinates into the exact town, district, and state (e.g., *Bangarapet, Kolar · Karnataka*) and automatically tunes the app UI and voice to that region's language while respecting manual overrides.
* **Per-Message Language Detection:** Automatically detects native scripts and Romanized Indian speech (*Kanglish, Hinglish, Tanglish*) and replies strictly in the language the user spoke or typed.
* **Fluent Female-Only TTS & Measurement Expander:** Prioritizes natural Indian female voices across Web and Android, with a 3-tier Web audio unlock/fallback engine and a global speech formatter (`ttsFormatter.ts`) that expands abbreviations (`km/h`, `°C`, `₹`, `/qtl`, `/kg`, `7d`) into natural spoken words in all 7 languages.

### 2. Two-Way Interactive Conversation & Unified "Smart Ear"
* **Always-Ready Live Talk:** Keeps listening smoothly across 20–60+ second pauses during confirmations (350ms silence auto-restart, echo guard, TTS watchdog, 1-tap barge-in, and 3-minute battery safety cap).
* **Proactive Slot-Filling & Voice Confirmation:** Asks short spoken follow-ups when details are missing (e.g., *"Was ₹800 an expense or a sale?"*) and executes saves or WhatsApp shares hands-free on *"Yes / Confirm / Share"*.
* **Unified Muddy-Hands Voice Logging:** Accessible directly from the **Home Screen BS Vaani Card** or the **Vaani** tab—parses multi-activity farm logs (e.g., *"Irrigated plot 2 for 2 hours, sprayed neem, spent 600 on labour"*) into structured Farm Diary and Finance entries in one flow.
* **Hands-Free Launch Mode & Deep Links:** Supports Android app shortcuts (`bsdiary://vaani` and `bsdiary://muddy-hands`) and quick launch via *"Hey Google, open BS Vaani"*.

### 3. Role-Based Modes & 5 Innovative Trade Engines
Switch between **Farmer**, **Retail Shop**, **Wholesaler / Mandi**, and **Market** modes:

* **Live "Auction Ear" Break-Even Co-Pilot:** Evaluates live APMC bids against the user's real SQLite crop expenses, commission, and transport to speak an instant *Accept / Hold / Try Nearby APMC* verdict.
* **Dynamic "3-Window" Spoilage Pricing Shield:** Combines live heat/humidity with crop perishability to calculate *Morning Fresh → Afternoon Standard → Evening Clearance* retail rates and a shareable WhatsApp Rate Board.
* **"Talking Patti" Fair-Deduction Auditor:** Calculates Gross, Commission, Hamali/Transport, and Net Payout aloud while auditing commission rates against standard APMC norms and flagging excessive deductions.
* **"Voice Khata Witness":** Speaks a polite counter-level confirmation aloud when recording customer credit (*udhaar*), saves to SQLite upon confirmation, and generates a localized WhatsApp credit receipt.
* **Village "Split-Load Tempo" Pool Calculator:** Splits shared transport fare proportionally per crate across neighbouring farmers, checks arbitrage against distant APMCs, and formats a WhatsApp driver dispatch slip.

### 4. Place-Aware Weather, South Indian APMC Engine & Grounded RAG
* **Exact Place-Name Weather & Spraying Safety:** Geocodes any asked village/town (or uses live GPS town) via Open-Meteo, evaluates safe spray windows (`rain < 25%` and `wind < 15 km/h`), flags perishable heat/spoilage risk (`≥ 32°C` or `≥ 80%` humidity), schedules local spraying/sowing reminders, and caches the last reading for offline access.
* **18-Crop / 17-Market South Indian APMC Engine:** Covers vegetables, fruits, and staples across major Karnataka, Andhra Pradesh, Telangana, Tamil Nadu, and Kerala APMCs, ranked by Haversine distance with nearby 3-market comparison and Best Net Return highlights.
* **Curated Scheme & Crop-Care RAG:** On-device keyword + fuzzy retrieval over government schemes (**PM-KISAN, PMFBY, KCC, Krishi Bhagya**) and **ICAR / IIHR / UAS** farming guides with clickable official source links, transparent trust badges, and strict out-of-scope guardrails.

### 5. Full Farm Diary, POS & Real-Time Ledger Suite
* **Farm Management:** Daily Farm Diary, Plots, Crop Stage Calendar, Harvest Tracking, Spray Safety, Tank Mix Calculator, Labour Register, Livestock Calendar, Cold Storage, and Safe Harvest Passport.
* **Retail & Mandi Trade:** Quick Bill POS with QR Receipts & PDF Export, Today's Galla Summary, Customer Khata & Wallets, Rate Book, Receipt Vault, and Multi-Workspace support.
* **Security & Real-Time Reactivity:** Biometric **Owner Lock** (`expo-local-authentication`) for financial records and a live `dataChangeBus` that refreshes Home stats, Diary, Finance, Khata, and Vaani's Saved Records Strip instantaneously across screens.

---

## Technologies Used

| Layer | Technology / Library | Purpose |
| :--- | :--- | :--- |
| **Core Framework** | Expo (React Native + Expo Web / PWA), TypeScript | Single cross-platform codebase for Android APK and responsive Web/PWA |
| **Local Database** | `expo-sqlite`, AsyncStorage, `expo-secure-store` | Offline-first relational storage for diary, khata, POS, rate book, and caches |
| **Cloud Backup (User-Owned)** | Google Drive REST API (`drive.file`, `drive.appdata`) | Private per-user encrypted-session backup & cross-device restore |
| **Authentication & Email** | Firebase Authentication, Resend SMTP | Secure user accounts and custom-domain verification redirects |
| **Speech & Audio** | `expo-speech-recognition`, Web Speech API, `expo-speech`, Web `speechSynthesis` | 7-language STT with domain `contextualStrings`, female-only TTS, 3-tier Web audio engine |
| **Weather & Geolocation** | `expo-location`, Open-Meteo Forecast & Geocoding APIs, BigDataCloud Reverse Geocode | Zero-key live weather, spray safety, village geocoding, and state-to-language detection |
| **Device & Utility Modules** | `expo-notifications`, `expo-local-authentication`, `expo-image-picker`, `expo-sharing`, `react-native-svg` | Local spray alarms, biometric owner lock, receipt capture, WhatsApp sharing, vector branding |

---

## Project Architecture

```text
BhoomiShaktiDiary-App/
├── App.tsx                             # Root navigation (6 tabs), deep links, real-time entity sync
├── app.json / eas.json                 # BS Vaani branding, Android permissions, universal APK profile
├── assets/                             # Studio-mic + sprout icons & pure-white Android notification icon
├── plugins/
│   └── withMuddyHandsShortcut.js       # Android launcher shortcuts (bsdiary://vaani, bsdiary://muddy-hands)
└── src/
    ├── components/                     # BsVaaniLogo, HomeVaaniCard, MuddyHandsVoiceModal, Khata/POS/Farm modals
    ├── db/                             # SQLite schema, repos (activities, finance, bills, wallets, rateBook, backup) & dataChangeBus
    ├── firebase/                       # Firebase Auth config & account deletion (RTDB farm sync disabled)
    ├── hooks/                          # useAuth, useBackup, useSync (google_drive_only), useVoiceInput, entity hooks
    ├── i18n/                           # LanguageContext & 7-language copy/vocab
    ├── screens/                        # HomeScreen, VaaniAssistantScreen, Diary, Farm, Records, Market, More, Account
    ├── services/                       # Google Drive Auth/Sync, Notifications, Owner Lock, PDF Bills, Weather
    └── vaani/                          # Core BS Vaani voice intelligence engine
        ├── vaaniController.ts          # Central orchestrator, session memory & grounded reply builder
        ├── conversationEngine.ts       # Multi-turn slot filling & hands-free voice confirmation loop
        ├── voiceService.ts             # Persistent listening, female-only TTS, 3-tier Web audio & watchdog
        ├── languageDetector.ts         # Native script + Romanized speech detector & voice language switching
        ├── speechNormalizer.ts         # Code-mixed phonetic normalizer, fuzzy matcher & contextualStrings
        ├── ttsFormatter.ts             # 7-language spoken unit, currency & measurement expander
        ├── intentRouter.ts             # Multi-role intent classification & crop disambiguation
        ├── locationService.ts          # GPS, reverse-geocoding, place extraction & Haversine distance
        ├── weatherService.ts           # Place-aware Open-Meteo fetch, offline cache & spoilage risk
        ├── mandiService.ts             # 18-crop / 17-market nearby APMC lookup & net-return arbitrage
        ├── ragEngine.ts                # Grounded scheme & farming-guide retrieval with citations
        ├── localLedgerService.ts       # Live SQLite reader for Galla, Khata, Rate Book & Diary
        ├── muddyHandsBridge.ts         # Unified multi-activity farm voice log bridge
        ├── auctionCopilot.ts           # Auction Ear break-even calculator
        ├── spoilageShield.ts           # 3-Window dynamic retail pricing engine
        ├── pattiCalculator.ts          # Talking Patti calculator & APMC deduction auditor
        ├── khataWitness.ts             # Counter credit voice witness & slip builder
        ├── tempoPoolCalculator.ts      # Shared village tempo fare splitter
        ├── rateBoardParser.ts          # Voice Daily Rate Board generator
        └── data/                       # Localized schemes.json, farmingGuides.json, mandiPrices.json
