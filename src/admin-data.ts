export const orderStatuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered'] as const
export type OrderStatus = typeof orderStatuses[number]
export type AdminOrder = { number: string; customer: string; lines: { name: string; colour: string; size: number; qty: number }[]; total: number; status: OrderStatus }

export const demoOrders: AdminOrder[] = [
  { number: 'VL-659253', customer: 'Ayesha Khan', lines: [{ name: 'Street Runner', colour: 'Red', size: 42, qty: 1 }], total: 8999, status: 'Pending' },
  { number: 'VL-659214', customer: 'Hamza Raza', lines: [{ name: 'Court Classic', colour: 'White', size: 41, qty: 1 }], total: 7499, status: 'Confirmed' },
  { number: 'VL-659186', customer: 'Sara Malik', lines: [{ name: 'Active Flex Trainer', colour: 'Black', size: 39, qty: 1 }], total: 10999, status: 'Shipped' },
  { number: 'VL-659108', customer: 'Bilal Ahmed', lines: [{ name: 'Classic Derby', colour: 'Black', size: 43, qty: 1 }], total: 12999, status: 'Delivered' },
]

export type Colour = 'Black' | 'White' | 'Red'
export const swatch: Record<Colour, string> = { Black: 'bg-[#101010]', White: 'bg-[#f6f3ed]', Red: 'bg-[#a52b24]' }
export type Product = { id: number; name: string; category: string; price: number; old?: number; colour: Colour; audience: string[]; image?: string }
export type Variant = { id: number; colour: Colour; size: number; stock: number }
export const isLow = (v: Variant) => v.stock < 5
export const variantKey = (v: Pick<Variant, 'id' | 'colour' | 'size'>) => `${v.id}-${v.colour}-${v.size}`
export const productImage = (p: Product) => p.image ?? `footwear/${p.id}.webp`

export function demoVariants(p: Product, initialStock?: number): Variant[] {
  if (initialStock !== undefined) return [{ id: p.id, colour: p.colour, size: 42, stock: initialStock }]
  const priority = p.id === 1 ? [{ colour: 'Red' as const, size: 42 }, { colour: 'Black' as const, size: 40 }] : []
  const options = [...priority, ...(['Black', 'White', 'Red'] as const).flatMap(colour =>
    [39, 40, 41, 42, 43, 44, 45].filter(size => !(size === 45 && p.audience.length === 1 && p.audience[0] === 'Women'))
      .map(size => ({ colour, size })).filter(v => !priority.some(x => x.colour === v.colour && x.size === v.size))
  )]
  return options.map((v, index) => ({
    ...v, id: p.id,
    stock: p.id === 1 && index < 2 ? [5, 2][index] : index === 4 && p.id % 3 === 0 ? 3 : 6 + (p.id * 7 + index * 3) % 11,
  }))
}
