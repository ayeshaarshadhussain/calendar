# Daybloom 2027

Open this folder in VS Code. Install Node.js 22.12+ or 24, then run:

    npm ci
    npm run dev

Open the localhost URL shown in the terminal. Use npm run build to regenerate dist. Use npm run preview to check that build. Deploy with Vercel's Vite preset at the domain root.

## Components

src/main.jsx manages the planner state, navigation, audio and birthday popup. src/components contains Calendar (grid and diary), Countdown (illustrated banner), StickyNotes, Birthdays and Editor. Shared styles live in src/style.css. public/30.mp3 is the background loop and public/9.mp3 is the birthday jingle.

Click any date for work notes. Use + to create sticky notes or birthdays. Birthdays repeat by month and day on the device clock. The calendar must be open to see greetings. Tap Play if your browser blocks audio. January 1 shows a greeting. After January 1 the countdown targets the next year.

Notes, birthdays and view preference are stored in localStorage for this browser and site address only. Clearing site data removes them. No account sync or background notifications.

Weather requires internet. MET Norway Locationforecast (https://api.met.no/, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/) supplies model estimates. This app calculates temperature ranges and apparent temperature. Photon provides place search using OpenStreetMap. Deploy the full repository including api/ and server/ on Vercel with Vite. Uploading dist alone will not enable weather. Set your own app contact URL in server/weather.js for separate deployments. Local development uses the Vite API middleware.

## Monthly themes
Click the theme badge on the landscape to jump to a month. Season.jsx contains the 12 palettes, picker and greeting. The landscape combines the selected month with the current weather of the chosen city, even when browsing a future month. The New Year card appears on January 1 in local device time while the planner is open, or at the next visit that day. Dismissing saves the date locally. Preview the card anytime from the banner.

## Journal edition
Daily check-in stores mood, habits and wins by local date. Choose the matching year in Year in Review. The time capsule is hidden in the interface until 31 December 2027, not encrypted. The letter stays in local storage.
