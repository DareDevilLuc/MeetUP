<script setup lang="ts">
import { ref } from 'vue'
import Locations from '@/components/Locations.vue'
import MapComponent from '@/components/MapComponent.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { friends, groupName, inviteLink } from '@/data/sampleMeetup'

const ready = friends.filter((f) => f.area)
const copied = ref(false)

async function copyLink() {
  await navigator.clipboard.writeText(inviteLink)
  copied.value = true
}
</script>

<template>
  <main class="split">
    <section class="split-panel">
      <h1>{{ groupName }}</h1>
      <p class="muted status">
        {{ ready.length }} of {{ friends.length }} friends have shared a location
      </p>

      <div class="invite">
        {{ inviteLink }}
        <button class="link-btn" @click="copyLink">{{ copied ? 'Copied' : 'Copy link' }}</button>
      </div>

      <div v-for="(friend, i) in friends" :key="friend.name" class="card-box friend">
        <UserAvatar :label="friend.name.charAt(0)" :color="friend.color" :size="44" />
        <div>
          <h2>{{ friend.name }}{{ i === 0 ? ' (you)' : '' }}</h2>
          <p class="muted detail">
            {{ friend.area ? `${friend.area} · ${friend.mode}` : 'Waiting for location…' }}
          </p>
        </div>
        <span class="state" :class="{ waiting: !friend.area }">
          {{ friend.area ? 'Ready' : 'Remind' }}
        </span>
      </div>

      <p class="muted hint">Can't share GPS? Type an address or drop a pin.</p>
      <Locations />
      <RouterLink to="/preferences" class="primary-btn next">Next: set preferences</RouterLink>
    </section>

    <MapComponent :friends="ready" />
  </main>
</template>

<style scoped>
.status {
  margin: 6px 0 18px;
  font-size: 15px;
}

.invite {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  margin-bottom: 20px;
  padding: 0 27px 0 16px;
  border-radius: 10px;
  background: var(--mint);
  font-size: 14px;
  font-weight: 500;
}

.friend {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 16px;
  height: 88px;
  margin-bottom: 16px;
  padding: 0 15px;
}

.detail {
  margin-top: 8px;
  font-size: 13px;
}

.state {
  width: 54px;
  margin-left: auto;
  color: var(--teal);
  font-size: 13px;
  font-weight: 600;
}

.state.waiting {
  color: var(--orange);
}

.hint {
  margin: 8px 0 12px;
  font-size: 13px;
}

.next {
  margin-top: auto;
}
</style>
