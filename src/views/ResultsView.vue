<script setup lang="ts">
import MapComponent from '@/components/MapComponent.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { friends, selectedSpot, spots, tripSummary } from '@/data/sampleMeetup'

const barScale = 35 // minutes shown by a full bar
</script>

<template>
  <main class="split">
    <section class="split-panel results">
      <h1>{{ spots.length }} fair spots for your group</h1>
      <p class="muted subtitle">Ranked by shortest longest trip, then smallest gap</p>

      <button
        v-for="spot in spots"
        :key="spot.id"
        class="card-box spot"
        :class="{ selected: spot.id === selectedSpot.id }"
        :aria-pressed="spot.id === selectedSpot.id"
        @click="selectedSpot = spot"
      >
        <span class="spot-head">
          <UserAvatar
            :label="spot.id"
            :color="spot.id === selectedSpot.id ? 'var(--teal)' : 'var(--ink)'"
            :size="32"
          />
          <span>
            <strong>{{ spot.name }}</strong>
            <span class="summary">{{ tripSummary(spot) }}</span>
          </span>
        </span>
        <span v-for="(friend, i) in friends" :key="friend.name" class="trip">
          {{ friend.name }}
          <span class="track">
            <span
              class="bar"
              :style="{
                width: `${(spot.minutes[i]! / barScale) * 100}%`,
                background: friend.color,
              }"
            />
          </span>
          <span class="muted">{{ spot.minutes[i] }} min</span>
        </span>
      </button>

      <RouterLink to="/confirmed" class="primary-btn vote">
        Vote for spot {{ selectedSpot.id }}
      </RouterLink>
    </section>

    <MapComponent :friends="friends" :spots="spots" :selected="selectedSpot" show-range />
  </main>
</template>

<style scoped>
.results {
  flex-basis: 524px;
  padding: 24px 32px 42px;
}

h1 {
  font-size: 24px;
}

.subtitle {
  margin: 5px 0 16px;
  font-size: 13px;
}

.spot {
  flex-shrink: 0;
  height: 192px;
  margin-bottom: 14px;
  padding: 15px;
  border-radius: 16px;
  color: inherit;
  text-align: left;
}

.spot.selected {
  padding: 14px;
  border: 2px solid var(--teal);
}

.spot-head {
  display: flex;
  gap: 12px;
  height: 66px;
}

.spot-head strong {
  display: block;
  margin: 6px 0 7px;
  font-size: 16px;
  font-weight: 600;
}

.summary {
  color: var(--teal);
  font-size: 13px;
  font-weight: 500;
}

.trip {
  display: grid;
  grid-template-columns: 42px 300px auto;
  gap: 14px;
  align-items: center;
  height: 25px;
  font-size: 12px;
  font-weight: 500;
}

.trip .muted {
  font-weight: 400;
}

.track,
.bar {
  display: block;
  height: 9px;
  border-radius: 5px;
}

.track {
  background: var(--track);
}

.vote {
  margin-top: auto;
}

@media (max-width: 900px) {
  .trip {
    grid-template-columns: 42px 1fr auto;
  }
}
</style>
