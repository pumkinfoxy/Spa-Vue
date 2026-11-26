<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import type { Product } from '@/types'
import { money, categoryLabel } from '@/lib/catalog'

defineProps<{ product: Product }>()

function showPlaceholder(event: Event) {
  const image = event.target as HTMLImageElement
  image.onerror = null
  image.src = '/placeholder.svg'
}
</script>

<template>
  <RouterLink :to="{ name: 'product', params: { id: product.id }, query: $route.query }" class="product-card">
    <div class="product-image">
      <span v-if="product.discountPercentage >= 10" class="discount-badge">−{{ Math.round(product.discountPercentage) }}%</span>
      <img :src="product.thumbnail" :alt="product.title" loading="lazy" width="300" height="300" @error="showPlaceholder" />
    </div>
    <div class="product-info">
      <p class="product-category">{{ categoryLabel(product.category) }}</p>
      <h2>{{ product.title }}</h2>
      <div class="product-bottom">
        <span class="product-price">{{ money(product.price) }}</span>
        <span class="product-rating" :aria-label="`Рейтинг ${product.rating.toFixed(1)} из 5`">
          <Star :size="14" aria-hidden="true" />{{ product.rating.toFixed(1) }}
        </span>
      </div>
    </div>
  </RouterLink>
</template>
