<script setup lang="ts">
import MapComponent from '@/components/MapComponent.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { friends, leaveTime, meetingLabel, selectedSpot, tripSummary } from '@/data/sampleMeetup'
</script>

<template>
  <main class="split">
    <section class="split-panel">
      <h1>It's set!</h1>
      <p class="muted votes">3 of 4 voted for this spot</p>

      <div class="summary">
        <h2>{{ selectedSpot.name }}</h2>
        <p>{{ meetingLabel }}</p>
        <p class="trip">{{ tripSummary(selectedSpot) }}</p>
      </div>

      <h2>When to leave</h2>
      <div v-for="(friend, i) in friends" :key="friend.name" class="card-box friend">
        <UserAvatar :label="friend.name.charAt(0)" :color="friend.color" />
        <div>
          <strong>{{ friend.name }}</strong>
          <p class="muted">{{ selectedSpot.minutes[i] }} min · {{ friend.mode }}</p>
        </div>
        <span class="time">{{ leaveTime(selectedSpot.minutes[i]!) }}</span>
      </div>

      <button class="primary-btn directions">Get my directions</button>
      <RouterLink to="/results" class="link-btn back">Back to all spots</RouterLink>
    </section>

    <MapComponent :friends="friends" :spots="[selectedSpot]" :selected="selectedSpot" />
  </main>
</template>

<style scoped>
h1 {
  font-size: 36px;
}

.votes {
  margin: 8px 0 18px;
  font-size: 15px;
}

.summary {
  flex-shrink: 0;
  height: 116px;
  margin-bottom: 28px;
  padding: 22px 20px;
  border-radius: 14px;
  background: var(--mint);
  font-size: 14px;
}

.summary h2 {
  margin-bottom: 10px;
  font-size: 18px;
}

.trip {
  margin-top: 9px;
  color: var(--teal);
  font-size: 13px;
  font-weight: 500;
}

.friend {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 14px;
  height: 64px;
  margin-top: 12px;
  padding: 0 20px 0 13px;
  border-radius: 12px;
  font-size: 12px;
}

.friend strong {
  display: block;
  margin-bottom: 6px;
  font-size: 15px;
  font-weight: 600;
}

.time {
  margin-left: auto;
  font-size: 17px;
  font-weight: 700;
}

.directions {
  margin-top: auto;
}

.back {
  margin: 22px auto 29px;
}
</style>
