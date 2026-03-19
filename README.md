# 🏰 Birthday Trip Planner
### A Disney Park Companion App — Built with Expo + React Native

![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-blue)
![Built With](https://img.shields.io/badge/built%20with-Expo-black)
![EAS](https://img.shields.io/badge/deployed-EAS%20Update-4630EB)
![License](https://img.shields.io/badge/license-MIT-green)

> A real-world mobile app built for a family Disney trip — designed to work offline in the park, shared across devices via Expo EAS Update, and customizable for any family's visit.

---

## 📸 Screenshots

> *(Screenshots from the actual trip coming soon)*

---

## ✨ Features

### 🗓️ Today Screen
- Day selector across a multi-day trip (Disneyland Day, California Adventure Day, Final Day)
- Rope Drop Mode for early morning ride prioritization
- Next-up ride suggestions based on the day's plan
- Timed events with Visa meet & greet alerts
- Park tips and special event callouts

### 🎢 Rides Screen
- Full ride list across both parks (31 rides) with height requirements
- Lightning Lane badges — Single Pass, Multi Pass, or none
- Group profile filtering (e.g. rides the whole group can do)
- Search and sort by land, park, or best time of day
- Closed attraction filtering (removed from list automatically)
- Tap-to-check ride completion tracker

### 🍔 Food Screen
- 51 curated food items organized across 5 sections:
  - Must-Have Snacks
  - Must-Have Food
  - Breakfast Picks
  - Budget-Friendly Options
  - DCA Food & Wine Festival
- Budget guardrail tracker ($60/day default, fully configurable)
- "Near me" filter by park land
- Best time of day recommendations per item
- Tap-to-check food completion tracker

### 📋 Lists Screen
- 4 pre-built checklists:
  - Packing list
  - Stroller kit
  - Snacks to bring
  - Buy-before items
- Add/delete items per list

---

## 🎨 Design

- **Theme:** Disney-inspired — classic blue (`#0057A8`), gold (`#FFC72C`), Mickey red (`#E4002B`)
- **Background:** Soft gradient (`#0057A8` → `#FFF9F0`) via `expo-linear-gradient`
- **Typography:** Bold headers, high-contrast body text for outdoor readability
- **Accessibility:** Grandparent-friendly navigation — minimal taps to reach anything
- **Centralized theme:** All colors managed in `constants/disney-theme.ts`

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Expo (React Native) |
| Navigation | Expo Router (file-based) |
| State | React Context + AsyncStorage |
| Styling | React Native StyleSheet + expo-linear-gradient |
| Deployment | EAS Update (OTA — no app store required) |
| Language | TypeScript |

---

## 📁 Project Structure

```
├── app/
│   └── (tabs)/
│       ├── index.tsx          # Today screen
│       ├── explore.tsx        # Rides screen
│       ├── food.tsx           # Food screen
│       └── lists.tsx          # Lists screen
├── constants/
│   ├── trip-config.ts         # ✏️ Customize your trip here
│   └── disney-theme.ts        # Colors, fonts, spacing
├── data/
│   └── disneyTrip.ts          # All rides, food, plans, events
├── state/
│   └── app-state.tsx          # Global state + AsyncStorage persistence
└── components/                # Shared UI components
```

---

## ⚙️ Customize for Your Trip

All personal trip details are centralized in one file:

```typescript
// constants/trip-config.ts — Customize your trip details here

export const CHILD_NAME = "Birthday Kid";
export const CHILD_AGE = 5;
export const CHILD_HEIGHT_INCHES = 46;
export const COMPANION_2_NAME = "Child 2";
export const TRIP_TITLE = "Disneyland Birthday Trip";
```

Update this file and the entire app reflects your family's details.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS or Android)

### Install & Run

```bash
# Clone the repo
git clone https://github.com/goldenv/birthday-trip-planner.git
cd birthday-trip-planner

# Install dependencies
npm install

# Start the dev server
npx expo start
```

Scan the QR code with Expo Go to run on your phone.

### Deploy with EAS Update

```bash
# Install EAS CLI
npm install -g eas-cli

# Log in to your Expo account
eas login

# Push an update
eas update --branch preview --message "My trip update"
```

---

## 📦 Key Dependencies

```json
{
  "expo": "~52.x",
  "expo-router": "~4.x",
  "expo-linear-gradient": "~14.x",
  "@react-native-async-storage/async-storage": "^2.x"
}
```

---

## 💡 How It Works Offline

The app uses **AsyncStorage** to persist all checklist state directly on the device. Once the latest EAS update is downloaded on WiFi, the app runs fully offline — no internet connection needed in the park.

> **Tip:** Open the app at home the night before your trip to cache the latest update.

---

## 🗺️ Roadmap

- [ ] Offline Google/Apple Maps deep links per land
- [ ] Day plan sharing (export as text for the group)
- [ ] Push notifications for timed events (15 min warnings)
- [ ] Firebase sync for real-time shared progress across devices

---

## 👤 Author

**Golden V Labs**
- GitHub: [@goldenv](https://github.com/goldenv)
- Background: Healthcare operations → Data Analytics & IoT

---

## 📄 License

MIT — feel free to fork and customize for your own family trip!

---

*Built as a real-world portfolio project. Originally created for a family Disney trip — designed, prompted, and refined using Claude Code and Expo.*
