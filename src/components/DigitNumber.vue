<template>
  <svg data-name="圖層_1" xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 353.81 733.69">
    <!-- Generator: Adobe Illustrator 31.0.0, SVG Export Plug-In . SVG Version: 2.1.5 Build 84)  -->

    <rect
      :class="{ active: '02356789'.includes(data) }"
      x="25.85"
      y="0"
      width="302.11"
      height="37.91"
      rx="16.16"
      ry="16.16"
    />
    <rect
      :class="{ active: '045689'.includes(data) }"
      x="-132.1"
      y="174.08"
      width="302.11"
      height="37.91"
      rx="16.16"
      ry="16.16"
      transform="translate(211.99 174.08) rotate(90)"
    />
    <rect
      :class="{ active: '01234789'.includes(data) }"
      x="183.8"
      y="174.08"
      width="302.11"
      height="37.91"
      rx="16.16"
      ry="16.16"
      transform="translate(527.89 -141.82) rotate(90)"
    />
    <rect
      :class="{ active: '2345689'.includes(data) }"
      x="25.85"
      y="348.17"
      width="302.11"
      height="37.91"
      rx="16.16"
      ry="16.16"
    />
    <rect
      :class="{ active: '0268'.includes(data) }"
      x="-132.1"
      y="521.7"
      width="302.11"
      height="37.91"
      rx="16.16"
      ry="16.16"
      transform="translate(-521.7 559.61) rotate(-90)"
    />
    <rect
      :class="{ active: '013456789'.includes(data) }"
      x="183.8"
      y="521.7"
      width="302.11"
      height="37.91"
      rx="16.16"
      ry="16.16"
      transform="translate(-205.8 875.51) rotate(-90)"
    />
    <rect
      :class="{ active: '0235689'.includes(data) }"
      x="25.85"
      y="695.78"
      width="302.11"
      height="37.91"
      rx="16.16"
      ry="16.16"
    />
    <circle :class="{ active: data === ':' }" cx="176.9" cy="196.84" r="25.27" />
    <circle :class="{ active: data === ':' }" cx="176.9" cy="540.65" r="25.27" />
  </svg>
</template>

<script setup>
defineProps({
  color: String,
  data: String,
});
</script>

<style scoped>
svg {
  width: auto;
  height: 200px;
  filter: drop-shadow(0px 0px 5px #ffe);
}

rect,
circle {
  fill: transparent;
}

.active {
  fill: v-bind(color);
}
</style>
