# Mumbai Mafia: Underworld Chronicles (Cordova + Sencha Ext JS)

An immersive, retro-inspired mafia RPG game demo inspired by **Mumbai Mafia**, built with **Apache Cordova** as the mobile/desktop build platform and **Sencha Ext JS 6.0.0 Classic** as the frontend framework.

## Implemented Features

This demo implements a fully functional, highly polished, and responsive mobile-first underworld gameplay loop across four core screens:

1. **Login & Character Selection**:
   - Immersive dark landing screen with a custom "Mumbai Mafia" glowing text-shadow heading.
   - Profile name input field with a validation overlay.
   - Dynamic character selection cards (with custom stats, roles, and avatars) for:
     - **Bhai (The Don)**: High Defense, balanced stats.
     - **Shooter (The Hitman)**: Extremely high Attack profile.
     - **Madam (The Queen)**: Wealth-oriented Syndicate Mastermind.
   
2. **Player Dashboard Panel**:
   - Sleek header bar showing the active Don's name, role, level, and currently equipped weapon.
   - Dynamic underworld stats tracking: **Underworld Cash (₹)** and **Respect (Level Progression)**.
   - Visual progress gauges for **Gangster Health (HP)** and **Crime Energy (EP)**.
   - Underworld news ticker scrolling at the bottom with real-time mafia bulletins.
   - **Quick Actions**:
     - *Quick Crime*: Commit street operations at CST Station to earn cash and respect, costing 10 energy points.
     - *Rest/Sleep*: Hide out in a Colaba safehouse to fully recover health and energy.

3. **Fight Club (Combat Arena)**:
   - Dynamic matchup stage showing a Player-vs-Rival card layout with live HP progress bars.
   - Rival grid selection supporting:
     - **Chhota Rajan (Level 1 Slum Lord)**: 80 HP
     - **Karim Lala (Level 5 Syndicate Boss)**: 200 HP
     - **Varadarajan (Boss Smuggling Kingpin)**: 500 HP
   - Immersive terminal-based **Underworld Console** listing live combat action-by-action logs.
   - **Real-Time Combat Engine**:
     - *Attack*: Deals standard damage based on equipped weapon + variance.
     - *Dodge*: 65% chance to slip past the blow, mitigate damage by 80%, and trigger a massive counter-attack.
     - *Heal*: Use First Aid kits to instantly restore +50 HP.
     - *Bounty / Level Up*: Defeating rivals rewards massive cash payouts and respect. Accumulating respect triggers a **Level Up**, instantly scaling maximum health, energy, and fully restoring status.
     - *Visual Shake & Flash Effects*: Taking damage shakes the combat arena panel and flashes red; attacking rivals flashes green.

4. **Territory Map Operations**:
   - Interactive grid of Mumbai regions: **Dharavi Slums**, **Chor Bazaar**, **Colaba Causeway**, and **Bandra Seaside**.
   - Extort local turfs by paying energy costs to receive massive cash payouts and respect rewards.
   - Capturing regions locks the button and marks the turf as "Captured" under player control.

5. **Black Market Shop & Arsenal**:
   - Buy weaponry and items using cash:
     - *Chopper (Knife)*: ₹5,000 (+15 Damage)
     - *Colt Pistol*: ₹25,000 (+35 Damage)
     - *AK-47 Rifle*: ₹150,000 (+75 Damage)
     - *Cutting Chai*: ₹500 (Consumable, +30 Energy)
     - *First Aid Kit*: ₹1,500 (Consumable, +50 Health)
   - **Arsenal (Player Inventory)**: View purchased weapons, equip them to update the global combat profile, view consumable counts, and drink Chai or use First Aid kits directly from the bag.

---

## Technical Stack & Architecture

- **Apache Cordova 13.0.0**: Used to encapsulate the web application and target multiple platforms (Browser, Android).
- **Sencha Ext JS 6.0.0 Classic Framework**: Configured using an MVC structure via memory stores, grids, cards, borders, and viewport layouts.
- **CDN Integration**: Ext JS core framework scripts and Triton theme styling are loaded via standard CDN links inside `www/index.html` to eliminate heavy build dependencies (like Sencha Cmd) and allow immediate out-of-the-box browser execution.
- **FontAwesome 6.4.0**: Used for high-end icon graphics.
- **Google Fonts (Outfit & Playfair Display)**: Used to replace default system fonts with a highly premium typography scheme.

---

## Instructions: How to Run the Project

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### Step 1: Install Dependencies
Open a terminal in the root project folder and run:
```bash
npm install
```

### Step 2: Run in Desktop Browser (Recommended)
This runs the application locally inside a development web server with mock platform simulators.
```bash
npm run dev
```
*Alternatively, you can run:*
```bash
npx cordova run browser
```

### Step 3: Compile/Build for Android
To build the Android application bundle (.apk):
1. Install **Java JDK (JDK 17 or 21)** and set the `JAVA_HOME` environment variable.
2. Install **Android Studio** and Android SDK Command-line Tools, ensuring the `ANDROID_HOME` variable points to your SDK path.
3. Run the following build command:
   ```bash
   npm run build:android
   ```
   *Alternatively:*
   ```bash
   npx cordova build android
   ```
   This will output the compiled debug APK inside `platforms/android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Challenges Faced & Solutions

1. **Ext JS Local Setup & Licensing**:
   - *Challenge*: Sencha Ext JS is a commercial framework requiring complex local SDK structures and Sencha Cmd tools to compile. Installing it locally would increase repository sizes by hundreds of megabytes.
   - *Solution*: Leveraged the robust and lightweight Ext JS 6.0.0 Classic framework loaded directly through CDNs. This allows the application to execute instantly on the user's computer with no local installation required.

2. **Cordova Content Security Policy (CSP)**:
   - *Challenge*: Android and iOS Cordova platforms block external resources (CDN scripts, styles, and font directories) by default.
   - *Solution*: Wrote a carefully balanced and secure Content-Security-Policy in `www/index.html` and configured navigation/access rules in `config.xml` (`<access origin="*" />`, `<allow-navigation ... />`) to allow secure CDN handshakes while maintaining strict device security.

3. **Missing System JDK/Android SDK**:
   - *Challenge*: Building Cordova Android packages fails on environments that lack pre-configured Java Development Kits or Android SDK tools (e.g. `Failed to find 'JAVA_HOME'`).
   - *Solution*: Configured standard `cordova-browser` as a fully verified development platform so that the game is instantly testable on desktop browsers, and provided descriptive build setups for Android compilations.
