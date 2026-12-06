<script setup lang="ts">
import { MotionConfig, motion, useScroll, useTransform } from 'motion-v'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { initPreferences } = usePortfolioState()
initPreferences()

const { scrollYProgress } = useScroll()
const topOrbY = useTransform(scrollYProgress, [0, 1], ['0%', '28%'])
const bottomOrbY = useTransform(scrollYProgress, [0, 1], ['0%', '-25%'])
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div class="relative min-h-screen w-full overflow-x-clip" style="background-color: var(--bg); color: var(--fg)">
      <!-- Subtle Dotted Mesh Backdrop -->
      <div class="bg-iris-dots pointer-events-none fixed inset-0 z-0 opacity-75" />

      <!-- Ambient Iris / Indigo Parallax Glows -->
      <div class="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <motion.div
          :style="{ y: topOrbY }"
          class="absolute -top-40 right-[-5%] h-[440px] w-[540px] rounded-full bg-violet-600/14 blur-[130px]"
        />
        <motion.div
          :style="{ y: bottomOrbY }"
          class="absolute -bottom-48 left-[-6%] h-[420px] w-[520px] rounded-full bg-indigo-500/12 blur-[130px]"
        />
      </div>

      <!-- Top Bar + macOS Magnification Floating Dock -->
      <MotionDockNav />

      <main class="relative">
        <NuxtPage />
      </main>
    </div>
  </MotionConfig>
</template>
