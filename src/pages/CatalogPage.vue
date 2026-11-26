<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, X, PackageOpen, RotateCcw, ChevronLeft, ChevronRight, CircleAlert } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import ProductCard from '@/components/ProductCard.vue'
import { useProducts } from '@/composables/useProducts'
import { filterProducts, categoryLabel } from '@/lib/catalog'

const PAGE_SIZE = 12
const route = useRoute()
const router = useRouter()
const { products, categories, loading, error, load } = useProducts()

function updateQuery(values: Record<string, string | undefined>) {
  router.replace({ query: { ...route.query, ...values } })
}

const search = computed({
  get: () => String(route.query.q || ''),
  set: (value: string) => updateQuery({ q: value || undefined, page: undefined }),
})
const category = computed({
  get: () => String(route.query.category || 'all'),
  set: (value: string) => updateQuery({ category: value === 'all' ? undefined : value, page: undefined }),
})
const sort = computed({
  get: () => String(route.query.sort || 'default'),
  set: (value: string) => updateQuery({ sort: value === 'default' ? undefined : value, page: undefined }),
})

const filtered = computed(() => {
  const result = filterProducts(products.value, search.value, category.value)
  switch (sort.value) {
    case 'price-asc': return result.sort((a, b) => a.price - b.price)
    case 'price-desc': return result.sort((a, b) => b.price - a.price)
    case 'rating': return result.sort((a, b) => b.rating - a.rating)
    default: return result
  }
})

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const page = computed(() => Math.min(Math.max(1, Math.floor(Number(route.query.page)) || 1), pageCount.value))
const visible = computed(() => filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
const hasFilters = computed(() => Boolean(search.value) || category.value !== 'all')
const pageNumbers = computed(() =>
  Array.from({ length: pageCount.value }, (_, index) => index + 1)
    .filter(number => number === 1 || number === pageCount.value || Math.abs(number - page.value) <= 1),
)

function resetFilters() {
  updateQuery({ q: undefined, category: undefined, page: undefined })
}

function goToPage(value: number) {
  updateQuery({ page: value === 1 ? undefined : String(value) })
  document.getElementById('catalog-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  document.title = 'Каталог — FORMA'
  load()
})
</script>

<template>
  <div class="site-width catalog-page">
    <section class="catalog-heading">
      <div>
        <p class="eyebrow">Вещи, которые радуют</p>
        <h1>Найдите своё<span class="text-primary">.</span></h1>
        <p class="catalog-description">Для дома, для себя, для каждого дня.</p>
      </div>
      <span v-if="products.length" class="catalog-total">{{ products.length }} товаров в каталоге</span>
    </section>

    <form class="catalog-filters" role="search" @submit.prevent>
      <div class="search-field">
        <label for="product-search" class="sr-only">Название товара</label>
        <Search :size="20" aria-hidden="true" />
        <input id="product-search" v-model="search" type="search" placeholder="Поиск по названию" autocomplete="off" />
        <button v-if="search" type="button" aria-label="Очистить поиск" @click="search = ''"><X :size="18" /></button>
      </div>
      <div class="select-field">
        <label for="category">Категория</label>
        <select id="category" v-model="category">
          <option value="all">Все категории</option>
          <option v-for="item in categories" :key="item.slug" :value="item.slug">{{ categoryLabel(item.slug) }}</option>
        </select>
      </div>
      <div class="select-field">
        <label for="sort">Сортировка</label>
        <select id="sort" v-model="sort">
          <option value="default">По умолчанию</option>
          <option value="price-asc">Сначала дешевле</option>
          <option value="price-desc">Сначала дороже</option>
          <option value="rating">По рейтингу</option>
        </select>
      </div>
    </form>

    <section id="catalog-results" class="catalog-results" aria-label="Товары" :aria-busy="loading">
      <div class="results-toolbar">
        <p aria-live="polite">{{ loading ? 'Загружаем каталог…' : error ? 'Каталог недоступен' : `Найдено товаров: ${filtered.length}` }}</p>
        <button v-if="hasFilters" class="reset-filters" @click="resetFilters"><X :size="16" /> Сбросить фильтры</button>
      </div>

      <div v-if="loading" class="product-grid" aria-hidden="true">
        <div v-for="number in 8" :key="number" class="skeleton-card animate-pulse">
          <div class="aspect-square bg-secondary rounded-2xl" />
          <div class="h-4 w-2/3 bg-secondary rounded mt-5" />
          <div class="h-5 w-1/3 bg-secondary rounded mt-3" />
        </div>
      </div>

      <div v-else-if="error" class="empty-state" role="alert">
        <CircleAlert :size="40" class="text-primary mx-auto mb-4" />
        <h2>Не удалось загрузить каталог</h2>
        <p>{{ error }}</p>
        <Button @click="load"><RotateCcw :size="16" /> Попробовать снова</Button>
      </div>

      <template v-else-if="visible.length">
        <div class="product-grid">
          <ProductCard v-for="product in visible" :key="product.id" :product="product" />
        </div>
        <div class="pagination">
          <p>{{ (page - 1) * PAGE_SIZE + 1 }}–{{ Math.min(page * PAGE_SIZE, filtered.length) }} из {{ filtered.length }}</p>
          <nav aria-label="Страницы каталога">
            <Button variant="ghost" size="icon" aria-label="Предыдущая страница" :disabled="page === 1" @click="goToPage(page - 1)"><ChevronLeft :size="18" /></Button>
            <template v-for="(number, index) in pageNumbers" :key="number">
              <span v-if="index > 0 && number - (pageNumbers[index - 1] ?? 0) > 1" class="page-gap">…</span>
              <Button :variant="number === page ? 'default' : 'ghost'" size="icon" :aria-current="number === page ? 'page' : undefined" :aria-label="`Страница ${number}`" @click="goToPage(number)">{{ number }}</Button>
            </template>
            <Button variant="ghost" size="icon" aria-label="Следующая страница" :disabled="page === pageCount" @click="goToPage(page + 1)"><ChevronRight :size="18" /></Button>
          </nav>
        </div>
      </template>

      <div v-else class="empty-state">
        <PackageOpen :size="44" class="text-primary mx-auto mb-4" />
        <h2>Ничего не нашлось</h2>
        <p>Попробуйте другое название или измените категорию.</p>
        <Button @click="resetFilters">Сбросить фильтры</Button>
      </div>
    </section>
  </div>
</template>
