<script setup lang="ts">
import mapImage from '@/assets/home/map.png'

// Positions are pixels in the 780 x 828 Figma frame, scaled as percentages
const place = (x: number, y: number) => ({ left: `${x / 7.8}%`, top: `${y / 8.28}%` })
const box = (x: number, y: number, w: number, h: number) => ({
  ...place(x, y),
  width: `${w / 7.8}%`,
  height: `${h / 8.28}%`,
})

const images = [
  { src: mapImage, style: box(0, -131.6, 780, 1299.8) },
]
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

@media (max-width: 1024px) {
  .intro {
    padding: 48px 24px;
  }

  .intro h1 {
    font-size: 40px;
  }
}
</style>
