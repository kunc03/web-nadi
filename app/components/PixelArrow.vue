<script setup lang="ts">
defineProps<{
  color?: string
}>()
</script>

<template>
  <!-- Signature dotted pixel arrow motif inspired by thelonelypixel.co.uk -->
  <svg
    width="24"
    height="9"
    viewBox="0 0 24 9"
    fill="none"
    aria-hidden="true"
    class="inline-block shrink-0 transition-transform duration-300 group-hover:translate-x-1.5"
    :style="{ color: color || 'var(--coral)' }"
  >
    <rect x="0" y="4" width="1.5" height="1.5" fill="currentColor" />
    <rect x="3.5" y="4" width="1.5" height="1.5" fill="currentColor" />
    <rect x="7" y="4" width="1.5" height="1.5" fill="currentColor" />
    <rect x="10.5" y="4" width="1.5" height="1.5" fill="currentColor" />
    <rect x="14" y="4" width="1.5" height="1.5" fill="currentColor" />
    <rect x="17.5" y="4" width="1.5" height="1.5" fill="currentColor" />
    <rect x="21" y="4" width="1.5" height="1.5" fill="currentColor" />
    <rect x="17.5" y="0.5" width="1.5" height="1.5" fill="currentColor" />
    <rect x="19.5" y="2.2" width="1.5" height="1.5" fill="currentColor" />
    <rect x="19.5" y="5.8" width="1.5" height="1.5" fill="currentColor" />
    <rect x="17.5" y="7.5" width="1.5" height="1.5" fill="currentColor" />
  </svg>
</template>
