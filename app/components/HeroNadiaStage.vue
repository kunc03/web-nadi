<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence, useMotionValue, useSpring } from 'motion-v'
import { ArrowRight, Mail, GraduationCap, MapPin } from 'lucide-vue-next'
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

// 3D Editorial Portrait Stage (Motion Demo #2B)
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
  rawTiltX.set(-ny * 6)
  rawTiltY.set(nx * 6)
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
  <section id="overview" class="relative overflow-x-clip pt-24 pb-16 sm:pt-28 sm:pb-24">
    <div class="mx-auto w-full max-w-6xl px-4 sm:px-8">
      <!-- Top Editorial Masthead Eyebrow Strip -->
      <motion.div
        :initial="{ opacity: 0, y: 10 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ duration: 0.45 }"
        class="mb-6 flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
        style="border-color: var(--border)"
      >
        <span class="editorial-label min-w-0" style="color: var(--acc)">
          {{ nadiaProfile.tagline[locale] }}
        </span>
        <span class="editorial-label inline-flex items-center gap-1.5" style="color: var(--fg-muted)">
          <MapPin class="h-3 w-3 shrink-0" style="color: var(--acc)" />
          <span>{{ nadiaProfile.location }}</span>
        </span>
      </motion.div>

      <div class="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <!-- Left: Bodoni Moda Editorial Poster Masthead & Thesis -->
        <div class="min-w-0 lg:col-span-7">
          <motion.div
            :initial="{ opacity: 0, y: 18 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }"
          >
            <h1
              class="font-didone text-[3.1rem] font-normal leading-[0.88] tracking-[-0.035em] sm:text-[4.8rem] lg:text-[5.5rem]"
              style="color: var(--fg)"
            >
              Nadia Putri
              <span class="block italic tracking-[-0.04em]" style="color: var(--acc)">
                Septiani
              </span>
            </h1>

            <!-- Classic Editorial Italic Subtitle + Live Role Rotator -->
            <div class="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-2 border-l-2 pl-4" style="border-color: var(--border-strong)">
              <span class="font-editorial text-lg italic sm:text-xl" style="color: var(--fg-muted)">
                {{ locale === 'en' ? 'Focused as' : 'Fokus sebagai' }}
              </span>
              <div class="relative inline-flex h-8 min-w-[200px] items-center overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    :key="currentRole"
                    :initial="{ y: 14, opacity: 0, filter: 'blur(3px)' }"
                    :animate="{ y: 0, opacity: 1, filter: 'blur(0px)' }"
                    :exit="{ y: -14, opacity: 0, filter: 'blur(3px)' }"
                    :transition="{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }"
                    class="font-editorial text-xl font-medium italic sm:text-2xl"
                    style="color: var(--fg)"
                  >
                    {{ currentRole }}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          <!-- Intro Thesis -->
          <motion.p
            :key="`bio-${locale}`"
            :initial="{ opacity: 0, y: 14 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.55, delay: 0.14 }"
            class="font-editorial mt-7 max-w-xl text-lg leading-[1.6] sm:text-[1.22rem]"
            style="color: var(--fg-muted)"
          >
            {{ nadiaProfile.introBio[locale] }}
          </motion.p>

          <!-- Academic Credentials -->
          <motion.div
            :initial="{ opacity: 0, y: 10 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.5, delay: 0.22 }"
            class="mt-6 inline-flex items-center gap-2 text-xs font-medium sm:text-sm"
            style="color: var(--fg)"
          >
            <GraduationCap class="h-4 w-4 shrink-0" style="color: var(--acc)" />
            <span class="font-editorial text-base">{{ nadiaProfile.university }}</span>
          </motion.div>

          <!-- Editorial CTAs -->
          <motion.div
            :initial="{ opacity: 0, y: 14 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.55, delay: 0.28 }"
            class="mt-8 flex flex-wrap items-center gap-4"
          >
            <motion.button
              type="button"
              :while-hover="{ y: -2 }"
              :while-press="{ scale: 0.97 }"
              class="editorial-label group inline-flex cursor-pointer items-center gap-2.5 px-6 py-3.5 transition-opacity hover:opacity-90"
              style="background-color: var(--acc); color: var(--acc-contrast)"
              @click="scrollTo('projects')"
            >
              <span>{{ copy.heroExplore }}</span>
              <ArrowRight class="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </motion.button>

            <motion.button
              type="button"
              :while-hover="{ y: -2 }"
              :while-press="{ scale: 0.97 }"
              class="editorial-label inline-flex cursor-pointer items-center gap-2 px-5 py-3.5 transition-colors"
              style="border: 1px solid var(--border-strong); color: var(--fg)"
              @click="scrollTo('contact')"
            >
              <Mail class="h-3.5 w-3.5" style="color: var(--acc)" />
              <span>{{ copy.heroContact }}</span>
            </motion.button>
          </motion.div>
        </div>

        <!-- Right: Architectural Gallery Portrait Stage (Square Frame + Warm Cream Mat) -->
        <motion.div
          :initial="{ opacity: 0, scale: 0.96, y: 18 }"
          :animate="{ opacity: 1, scale: 1, y: 0 }"
          :transition="{ duration: 0.7, delay: 0.16 }"
          class="min-w-0 lg:col-span-5"
        >
          <div
            ref="stageRef"
            class="relative mx-auto w-full max-w-[380px]"
            style="perspective: 1100px"
            @mousemove="onStageMove"
            @mouseleave="onStageLeave"
          >
            <motion.div
              :style="{
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-strong)',
              }"
              class="p-3 sm:p-4"
            >
              <!-- Sharp 0px Archival Portrait Frame -->
              <div
                class="relative h-[300px] w-full overflow-hidden sm:h-[380px]"
                style="background: radial-gradient(circle at 54% 34%, #efe5d5 0%, #dfd0b9 64%, #cbb79b 100%); border: 1px solid var(--border)"
              >
                <img
                  :src="nadiaProfile.portraitUrl"
                  :alt="nadiaProfile.fullName"
                  class="pointer-events-none h-full w-full origin-[56%_36%] scale-[1.82] object-contain object-center select-none"
                />
              </div>

              <!-- Editorial Gallery Plate Caption -->
              <div class="mt-3 flex items-center justify-between gap-2 border-t pt-2.5" style="border-color: var(--border)">
                <span class="editorial-label text-[10px]" style="color: var(--fg)">
                  FIG. 01 · {{ nadiaProfile.displayName }}
                </span>
                <span class="editorial-label text-[10px]" style="color: var(--acc)">
                  5 CASE STUDIES
                </span>
              </div>
            </motion.div>

            <!-- Quiet Editorial Margin Callouts (diagonal spacing clear of portrait figure) -->
            <motion.div
              :animate="{ y: [0, -5, 0] }"
              :transition="{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }"
              class="glass-panel editorial-label absolute -left-3 top-7 hidden px-3 py-1.5 text-[10px] sm:block"
              style="color: var(--fg); border-color: var(--border-strong)"
            >
              {{ copy.heroFloatA }}
            </motion.div>

            <motion.div
              :animate="{ y: [0, 5, 0] }"
              :transition="{ duration: 4.0, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }"
              class="glass-panel editorial-label absolute -right-3 bottom-16 hidden px-3 py-1.5 text-[10px] sm:block"
              style="color: var(--acc); border-color: var(--border-strong)"
            >
              {{ copy.heroFloatB }}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
</template>
