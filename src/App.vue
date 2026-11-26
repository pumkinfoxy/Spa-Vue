<script setup lang="ts">
import { Shapes } from 'lucide-vue-next'
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="site-width header-content">
        <RouterLink to="/" class="brand" aria-label="FORMA — на главную">
          <Shapes :size="26" :stroke-width="1.8" />
          <span>FORMA<span class="text-primary">.</span></span>
        </RouterLink>
        <RouterLink to="/" class="header-link">Каталог</RouterLink>
      </div>
    </header>

    <main class="flex-1"><RouterView /></main>

    <footer class="site-footer">
      <div class="site-width footer-content">
        <span class="font-semibold text-foreground">FORMA.</span>
        <span>Вещи для повседневной жизни</span>
      </div>
    </footer>
  </div>
</template>
