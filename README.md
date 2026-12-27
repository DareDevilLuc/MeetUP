# MeetUP

MeetUP helps a group find a fair place to meet. Add where everyone is coming from and how long they're willing to travel, and it finds cafes and malls that everyone can reach.

**Try it live: [meet-up-hazel.vercel.app](https://meet-up-hazel.vercel.app)**

## The problem

Friends often live far apart. The middle point on a map isn't always fair, because roads, traffic and how people travel can make one person's trip much longer. MeetUP is for groups of friends, classmates or coworkers who want a place where no one gets stuck with a much longer trip.

## How to use it

1. Click **Create a meet-up**.
2. Search for each person's starting point. You need at least two people.
3. Set the longest trip each person will make, and choose car, bike or walk.
4. Pick a place from the list to compare everyone's travel time.
5. Click **Copy to share** to send the place to your friends.

It works best for places in and around Cebu.

## Features

- Search for each person's starting point
- Set the longest trip each person will make, by car, bike or on foot
- See the area everyone can reach on the map
- Compare cafes and malls, sorted by the longest trip
- Open a place in Google Maps or copy it to share

## Graph model

| Part | In MeetUP |
| --- | --- |
| Vertices | Each person's starting point, and each cafe or mall |
| Edges | A trip from one person to one place |
| Directed | Yes, from person to place. The trip back can take a different time because of one-way streets. |
| Weighted | Yes, by travel time in seconds |

People only connect to places, so this is a bipartite graph. The times below are examples, shown in minutes:

```mermaid
graph LR
  Cole -- 8 min --> A[Cafe A]
  Angelo -- 10 min --> A
  Cj -- 9 min --> A
  Kyle -- 30 min --> A
  Cole -- 14 min --> B[Cafe B]
  Angelo -- 13 min --> B
  Cj -- 12 min --> B
  Kyle -- 15 min --> B
```

MeetUP picks **Cafe B**. Its longest trip is 15 minutes, while Kyle would need 30 minutes to reach Cafe A.

## Implementation

The graph is stored as a matrix of travel times, with one row per person and one column per place. A matrix fits because the app needs the time from every person to every place it compares.

The travel times come from the Mapbox Matrix API. We use it instead of our own road network because it already handles one-way streets, turn restrictions, and different routes for cars, bikes and walking.

## Algorithms

1. **Reachable area:** Mapbox finds how far each person can go within their time limit. MeetUP overlaps those areas and keeps only the places inside, so everyone can reach them.
2. **Fastest trips:** Mapbox finds the fastest trip from each person to each place. These times are the edge weights.
3. **Fairest place:** for each place, MeetUP takes the longest trip anyone would make, then sorts the places from smallest to largest. This is a minimax search, similar to the graph center problem. For `F` people and `P` places, it takes `O(F × P + P log P)` time.

## Run it on your computer

You only need this if you want to work on the code. To use the app, open the [live version](https://meet-up-hazel.vercel.app).

You need:

- [Node.js](https://nodejs.org/) 22.18 or later in version 22, or 24.12 or later
- A [Mapbox](https://www.mapbox.com/) account, for the access token

**1. Get the code**

```sh
git clone https://github.com/DareDevilLuc/MeetUP.git
cd MeetUP
```

**2. Install the packages**

```sh
npm install
```

**3. Add your Mapbox token**

Copy the example file:

```sh
cp .env.example .env
```

Open `.env` and replace the example value with your public token, which starts with `pk.`. You can find it on the [Mapbox access tokens page](https://console.mapbox.com/account/access-tokens/).

Never commit `.env`.

**4. Run the app**

```sh
npm run dev
```

Open http://localhost:5173 in your browser. Press `Ctrl + C` in the terminal to stop the app.

If the map area is empty, check that `.env` has your token, then restart the app.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app while you work on it |
| `npm run type-check` | Checks the code for type errors |
| `npm run build` | Checks types and builds the app into `dist` |
| `npm run preview` | Runs the built app on your computer |

## Updating the places

The cafes and malls are in `public/meetup_pois.json`. To make a new version from a full OpenStreetMap places file for the Philippines, run:

```sh
node scripts/filter-pois.mjs path/to/points_of_interest.geojson
```

## Built with

- [Vue 3](https://vuejs.org/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/) and [Pinia](https://pinia.vuejs.org/)
- [Vuetify](https://vuetifyjs.com/), [Bootstrap](https://getbootstrap.com/) and [Lucide](https://lucide.dev/) icons
- [Mapbox](https://docs.mapbox.com/) for the map, address search, travel areas and travel times
- [Leaflet](https://leafletjs.com/) and [OpenStreetMap](https://www.openstreetmap.org/copyright) for the homepage map
- [Turf](https://turfjs.org/) for finding the area everyone can reach

Place data © OpenStreetMap contributors.