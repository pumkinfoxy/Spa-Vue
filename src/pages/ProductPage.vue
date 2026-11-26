<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronLeft, ChevronRight, Star, Truck, ShieldCheck, RotateCcw, Package, CircleAlert } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { fetchJson } from '@/composables/useProducts'
import { money, categoryLabel } from '@/lib/catalog'
import type { Product } from '@/types'
const route = useRoute()
const product = ref<Product|null>(null), loading = ref(false), error = ref(''), selectedImage = ref('')
let controller: AbortController | undefined
async function load() {
  controller?.abort(); const request = new AbortController(); controller = request
  loading.value=true;error.value='';product.value=null
  try { const data=await fetchJson<Product>(`/products/${encodeURIComponent(String(route.params.id))}`,AbortSignal.any([request.signal,AbortSignal.timeout(15000)])); if(request.signal.aborted)return; product.value=data;selectedImage.value=data.images[0] || data.thumbnail;document.title=`${data.title} — FORMA` }
  catch (e) { if(!request.signal.aborted)error.value=e instanceof Error && e.message==='Товар не найден.'?e.message:'Не удалось загрузить товар. Проверьте соединение и попробуйте снова.' }
  finally {if(!request.signal.aborted)loading.value=false}
}
watch(()=>route.params.id,load,{immediate:true})
onUnmounted(()=>controller?.abort())
</script>
<template>
  <div class="site-width pt-8 sm:pt-10">
    <RouterLink :to="{name:'catalog',query:route.query}" class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-7"><ChevronLeft :size="17"/> Назад в каталог</RouterLink>
    <div v-if="loading" class="grid md:grid-cols-2 gap-10 animate-pulse"><div class="aspect-square rounded-3xl bg-secondary"/><div class="py-6 space-y-7"><div class="h-4 bg-secondary w-1/3 rounded"/><div class="h-12 bg-secondary rounded"/><div class="h-7 bg-secondary w-1/4 rounded"/><div class="h-36 bg-secondary rounded"/></div></div>
    <div v-else-if="error" class="empty-state" role="alert"><CircleAlert :size="44" class="text-primary mx-auto mb-4"/><h1 class="text-2xl font-semibold">{{error==='Товар не найден.'?'Товар не найден':'Не удалось открыть товар'}}</h1><p>{{error}}</p><Button @click="load"><RotateCcw :size="16"/> Повторить</Button></div>
    <template v-else-if="product">
      <nav class="text-sm text-muted-foreground mb-7 flex items-center gap-2 flex-wrap" aria-label="Навигационная цепочка"><RouterLink to="/" class="hover:text-primary">Каталог</RouterLink><ChevronRight :size="13"/><RouterLink :to="{name:'catalog',query:{category:product.category}}" class="hover:text-primary">{{categoryLabel(product.category)}}</RouterLink><ChevronRight :size="13"/><span class="text-foreground">{{product.title}}</span></nav>
      <div class="grid lg:grid-cols-2 gap-8 lg:gap-16">
        <div><div class="relative bg-secondary rounded-3xl aspect-square"><span v-if="product.discountPercentage>=10" class="absolute top-5 left-5 bg-white text-primary rounded-md px-3 py-1.5 font-semibold text-sm">−{{Math.round(product.discountPercentage)}}%</span><img :src="selectedImage" :alt="product.title" class="w-full h-full object-contain p-8 sm:p-12" @error="($event.target as HTMLImageElement).src='/placeholder.svg'"/></div><div v-if="product.images.length>1" class="flex gap-3 mt-4 overflow-x-auto pb-2"><button v-for="(image,i) in product.images" :key="image" :aria-label="`Фото ${i+1}`" :aria-pressed="selectedImage===image" class="w-20 h-20 shrink-0 rounded-xl border-2 bg-secondary overflow-hidden" :class="selectedImage===image?'border-primary':'border-transparent'" @click="selectedImage=image"><img :src="image" alt="" class="w-full h-full object-contain p-2"/></button></div></div>
        <div class="py-2"><div class="eyebrow text-primary">{{product.brand || categoryLabel(product.category)}}</div><h1 class="text-3xl sm:text-[42px] leading-tight font-semibold tracking-[-1px] mt-3">{{product.title}}</h1><div class="flex flex-wrap gap-4 items-center mt-5 text-sm"><span class="flex items-center gap-1.5"><Star :size="16" class="fill-amber-400 text-amber-400"/><b>{{product.rating.toFixed(1)}}</b><span class="text-muted-foreground">· {{product.reviews?.length || 0}} отзыва</span></span><span class="text-muted-foreground">Артикул: {{product.sku}}</span></div>
          <div class="mt-8 text-4xl font-bold tracking-tight">{{money(product.price)}}</div><div class="mt-3 inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-sm"><Package :size="15"/>{{product.stock>0?`В наличии: ${product.stock} шт.`:'Нет в наличии'}}</div>
          <div class="border-t border-border mt-8 pt-6"><h2 class="font-semibold mb-3">О товаре</h2><p class="text-muted-foreground leading-7">{{product.description}}</p></div>
          <div class="grid sm:grid-cols-2 gap-4 mt-7"><div class="service-card"><Truck :size="21" class="text-primary"/><div><h3>Доставка</h3><p>{{product.shippingInformation}}</p></div></div><div class="service-card"><ShieldCheck :size="21" class="text-primary"/><div><h3>Гарантия</h3><p>{{product.warrantyInformation}}</p></div></div></div>
          <div class="flex gap-3 items-start mt-5 text-sm text-muted-foreground"><RotateCcw :size="17" class="mt-0.5 shrink-0"/><span>Условия возврата: {{product.returnPolicy}}</span></div>
        </div>
      </div>
      <section class="mt-14 grid md:grid-cols-2 gap-10 lg:gap-16"><div><h2 class="text-xl font-semibold mb-5">Характеристики</h2><dl class="spec-list"><div><dt>Категория</dt><dd>{{categoryLabel(product.category)}}</dd></div><div v-if="product.brand"><dt>Бренд</dt><dd>{{product.brand}}</dd></div><div><dt>Вес</dt><dd>{{product.weight}} кг</dd></div><div><dt>Размеры (Ш × В × Г)</dt><dd>{{product.dimensions.width}} × {{product.dimensions.height}} × {{product.dimensions.depth}} см</dd></div><div><dt>Минимальный заказ</dt><dd>{{product.minimumOrderQuantity}} шт.</dd></div></dl></div><div><h2 class="text-xl font-semibold mb-5">Отзывы <span class="text-muted-foreground font-normal">({{product.reviews?.length || 0}})</span></h2><div class="space-y-4"><article v-for="(review,index) in product.reviews" :key="index" class="border border-border rounded-xl p-5"><div class="flex items-center justify-between gap-2"><h3 class="font-medium text-sm">{{review.reviewerName}}</h3><span class="flex gap-1 items-center text-sm"><Star :size="13" class="fill-amber-400 text-amber-400"/>{{review.rating}}</span></div><p class="text-muted-foreground mt-2 text-sm leading-6">{{review.comment}}</p><time class="block text-xs text-muted-foreground mt-3">{{new Date(review.date).toLocaleDateString('ru-RU')}}</time></article><p v-if="!product.reviews?.length" class="text-muted-foreground">Отзывов пока нет.</p></div></div></section>
    </template>
  </div>
</template>
