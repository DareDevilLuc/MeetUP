<script setup lang="ts">
import UserAvatar from '@/components/UserAvatar.vue'
import { friends } from '@/data/sampleMeetup'
import mapImage from '@/assets/home/map.png'
import routeAna from '@/assets/home/route-ana.svg'
import routeBen from '@/assets/home/route-ben.svg'
import routeCarlo from '@/assets/home/route-carlo.svg'
import routeDani from '@/assets/home/route-dani.svg'

// Positions are pixels in the 780 x 828 Figma frame, scaled as percentages
const place = (x: number, y: number) => ({ left: `${x / 7.8}%`, top: `${y / 8.28}%` })
const box = (x: number, y: number, w: number, h: number) => ({
  ...place(x, y),
  width: `${w / 7.8}%`,
  height: `${h / 8.28}%`,
})

const images = [
  { src: mapImage, style: box(0, -131.6, 780, 1299.8) },
  { src: routeAna, style: box(341.7, 99.3, 18.6, 281.7) },
  { src: routeBen, style: box(342.6, 288.4, 204, 93.8) },
  { src: routeCarlo, style: box(108, 380, 236.4, 332.9) },
  { src: routeDani, style: box(232.8, 247.4, 111.5, 134.4) },
]
const pins = [place(358.8, 99.4), place(546, 289.8), place(109.2, 712.1), place(234, 248.4)]
</script>

<template>
  <main class="split">
    <section class="intro">
      <h1>Meet in the middle, fairly.</h1>
      <p class="muted lead-text">
        Share where everyone is. MeetUP suggests spots where no one gets stuck with a much longer
        trip.
      </p>
      <RouterLink to="/lobby" class="primary-btn">Create a meet-up</RouterLink>
      <input
        class="code-input"
        placeholder="Paste an invite link or code"
        aria-label="Invite link or code"
      />
      <p class="muted note">No account needed to join</p>
    </section>

    <div class="cover" aria-hidden="true">
      <div class="scene">
        <img
          v-for="image in images"
          :key="image.src"
          :src="image.src"
          :style="image.style"
          alt=""
        />
        <div v-for="(friend, i) in friends" :key="friend.name" class="pin" :style="pins[i]">
          <UserAvatar :label="friend.name.charAt(0)" :color="friend.color" />
          <span class="pin-name">{{ friend.name }}</span>
        </div>
        <UserAvatar label="★" :size="44" class="pin" :style="place(343.2, 380.9)" />
      </div>
    </div>
  </main>
</template>

<style scoped>
.intro {
  flex: 0 0 45.83%;
  padding: 118px 40px 40px 80px;
}

.intro h1 {
  max-width: 540px;
  font-size: 56px;
}

.lead-text {
  max-width: 460px;
  margin: 24px 0 56px;
  font-size: 18px;
}

.primary-btn,
.code-input {
  max-width: 360px;
}

.code-input {
  width: 100%;
  height: 52px;
  margin: 24px 0 18px;
  padding: 0 15px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
  font-size: 15px;
}

.code-input::placeholder {
  color: var(--muted);
}

.note {
  font-size: 13px;
}

.cover {
  flex: 1;
  min-height: 400px;
  overflow: hidden;
  container-type: size;
}

/* Fills the cover while keeping the Figma frame's proportions */
.scene {
  position: relative;
  width: max(100cqw, 100cqh * 780 / 828);
  aspect-ratio: 780 / 828;
}

.scene img,
.pin {
  position: absolute;
}

.pin {
  transform: translate(-50%, -50%);
}

.pin-name {
  position: absolute;
  top: 10px;
  left: 42px;
  font-size: 13px;
  font-weight: 600;
}

@media (max-width: 900px) {
  .intro {
    padding: 48px 24px;
  }

  .intro h1 {
    font-size: 40px;
  }
}
</style>
