# LifeBridge AI: Emergency Response & Disaster Assistant

LifeBridge AI is a premium, client-side web application designed to act as an offline-first disaster response coordinator. It provides real-time warnings, route navigations, dynamic shelters locator, survival checklists, interactive hazard mapping, and an intelligent emergency chatbot equipped with Text-to-Speech (TTS) reading capabilities.

The application is built using vanilla web technologies (HTML5, CSS3, and JavaScript) to ensure extremely fast load times and minimal energy/bandwidth requirements during severe emergency situations.

---

## 🗺️ System Flow & Architecture Diagrams

### 1. Core System Architecture
The application runs entirely in the client's browser, enabling local state management, offline survival guide checks, and low-latency interaction.

```mermaid
graph TD
    User([User UI Interaction]) --> HTML[index.html (Semantic HTML5)]
    HTML --> CSS[index.css (Glassmorphism UI & Micro-animations)]
    HTML --> JS[app.js (State, Handlers & Event Loops)]
    
    subgraph Client-Side Application State
        JS --> DB[(Local Mock Database)]
        JS --> State[UI Rendering State]
    end
    
    subgraph Hardware Integrations
        JS --> TTS[Web Speech API: SpeechSynthesis]
        JS --> GPS[Simulated Satellite GPS Lock]
    end
    
    subgraph Core Functional Panels
        JS --> Alerts[Live Warning Ticker & Alert Feed]
        JS --> Routes[Transit Route Tracker]
        JS --> SVGMap[Interactive SVG Area Map]
        JS --> AIChat[AI Disaster Assistant Chat]
        JS --> Shelters[Shelter Finder with Facility Filters]
        JS --> Checklists[Survival Checklists with Progress bar]
    end
```

---

### 2. SOS Emergency Panic Workflow
When a user encounters a life-threatening crisis, the SOS emergency flow triggers a satellite coordinate lock, transmits packet feeds, and alerts search & rescue teams.

```mermaid
sequenceDiagram
    actor User
    participant UI as Client Dashboard UI
    participant GPS as Simulated GPS Lock System
    participant SAR as Search & Rescue Dispatch
    participant AI as AI Chat Assistant

    User->>UI: Click SOS Panic Button (Header)
    UI->>UI: Open SOS Modal Overlay
    UI->>GPS: Request satellite geolocation lock
    activate GPS
    Note over GPS: Simulating satellite lookup (1.5s)
    GPS-->>UI: Geolocation acquired (Lat/Lng lock established)
    deactivate GPS
    User->>UI: Select Aid Types (Medical Aid, Rescue Evac, Supplies)
    User->>UI: Click "Broadcast SOS Beacon"
    activate UI
    Note over UI: Run 10-second countdown for transmission verification
    loop Transmission Cycle
        UI->>UI: Display countdown & progress bar
    end
    UI->>SAR: Transmit emergency coordinates & aid requests
    UI->>UI: Inject custom "SOS Beacon" into Active Alert Feed
    UI->>AI: Trigger auto-message in Chat Background
    deactivate UI
    AI-->>UI: Display: Alpha-Unit Search & Rescue dispatched (ETA 12m)
```

---

### 3. Interactive Hazard Reporting Workflow
Users can report blockages, floods, or accidents by dynamically pinning coordinates directly onto the telemetry area map.

```mermaid
sequenceDiagram
    actor User
    participant Map as SVG Map Element
    participant Logic as app.js Event Handler
    participant UI as Feed & Chat UI

    User->>UI: Click "Report Hazard" Button
    UI->>Map: Add "picking-hazard" cursor styling
    User->>Map: Click coordinates (X, Y) on the SVG map area
    Logic->>User: Prompt for Hazard Title (e.g., "Downed Powerline")
    User-->>Logic: Enter Title
    Logic->>User: Prompt for Hazard Details (e.g., "Main Street blocked")
    User-->>Logic: Enter Details
    activate Logic
    Logic->>Map: Append new SVG node <g class="reported-hazard"> with glow filters
    Logic->>UI: Prepend "User Report" critical alert to feed
    Logic->>UI: Display confirmation message in AI Assistant chat window
    Logic->>UI: Reset hazard reporting cursor and button states
    deactivate Logic
```

---

## 🌟 Key Features & Detailed Guide

### 1. Live Alert Feed & Warning Ticker
* **Scrolling Ticker:** The header features an animated, continuous marquee displaying high-priority alerts (e.g., flash flood warnings, cyclone movements, critical blockages) to grab user attention immediately.
* **Interactive Alert Feed:** Each alert card is color-coded by severity:
  - `critical` (Red border, pulsing elements)
  - `major` (Amber border)
  - `moderate` (Blue border)
* **AI Deep-Dive:** Clicking on any alert card automatically submits a query to the AI Assistant, which returns safety instructions, recommended detours, and shelter locations specific to that alert.

### 2. Interactive SVG Area Monitor Map
* **Vector-Based Telemetry:** Features a full SVG layout representing disaster zones (e.g., Sector 4 Flood Impact Zone), transit routes, and evacuation centers.
* **Dynamic Node Selection:** Hovering and clicking on map nodes (Shelters, blocked routes, landslides) displays precise real-time details inside an overlaid pop-up card.
* **Custom Hazard Pinning:** Using the "Report Hazard" utility, users can click anywhere on the map grid to visually plot new hazards. The application calculates the relative grid coordinates ($X, Y$), appends SVG elements dynamically, and updates the local emergency feed instantly.

### 3. LifeBridge AI Emergency Assistant
* **Contextual Response Engine:** A rule-based NLP query processor handles questions regarding evacuation, shelter details, first aid, earthquakes, cyclones, and road conditions.
* **Text-to-Speech (TTS) Integration:** Every assistant response includes a speaker icon. Clicking it triggers the Web Speech Synthesis API to read instructions aloud—critical when visibility is low or hands are occupied.
* **Quick Prompt Suggestions:** One-tap action buttons at the bottom of the chat allow immediate access to core safety guidelines (e.g., "Nearest Shelter", "Bleeding First Aid").

### 4. Low Data & Low Bandwidth Mode
* Toggleable via the **Low Data** switch in the header.
* Designed for situations where battery is depleted or network cells are congested.
* **Optimizations applied:**
  - Disables heavy CSS transitions and SVG map pulse animations.
  - Hides the background grid and non-essential SVG visual paths.
  - Automatically cancels any active speech synthesis (Text-to-Speech) to conserve CPU cycles and battery.

### 5. Shelter Finder & Facilities Filters
* Displays evacuation shelters with their real-time occupancy status.
* Color-coded progress bars reflect congestion levels:
  - Under 70% occupied: Green
  - 70% – 90% occupied: Amber (Caution)
  - Over 90% occupied: Red (Warning - Near capacity)
* Filter chips allow rapid searching for shelters equipped with specific requirements: **Medical Aid**, **Hot Food**, **Pet-Friendly**, or **Power Charging Stations**.

### 6. Interactive Survival Checklists
* Interactive checklists separated into crisis categories: **Floods**, **Cyclone**, **Earthquake**, **First Aid**, and **Emergency Supplies**.
* Dynamic progress indicators reflect completion status:
  - `0%` (Blocked status: Red badge)
  - `1% - 99%` (Caution status: Amber badge)
  - `100%` (Safe status: Green badge)

---

## 🛠️ Tech Stack & Architecture

1. **Frontend UI:**
   - **HTML5:** Semantic architecture (`<header>`, `<main>`, `<section>`, `<svg>`).
   - **CSS3:** Custom properties (Variables) for theming, glassmorphism card styling (`backdrop-filter`), flex/grid layouts, keyframe animations, and custom responsive breakpoints.
   - **FontAwesome (v6.4.0):** Loaded via CDN for vector-based indicators and icons.
2. **JavaScript (ES6):**
   - **Vanilla Javascript:** Event-driven design patterns, custom SVG node builders (`createElementNS`), Web Speech API, and mock database queries.
   - No external framework overhead (React/Vue/Angular not needed), keeping page weight under **50KB** (excluding images) for sub-second load times on 2G/3G connections.

---

## 🚀 Setup & Running Guide

### Running Locally
Since LifeBridge AI is built entirely with client-side code, it requires zero compilation or dependencies to run:

1. **Clone or Download the Project:**
   ```bash
   git clone https://github.com/shaiksohail3463/lifebridge-ai.git
   cd lifebridge-ai
   ```

2. **Open in Browser:**
   - Simply double-click `index.html` to run it directly inside any standard web browser (`Chrome`, `Firefox`, `Safari`, `Edge`).
   - *Or, run a local development server for testing Web APIs (Speech Synthesis works best under served protocols):*
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js (npx)
     npx http-server -p 8000
     ```
     Then navigate to `http://localhost:8000` in your web browser.
