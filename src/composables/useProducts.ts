import { ref } from 'vue'
import type { Product, Category } from '@/types'

const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const loading = ref(false)
const error = ref('')
let pending: Promise<void> | undefined

export async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`https://dummyjson.com${path}`, {
    signal: signal ?? AbortSignal.timeout(15000),
  })

  if (!response.ok) {
    throw new Error(response.status === 404
      ? 'Товар не найден.'
      : 'Не удалось загрузить данные. Попробуйте ещё раз.')
  }

  return response.json()
}

export function useProducts() {
  async function load() {
    if (products.value.length) return
    if (pending) return pending

    loading.value = true
    error.value = ''
    pending = (async () => {
      try {
        const [data, categoryData] = await Promise.all([
          fetchJson<{ products: Product[] }>('/products?limit=0'),
          fetchJson<Category[]>('/products/categories'),
        ])
        products.value = data.products
        categories.value = categoryData
      } catch {
        error.value = 'Не удалось загрузить каталог. Проверьте подключение к интернету и попробуйте ещё раз.'
      } finally {
        loading.value = false
        pending = undefined
      }
    })()

    return pending
  }

  return { products, categories, loading, error, load }
}
