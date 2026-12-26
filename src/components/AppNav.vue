<script setup lang="ts">
</script>

<template>
  <nav class="nav-bar">
    <RouterLink to="/" class="logo">
    <span class="logo-mark" /> MeetUP
    </RouterLink>
  </nav>
</template>

<style scoped>
.nav-bar {
  display: flex;
  align-items: center;
  gap: 32px;
  height: 72px;
  padding: 0 46px 0 40px;
  border-bottom: 1px solid var(--line);
  background: #fff;
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--ink);
  font-size: 22px;
  font-weight: 700;
  text-decoration: none;
}

.logo-mark {
  width: 28px;
  height: 28px;
  border: 10px solid var(--teal);
  border-radius: 50%;
}

</style>
