# 15. Future Development & Experiment 11 Status Report — KitabGhar

- **Document ID**: `KG-ARCH-15`
- **Version**: `2.0`
- **Date**: `2026-12-16`
- **Reference**: Experiment 11 (`Areas for future development`, Page 22)

---

## 1. Classification Criteria
- **Implemented**: Functional code exists in KitabGhar (`client/` & `server/`) without requiring external paid API keys.
- **Partially Implemented**: Core logic or adapter interface is built in KitabGhar, while external third-party credentials/binaries or live external sync remain to be connected.
- **Planned**: Scheduled for Phase 5 or future releases.

## 2. Experiment 11 Feature Status Matrix

| # | Experiment 11 Feature | Classification | Actual KitabGhar Implementation & Remaining Gap |
| :---: | :--- | :--- | :--- |
| 1 | **Natural Language Processing (NLP)** | **Implemented** | Deterministic intent parser in `server/src/utils/nlpSearchParser.js` translates conversational prompts (e.g., *"Find books about space exploration for kids"*, *"under 500 rupees"*) into SQL filters. *(LLM vector embeddings remain optional future work.)* |
| 2 | **Voice Search** | **Implemented** | `client/src/components/ui/VoiceSearchButton.jsx` uses Web Speech API (`SpeechRecognition`) with editable transcript and clean fallback when unsupported. |
| 3 | **Personalized Search** | **Implemented** | `server/src/services/bookService.js` boosts ranking using the logged-in user's private shelf categories and logs `search_history`. |
| 4 | **AI-Driven Recommendations** | **Partially Implemented** | Hybrid rules-based engine runs natively in `server/src/services/recommendationService.js`; external ML service (`AI_RECOMMENDATION_ENDPOINT`, `AI_RECOMMENDATION_API_KEY`) is abstracted via adapter awaiting credentials. |
| 5 | **Collaborative Filtering** | **Implemented** | `recommendationService.js` computes peer-user shelf overlap and rating affinity directly from MySQL `personal_libraries` and `reviews`. |
| 6 | **Dark Mode** | **Implemented** | Persistent class-based dark mode in `ThemeContext.jsx`, Tailwind `dark:` variants across all pages, and reader Dark theme. |
| 7 | **Mobile Optimization** | **Implemented** | Responsive Tailwind breakpoints (`sm`/`md`/`lg`) and mobile navigation drawers in `Navbar.jsx` and `DashboardLayout.jsx`. *(Live mobile UAT scheduled in Phase 5.)* |
| 8 | **Customizable Themes** | **Implemented** | Light, Dark, Sepia, and High-Contrast themes plus font size, font family, line spacing, reading width, and page layout persisted via `PUT /api/v1/reader/preferences`. |
| 9 | **Physical Book E-Commerce** | **Partially Implemented** | Partner adapter configuration interface in `integrationsService.js` (`PARTNER_BOOKSTORE_API_URL`, `PARTNER_BOOKSTORE_API_KEY`); live external order routing is **Planned** once partner credentials exist. |
| 10 | **Public Library Integration** | **Partially Implemented** | Internal multi-branch library management is built (`libraryService.js`); external public library OPDS federation (`EXTERNAL_LIBRARY_OPDS_URL`) awaits credentials. |
| 11 | **University Library Integration** | **Partially Implemented** | Internal university `institutions`, `branches`, `student_profiles`, `faculty_profiles`, and circulation workflows are built; external OPDS/Z39.50 bridge is **Planned**. |
| 12 | **Social Media Sharing** | **Implemented** | Native Web Share API (`navigator.share`) + expiring, permission-scoped, revocable share links (`sharingService.js`, `SharedBookPage.jsx`). |
| 13 | **Text-to-Speech (TTS)** | **Implemented** | Browser `window.speechSynthesis` controls (Play, Pause, Stop, Speed `0.75x`–`2.0x`) inside `BookReaderPage.jsx` with fallback notice when unsupported. |
| 14 | **Language Translation** | **Partially Implemented** | Translation adapter configuration status exposed in `integrationsService.js` (`TRANSLATION_API_ENDPOINT`, `TRANSLATION_API_KEY`); live eBook content translation UI is **Planned**. |
| 15 | **Dyslexia-Friendly Fonts** | **Implemented** | `dyslexic` font mode and `.dyslexic-ui` letter/word/line-spacing CSS rules in `BookReaderPage.jsx`, `AccountSettingsPage.jsx`, and `index.css`. |
| 16 | **Advanced User Analytics** | **Implemented** | `getAdvancedAnalytics()` in `adminService.js` + `AnalyticsBarChart.jsx` displaying active/new users, reading completion breakdown, and peak usage hours. |
| 17 | **Revenue Tracking** | **Implemented** | Real DB revenue totals, order/payment histories, refund tracking, and 70%/80% author/publisher earnings breakdowns. |
| 18 | **Content Performance Metrics** | **Implemented** | Downloads, average ratings, review counts, popular books, popular authors, and popular genres analytics in `AdminDashboardPage.jsx`. |
