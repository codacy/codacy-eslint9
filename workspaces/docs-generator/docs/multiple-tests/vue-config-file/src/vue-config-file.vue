<script setup lang="ts">
const items = ['a', 'b']
const unusedCount = 1
const _ignoredByConfig = 2
</script>

<template>
  <ul>
    <li v-for="item in items">{{ item }}</li>
  </ul>
</template>
