<template>
  <img
    v-if="showImage"
    class="clublogo scv-logo"
    :src="imageSrc"
    :alt="alt"
    loading="lazy"
    @error="failed = true"
  />
  <span
    v-else
    class="scv-logo scv-logo--initials"
    :style="{ background: initialsColor(name) }"
    :title="name"
    role="img"
    :aria-label="alt || name"
  >{{ teamInitials(name) }}</span>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import noImage from '@/assets/no_image.png';
import { initialsColor, teamInitials } from '@/utils/initials';

const props = defineProps({
  src: { type: String, default: null },
  name: { type: String, default: '' },
  alt: { type: String, default: '' },
  /** 'initials' (cards, lists, widgets) or 'image' (classic table: the no_image placeholder). */
  placeholder: { type: String, default: 'initials' },
});

const failed = ref(false);
watch(() => props.src, () => { failed.value = false; });

const hasLogo = computed(() => !!props.src && props.src !== noImage && !failed.value);
const showImage = computed(() => hasLogo.value || props.placeholder === 'image');
const imageSrc = computed(() => (hasLogo.value ? props.src : noImage));
</script>
