import type { Product } from '@/types'
export function filterProducts(products: Product[], query: string, category: string) {
  const title = query.trim().toLocaleLowerCase()
  return products.filter(product => (!title || product.title.toLocaleLowerCase().includes(title)) && (!category || category === 'all' || product.category === category))
}
export const money = (value: number) => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'}).format(value)
const labels: Record<string,string> = {'beauty':'Красота','fragrances':'Парфюмерия','furniture':'Мебель','groceries':'Продукты','home-decoration':'Декор для дома','kitchen-accessories':'Для кухни','laptops':'Ноутбуки','mens-shirts':'Мужские рубашки','mens-shoes':'Мужская обувь','mens-watches':'Мужские часы','mobile-accessories':'Аксессуары','motorcycle':'Мотоциклы','skin-care':'Уход за кожей','smartphones':'Смартфоны','sports-accessories':'Спорт','sunglasses':'Солнцезащитные очки','tablets':'Планшеты','tops':'Топы','vehicle':'Автомобили','womens-bags':'Женские сумки','womens-dresses':'Платья','womens-jewellery':'Украшения','womens-shoes':'Женская обувь','womens-watches':'Женские часы'}
export const categoryLabel = (slug: string) => labels[slug] || slug
