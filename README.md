# AI Trip Buddy

A travel itinerary demo: choose places, and it builds a day-by-day plan with hotels, food, transport, seasons and a PDF to print. A small AI on your own computer can pick places for you.

## Features

### Choose a continent

Seven continents as photo cards. Antarctica is planned as an expedition cruise, with no airline flights.

![Choose a continent](docs/screenshots/01-continent.jpg)

### Choose a country

The most visited countries, with a flag and what each is known for.

![Choose a country](docs/screenshots/02-country.jpg)

### Choose places

Cities and sights with photos and descriptions. Near places are green, far ones red.

![Choose places](docs/screenshots/03-places.jpg)

### Destination panel

Pick up to 5 places as photo cards.

![Destination panel](docs/screenshots/04-destination.jpg)

### AI picks

Tap an interest and a small AI on your computer picks places from the list.

![AI picks](docs/screenshots/05-ai-picks.jpg)

### Choose where you fly from

The cities are those of your own country, taken from your device's time zone (no location or IP is read). Or plan without flights.

![Choose where you fly from](docs/screenshots/06-from.jpg)

### Choose the month

Each month shows the season at your first place.

![Choose the month](docs/screenshots/07-month.jpg)

### Choose the number of days

From 1 to 10 days.

![Choose the number of days](docs/screenshots/08-days.jpg)

### Create a plan

The right side shows what is being prepared.

![Create a plan](docs/screenshots/09-building.jpg)

### Overview

How to get there, and hotels to choose from.

![Overview](docs/screenshots/10-overview.jpg)

### Day by day

Times, weather and season, flights and trains. Use Swap to change a stop.

![Day by day](docs/screenshots/11-day.jpg)

### Food

Restaurants to add to a lunch or dinner. Their pictures are example dishes, not the restaurant.

![Food](docs/screenshots/12-food.jpg)

### Jogja: choose areas

Indonesia also has a Jogja schedule, built from sample data.

![Jogja: choose areas](docs/screenshots/13-jogja.jpg)

### Jogja plan

Areas, days, budget and interests become a schedule with prices.

![Jogja plan](docs/screenshots/14-jogja-plan.jpg)

### Export PDF

A4 in two columns, with a box to tick on every line. About 8 days fit on one page.

![Export PDF](docs/screenshots/15-pdf.jpg)

## Install

You need **Node.js 22.9 or newer** (`node -v` to check; get it from https://nodejs.org) and **an internet connection**.

    npm install

This also installs the AI: the `node-llama-cpp` package (llama.cpp with ready-made programs) and the model, Qwen2.5 1.5B (about 1.1 GB). If llama.cpp already downloaded that model on this computer, it is used and nothing is downloaded again.

- Disk space: about 1.2 GB on a Mac with Apple Silicon, about 1.8 GB on Windows or Linux.
- Memory: the AI needs about 2 GB free while it runs.
- The download failed or was stopped: run `npm run model`.
- To use a model file of your own: set `MODEL_PATH` in `.env`.

## Run

    npm start

(`npm run trip` does the same and restarts when a file changes.)

Open http://localhost:3000. The AI runs inside this server, so no second terminal is needed. The first AI pick takes a little longer while the model loads.

## Use

1. Choose one of the seven continents, then a country.
2. Add places (up to 5) from the list or from the **Destination** field.
3. Optional: tap an interest and the AI picks 3 places from the list.
4. Set **From**, **Month** and **Days**, then **Create a plan**.
5. The plan appears on the right: **Overview** (getting there and hotels), one tab per day, and **Food**. **Export PDF** prints the days.

Indonesia also has **Plan a Jogja trip**, built from the sample data in `places.js`.

## Problems

- **Port 3000 is in use**: stop the other program, or run `PORT=3001 npm start`.
- **"The AI is not available right now"**: run `npm run model`, and close other programs if memory is low.
- **`pnpm` skips install scripts of packages**: if the AI does not start, run `pnpm approve-builds`, then `pnpm install` again. (`npm` needs no extra step.)
- **A search fails**: Wikipedia and Wikivoyage limit many requests in a row. Wait a minute and try again.

Prices, opening hours and travel times are rough or can be out of date. Check them before you go.

## Test

    npm test

## Note

For local use. The server only accepts connections from your own computer. Before putting it online, add per-visitor usage limits. Photos and guide text come from Wikimedia sites, so a public version needs to credit them.

## Credits

- Places, guide text and listings: [Wikivoyage](https://en.wikivoyage.org) (CC BY-SA 4.0).
- Country ranking and photos: [Wikipedia](https://en.wikipedia.org) and [Wikimedia Commons](https://commons.wikimedia.org). Each photo has its own author and licence on Commons. The screenshots above include them.
- Weather: [Open-Meteo](https://open-meteo.com) (CC BY 4.0).
- Icons: [Lucide](https://lucide.dev) (ISC). Font: [Inter](https://rsms.me/inter/) (SIL OFL, see `public/inter.LICENSE.txt`).
- AI: [Qwen2.5 1.5B Instruct](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF), run with [node-llama-cpp](https://node-llama-cpp.withcat.ai).
