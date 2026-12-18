<script setup>
defineProps({
  variant: {
    type: String,
    default: 'primary' // primary (jade), secondary (morado), outline, ghost
  },
  type: { type: String, default: 'button' }
})
</script>

<template>
  <button
    :type="type"
    :class="[
      'px-4 sm:px-5 py-2.5 min-h-[44px] rounded-xl font-display font-bold text-sm leading-snug transition-all duration-200 cursor-pointer active:scale-95',
      variant === 'primary' ? 'bg-jade text-white shadow-md shadow-jade/30 hover:bg-[#057a54]' : '',
      variant === 'secondary'
        ? 'bg-morado text-white shadow-md shadow-morado/30 hover:bg-[#35307a]'
        : '',
      variant === 'outline'
        ? 'bg-transparent border-2 border-morado text-morado hover:bg-morado/5'
        : '',
      variant === 'ghost'
        ? 'bg-transparent text-morado dark:text-slate-200 hover:bg-morado/10 dark:hover:bg-white/10'
        : ''
    ]"
  >
    <slot />
  </button>
</template>
