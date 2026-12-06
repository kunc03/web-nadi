<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence, useMotionValue, useSpring } from 'motion-v'
import { ArrowRight, Mail, GraduationCap, MapPin, Sparkles, CheckCircle2 } from 'lucide-vue-next'
import { nadiaProfile, uiCopy } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

// Kinetic Role Rotator (Motion Demo #2A)
const roleIdx = ref(0)
let roleTimer: ReturnType<typeof setInterval> | null = null

const currentRole = computed(() => {
  const list = nadiaProfile.rotatingRoles[locale.value]
  return list[roleIdx.value % list.length] ?? list[0]
})

// 3D Parallax Portrait Stage (Motion Demo #2B)
const stageRef = ref<HTMLElement | null>(null)
const rawTiltX = useMotionValue(0)
const rawTiltY = useMotionValue(0)
const rotateX = useSpring(rawTiltX, { stiffness: 190, damping: 24 })
const rotateY = useSpring(rawTiltY, { stiffness: 190, damping: 24 })

const onStageMove = (e: MouseEvent) => {
  const el = stageRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5
  rawTiltX.set(-ny * 8)
  rawTiltY.set(nx * 8)
}

const onStageLeave = () => {
  rawTiltX.set(0)
  rawTiltY.set(0)
}

const scrollTo = (id: string) => {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  roleTimer = setInterval(() => {
    roleIdx.value = (roleIdx.value + 1) % nadiaProfile.rotatingRoles[locale.value].length
  }, 2400)
})

onUnmounted(() => {
  if (roleTimer) clearInterval(roleTimer)
})
</script>

<template>
  <section id="overview" class="relative flex min-h-screen items-center overflow-x-clip pt-22 pb-16 sm:pt-28 sm:pb-20">
    <div class="mx-auto w-full max-w-6xl px-4 sm:px-8">
      <div class="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
        <!-- Left: Kinetic Role Rotator + Intro Copy -->
        <div class="min-w-0 lg:col-span-7">
          <motion.div
            :initial="{ opacity: 0, y: 12 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.5 }"
            class="mb-5 flex flex-wrap items-center gap-2"
          >
            <span
              class="inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 font-mono-tech text-[10px] font-semibold sm:px-3.5 sm:text-[11px]"
              style="background-color: var(--iris-soft); color: var(--iris-bright); border: 1px solid var(--border-strong)"
            >
              <Sparkles class="h-3.5 w-3.5 shrink-0" />
              <span class="min-w-0 leading-snug">{{ nadiaProfile.tagline[locale] }}</span>
            </span>

            <span
              class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs"
              style="background-color: var(--bg-subtle); color: var(--fg-muted); border: 1px solid var(--border)"
            >
              <MapPin class="h-3 w-3" style="color: var(--iris)" />
              <span>{{ nadiaProfile.location }}</span>
            </span>
          </motion.div>

          <!-- Headline with AnimatePresence Word Rotator -->
          <motion.div
            :initial="{ opacity: 0, y: 18 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.6, delay: 0.08 }"
          >
            <h1 class="font-display text-[1.95rem] font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.55rem]" style="color: var(--fg)">
              {{ nadiaProfile.fullName }}
            </h1>

            <div class="mt-3 flex flex-wrap items-center gap-2 text-lg font-semibold sm:gap-2.5 sm:text-2xl">
              <span style="color: var(--fg-muted)">
                {{ locale === 'en' ? 'Driven as' : 'Berperan sebagai' }}
              </span>
              <div
                class="relative inline-flex h-10 min-w-[180px] max-w-full items-center overflow-hidden rounded-xl px-3 sm:min-w-[225px] sm:px-3.5"
                style="background-color: var(--iris-soft); border: 1px solid var(--border-strong)"
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    :key="currentRole"
                    :initial="{ y: 18, opacity: 0, filter: 'blur(4px)' }"
                    :animate="{ y: 0, opacity: 1, filter: 'blur(0px)' }"
                    :exit="{ y: -18, opacity: 0, filter: 'blur(4px)' }"
                    :transition="{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }"
                    class="font-display font-bold"
                    style="color: var(--iris-bright)"
                  >
                    {{ currentRole }}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          <!-- Intro Copy -->
          <motion.p
            :key="`bio-${locale}`"
            :initial="{ opacity: 0, y: 16 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.6, delay: 0.18 }"
            class="mt-6 max-w-xl text-base leading-relaxed sm:text-[17px]"
            style="color: var(--fg-muted)"
          >
            {{ nadiaProfile.introBio[locale] }}
          </motion.p>

          <!-- University Badge -->
          <motion.div
            :initial="{ opacity: 0, y: 12 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.5, delay: 0.26 }"
            class="mt-5 inline-flex items-center gap-2 text-xs font-medium sm:text-sm"
            style="color: var(--fg)"
          >
            <GraduationCap class="h-4 w-4" style="color: var(--iris)" />
            <span>{{ nadiaProfile.university }}</span>
          </motion.div>

          <!-- CTAs -->
          <motion.div
            :initial="{ opacity: 0, y: 16 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.55, delay: 0.34 }"
            class="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <motion.button
              type="button"
              :while-hover="{ scale: 1.03, y: -2 }"
              :while-press="{ scale: 0.96 }"
              class="inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_32px_rgba(140,82,255,0.35)]"
              style="background: linear-gradient(135deg, var(--iris), #4f46e5)"
              @click="scrollTo('projects')"
            >
              <span>{{ copy.heroExplore }}</span>
              <ArrowRight class="h-4 w-4" />
            </motion.button>

            <motion.button
              type="button"
              :while-hover="{ scale: 1.03, y: -2 }"
              :while-press="{ scale: 0.96 }"
              class="inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-3.5 text-sm font-medium transition-colors"
              style="border: 1px solid var(--border-strong); background-color: var(--bg-card); color: var(--fg)"
              @click="scrollTo('contact')"
            >
              <Mail class="h-4 w-4" style="color: var(--iris)" />
              <span>{{ copy.heroContact }}</span>
            </motion.button>
          </motion.div>
        </div>

        <!-- Right: 3D Parallax Portrait Stage with Floating Telemetry Chips -->
        <motion.div
          :initial="{ opacity: 0, scale: 0.94, y: 20 }"
          :animate="{ opacity: 1, scale: 1, y: 0 }"
          :transition="{ duration: 0.75, delay: 0.2 }"
          class="min-w-0 lg:col-span-5"
        >
          <div
            ref="stageRef"
            class="relative mx-auto w-full max-w-[390px]"
            style="perspective: 1100px"
            @mousemove="onStageMove"
            @mouseleave="onStageLeave"
          >
            <motion.div
              :style="{ rotateX, rotateY, transformStyle: 'preserve-3d' }"
              class="card-surface relative overflow-hidden rounded-[28px] p-5 shadow-[0_28px_80px_rgba(11,10,18,0.45)]"
            >
              <!-- Soft Iris Gradient Halo behind Cutout Portrait -->
              <div
                class="relative h-[295px] w-full overflow-hidden rounded-[22px] sm:h-[380px]"
                style="background: radial-gradient(circle at 55% 32%, rgba(140, 82, 255, 0.28), rgba(79, 70, 229, 0.08) 58%, transparent 80%); border: 1px solid var(--border)"
              >
                <!-- Cleanly Framed Cutout Portrait of Nadia Septiani -->
                <img
                  :src="nadiaProfile.portraitUrl"
                  :alt="nadiaProfile.fullName"
                  class="pointer-events-none h-full w-full origin-[56%_36%] scale-[1.82] object-contain object-center select-none"
                />

                <!-- Bottom Info Glass Overlay -->
                <div
                  class="glass-panel absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl px-4 py-2.5"
                >
                  <div>
                    <div class="font-display text-sm font-bold" style="color: var(--fg)">
                      {{ nadiaProfile.displayName }}
                    </div>
                    <div class="font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                      PM · System Analyst · Data
                    </div>
                  </div>
                  <span
                    class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-semibold"
                    style="background-color: rgba(16, 185, 129, 0.14); color: var(--emerald)"
                  >
                    <CheckCircle2 class="h-3 w-3" />
                    5 Projects
                  </span>
                </div>
              </div>
            </motion.div>

            <!-- Floating Orbital Chips (gently bobbing with Motion) -->
            <motion.div
              :animate="{ y: [0, -7, 0] }"
              :transition="{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }"
              class="glass-panel absolute -left-3 top-8 hidden rounded-xl px-3 py-1.5 font-mono-tech text-[11px] font-medium shadow-lg sm:block"
              style="color: var(--fg)"
            >
              {{ copy.heroFloatA }}
            </motion.div>

            <motion.div
              :animate="{ y: [0, 7, 0] }"
              :transition="{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }"
              class="glass-panel absolute -right-3 top-24 hidden rounded-xl px-3 py-1.5 font-mono-tech text-[11px] font-medium shadow-lg sm:block"
              style="color: var(--iris-bright)"
            >
              {{ copy.heroFloatB }}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
</template>
