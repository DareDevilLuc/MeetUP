<script setup lang="ts">
import { ref } from 'vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { friends, meetingLabel, travelModes } from '@/data/sampleMeetup'

const metrics = [
  { name: 'Travel time', detail: 'Accounts for how each person travels' },
  { name: 'Distance', detail: 'Compares kilometres only' },
]
const placeKinds = ['Café', 'Food', 'Mall', 'Park', 'Study spot']

const metric = ref('Travel time')
const selectedKinds = ref(['Café', 'Food'])
</script>

<template>
  <main class="card-box preferences">
    <h1>What should be fair?</h1>
    <p class="muted subtitle">You can change this later and recalculate.</p>

    <div class="metrics">
      <label v-for="{ name, detail } in metrics" :key="name" class="card-box metric">
        <input v-model="metric" type="radio" :value="name" class="visually-hidden" />
        <strong>{{ name }}</strong>
        <span class="muted">{{ detail }}</span>
      </label>
    </div>

    <h2>Kind of place</h2>
    <div class="chips kinds">
      <label v-for="kind in placeKinds" :key="kind" class="chip">
        <input v-model="selectedKinds" type="checkbox" :value="kind" class="visually-hidden" />
        {{ kind }}
      </label>
    </div>

    <h2>How is everyone getting there?</h2>
    <div v-for="friend in friends" :key="friend.name" class="chips friend">
      <UserAvatar :label="friend.name.charAt(0)" :color="friend.color" />
      <span class="friend-name">{{ friend.name }}</span>
      <label v-for="mode in travelModes" :key="mode" class="chip">
        <input
          v-model="friend.mode"
          type="radio"
          :name="friend.name"
          :value="mode"
          class="visually-hidden"
        />
        {{ mode }}
      </label>
    </div>

    <p class="meeting">Meeting on {{ meetingLabel }}</p>
    <RouterLink to="/results" class="primary-btn">Find fair spots</RouterLink>
  </main>
</template>

<style scoped>
.preferences {
  max-width: 720px;
  margin: 36px auto;
  padding: 39px 47px 35px;
  border-radius: 20px;
}

.subtitle {
  margin: 6px 0 26px;
  font-size: 15px;
}

.metrics {
  display: flex;
  gap: 16px;
  margin-bottom: 34px;
}

.metric {
  position: relative;
  flex: 1;
  min-height: 96px;
  padding: 21px 19px;
  font-size: 13px;
  cursor: pointer;
}

.metric strong {
  display: block;
  margin-bottom: 9px;
  font-size: 17px;
  font-weight: 600;
}

.metric:has(:checked) {
  border-color: var(--teal);
  background: var(--mint);
}

.metric:has(:focus-visible),
.chip:has(:focus-visible) {
  outline: 2px solid var(--ink);
  outline-offset: 2px;
}

h2 {
  margin-bottom: 12px;
  font-size: 15px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.kinds {
  gap: 10px;
  margin-bottom: 31px;
}

.chip {
  position: relative;
  padding: 10px 16px;
  border: 1px solid var(--line);
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.chip:has(:checked) {
  border-color: var(--teal);
  background: var(--teal);
  color: #fff;
}

.friend {
  margin-top: 17px;
}

.friend-name {
  width: 100px;
  padding-left: 4px;
  font-size: 15px;
  font-weight: 500;
}

.meeting {
  margin: 28px 0 25px;
  font-size: 14px;
  font-weight: 500;
}
</style>
