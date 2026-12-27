<script setup lang="ts">
import HomeMap from '@/components/HomeMap.vue'
</script>

<template>
  <main class="split">
    <section class="intro">
      <h1>Meet in the middle, fairly.</h1>
      <p class="muted lead-text">
        Share where everyone is. MeetUP suggests spots where no one gets stuck with a much longer
        trip.
      </p>
      <RouterLink to="/lobby" class="primary-btn start-btn">Create a meet-up</RouterLink>
    </section>

    <HomeMap class="cover" />
  </main>
</template>

<style scoped>
.intro {
  display: flex;
  flex: 0 0 max(40%, 500px);
  flex-direction: column;
  justify-content: center;
  padding: 40px 40px 80px 80px;
}

.intro h1 {
  max-width: 540px;
  font-size: 56px;
  letter-spacing: -1px;
  line-height: 1.08;
}

.lead-text {
  max-width: 460px;
  margin: 24px 0 40px;
  font-size: 18px;
  line-height: 1.5;
}

.start-btn {
  max-width: 260px;
}

.cover {
  flex: 1;
  min-height: 400px;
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