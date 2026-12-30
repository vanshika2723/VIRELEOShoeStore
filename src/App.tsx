/// <reference types="vite/client" />
import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Admin, { adminSection } from './Admin'
import { demoOrders, demoVariants, productImage, swatch, variantKey, type AdminOrder, type Colour, type Product, type Variant } from './admin-data'

const categories = ['Sneakers', 'Sports', 'Casual', 'Formal', 'Sandals', 'Boots']
const sizes = [39, 40, 41, 42, 43, 44, 45]
const colours = ['Black', 'White', 'Red'] as const
const initialProducts: Product[] = [
  { id: 1, name: 'Street Runner', category: 'Sneakers', price: 8999, old: 9999, colour: 'Red', audience: ['Men', 'Women'] },
  { id: 2, name: 'Court Classic', category: 'Sneakers', price: 7499, colour: 'White', audience: ['Men', 'Women'] },
  { id: 3, name: 'Active Flex Trainer', category: 'Sports', price: 10999, colour: 'Black', audience: ['Men', 'Women'] },
  { id: 4, name: 'Canvas Slip-On', category: 'Casual', price: 4999, old: 5999, colour: 'White', audience: ['Men', 'Women'] },
  { id: 5, name: 'Classic Derby', category: 'Formal', price: 12999, colour: 'Black', audience: ['Men'] },
  { id: 6, name: 'Dune Slide', category: 'Sandals', price: 4499, colour: 'Black', audience: ['Men', 'Women'] },
  { id: 7, name: 'Terrain Boot', category: 'Boots', price: 14999, colour: 'Black', audience: ['Men'] },
  { id: 8, name: 'Metro Suede', category: 'Sneakers', price: 8499, colour: 'Red', audience: ['Women'] },
  { id: 9, name: 'Pace Runner', category: 'Sports', price: 9999, old: 11999, colour: 'White', audience: ['Men', 'Women'] },
  { id: 10, name: 'Weekend Loafer', category: 'Casual', price: 6999, colour: 'White', audience: ['Men'] },
  { id: 11, name: 'Nightfall Chelsea', category: 'Boots', price: 13999, colour: 'Black', audience: ['Women'] },
  { id: 12, name: 'Cloud Platform', category: 'Sneakers', price: 7999, colour: 'White', audience: ['Women'] },
]
const initialVariants = initialProducts.flatMap(p => demoVariants(p))
const Catalog = createContext({ products: initialProducts, variants: initialVariants })
const money = (n: number) => `PKR ${n.toLocaleString('en-PK')}`
const file = (path: string) => path.startsWith('http') ? path : `${import.meta.env.BASE_URL}${path}`
const collection = (key?: string, value?: string) => key && value ? `/shop?${new URLSearchParams({ [key]: value })}` : '/shop'
const wrap = 'mx-auto w-full max-w-[1440px] px-5 sm:px-9 lg:px-14 xl:px-16'
const heading = 'font-display text-[2.6rem] leading-[.95] font-extrabold uppercase sm:text-[3.3rem]'
const eyebrow = 'text-sm leading-tight font-bold tracking-[.19em] uppercase text-signal'
const solid = 'inline-flex min-h-12 items-center justify-center gap-3 bg-signal px-5 text-sm font-bold tracking-[.09em] uppercase text-ink transition hover:bg-[#ff865c] disabled:opacity-50'
const outline = 'inline-flex min-h-12 items-center justify-center gap-3 border border-neutral-500 px-5 text-sm font-bold tracking-[.08em] uppercase transition hover:border-signal hover:text-signal'
const field = 'min-h-12 w-full border border-neutral-600 bg-ink px-3 text-sm text-white placeholder:text-muted'

const icons: Record<string, ReactNode> = {
  search: <><circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4.5 4.5"/></>,
  heart: <path d="M20.8 8.5c0 4.1-8.8 9.5-8.8 9.5S3.2 12.6 3.2 8.5a4.4 4.4 0 0 1 8.8-.5 4.4 4.4 0 0 1 8.8.5Z"/>,
  bag: <><path d="M5 7.5h14l1.5 13h-17Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
  arrow: <path d="M3.5 12h16m-6-6 6 6-6 6"/>,
  diagonal: <path d="M6 18 18 6M8 6h10v10"/>,
  truck: <><path d="M2 5h12v12H2zm12 5h4l4 4v3h-8"/><circle cx="6" cy="18" r="2" fill="currentColor"/><circle cx="18" cy="18" r="2" fill="currentColor"/></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  close: <path d="m5 5 14 14M19 5 5 19"/>,
  minus: <path d="M5 12h14"/>,
  plus: <path d="M5 12h14m-7-7v14"/>,
  tick: <path d="m4 12 5 5L20 6"/>,
  filter: <><path d="M3 6h18M3 12h18M3 18h18"/><path d="M8 4v4m8 2v4m-7 2v4" strokeWidth="3"/></>,
}
function Icon({ name, className = '', filled = false }: { name: string; className?: string; filled?: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-5 shrink-0 ${className}`} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
}
function CategoryIcon({ index }: { index: number }) {
  const paths = [
    'M5 24l5-3 5-10 5 2 2 5 9 4 8 1 3 4v4H5zM5 27h37M17 16l4-2m-6 6 6-3m-7 6 8-4',
    'M4 25l8-6 6-9 4 2 1 5 8 5 10 1 3 4-2 4H4zM5 27l16 1 8-2 13 1M19 16l4-2m-7 6 8-4m-5 7 8-4M9 23l7-1',
    'M5 23l6-3 7-5 5 1 5 5 10 2 4 3v5H5zM5 27h37M15 18l6 4 7-1M10 22l2 5',
    'M5 21l5-2 5-6 5 1 4 4 7 3 9 1 3 4v4H5zM5 26h38M5 30v3h10l2-3m4-12-5 4m8-2-5 4',
    'M5 24l8-2 6 1 13-2 8 2 3 4-2 4H7l-3-3zM8 27h34m-24-4 3-8 5-3 5 1 4 8m-12 2 2-5 4-2 2 5',
    'M6 12h15l3 10 10 4 7 1 3 4v4H5v-8zM5 31h38M9 12V8h11v4m-2 4h5m-4 4h5m-3 4h6M7 23l8 2 3 6',
  ]
  return <svg aria-hidden="true" viewBox="0 0 48 40" className="h-[49px] w-[60px]" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"><path d={paths[index]}/></svg>
}
function Photo({ src, alt, className = '', lazy = false }: { src: string; alt: string; className?: string; lazy?: boolean }) {
  const [broken, setBroken] = useState(false)
  return broken ? <div role="img" aria-label={`${alt} — image unavailable`} className={`grid place-items-center bg-panel text-muted ${className}`}><Icon name="bag" className="size-9"/></div> : <img src={file(src)} alt={alt} className={className} loading={lazy ? 'lazy' : 'eager'} onError={() => setBroken(true)}/>
}
function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog?.showModal()
    return () => { dialog?.close(); if (previous?.isConnected) previous.focus() }
  }, [])
  return <dialog ref={ref} aria-label={title} onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} className="fixed inset-0 m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-lg overflow-auto border border-line bg-panel p-0 text-white backdrop:bg-black/75">
    <div className="p-5 sm:p-7"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-4xl font-bold uppercase">{title}</h2><button aria-label="Close" onClick={close} className="grid size-11 place-items-center hover:text-signal"><Icon name="close"/></button></div>{children}</div>
  </dialog>
}
function Logo() {
  return <a href="#/" aria-label="VIRELEO home" className="inline-flex min-h-11 items-center gap-1.5 sm:gap-2 sm:pr-2"><svg aria-hidden="true" viewBox="0 0 29 25" className="w-6 shrink-0 fill-signal sm:w-7"><path d="M1 3h7l4 12L22 3h7L12 24H8z"/></svg><span className="font-display text-[1.7rem] leading-none font-extrabold tracking-[.065em] italic sm:text-[2rem]">VIRELEO</span></a>
}
function ProductCard({ product: p, wish, toggle, showSwatches }: { product: Product; wish: boolean; toggle: (id: number) => void; showSwatches?: boolean }) {
  const { variants } = useContext(Catalog)
  const availableColours = colours.filter(c => variants.some(v => v.id === p.id && v.colour === c && v.stock > 0))
  return <article className="group relative min-w-0">
    <a href={`#/product/${p.id}`} className="block">
      <div className="relative aspect-[1.12] overflow-hidden bg-[#eeece9]">
        <Photo src={productImage(p)} alt={p.name} lazy className="size-full object-cover transition duration-300 group-hover:scale-105"/>
        {(p.old || p.id < 4) && <span className={`absolute top-2 left-2 px-2 py-1 text-xs font-bold tracking-wider uppercase sm:top-3 sm:left-3 ${p.old ? 'bg-signal text-ink' : 'bg-ink text-white'}`}>{p.old ? 'Sale' : 'New'}</span>}
      </div>
      <div className="mt-3 text-sm text-muted">{p.category}</div>
      <h3 className="mt-0.5 text-base font-bold group-hover:text-signal sm:text-lg">{p.name}</h3>
      <div className="mt-1 flex flex-wrap gap-x-2 text-sm"><strong className={p.old ? 'text-signal' : ''}>{money(p.price)}</strong>{p.old && <del className="text-muted">{money(p.old)}</del>}</div>
    </a>
    {showSwatches && <div className="mt-1 flex flex-wrap" role="group" aria-label={`${p.name} colours`}>{availableColours.length ? availableColours.map(c => <a key={c} href={`#/product/${p.id}?colour=${c}`} title={c} aria-label={`${p.name} in ${c}`} className="group/swatch grid size-11 place-items-center"><span aria-hidden="true" className={`size-5 rounded-full border border-neutral-500 group-hover/swatch:ring-1 group-hover/swatch:ring-signal ${swatch[c]}`}/></a>) : <span className="py-2 text-sm text-muted">Out of stock</span>}</div>}
    <button aria-label={`Wishlist: ${p.name}`} aria-pressed={wish} onClick={() => toggle(p.id)} className={`absolute top-1 right-1 grid size-11 place-items-center rounded-full bg-white text-ink transition hover:text-[#ac3107] sm:top-2 sm:right-2 ${wish ? 'text-[#ac3107]' : ''}`}><Icon name="heart" filled={wish}/></button>
  </article>
}
type Cards = { wishlist: number[]; toggle: (id: number) => void }
function Grid({ items, wishlist, toggle, showSwatches }: Cards & { items: Product[]; showSwatches?: boolean }) {
  return <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">{items.map(p => <ProductCard key={p.id} product={p} wish={wishlist.includes(p.id)} toggle={toggle} showSwatches={showSwatches}/>)}</div>
}
function SectionTitle({ tag, title, link, page = false }: { tag: string; title: string; link?: string; page?: boolean }) {
  const Title = page ? 'h1' : 'h2'
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div className="min-w-0"><p className={`${eyebrow} mb-2 flex items-center gap-2.5`}><span aria-hidden="true" className="h-px w-5 bg-signal"/>{tag}</p><Title className={`${heading} wrap-anywhere`}>{title}</Title></div>{link && <a href={`#${link}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-wide uppercase hover:text-signal">View all <Icon name="diagonal" className="size-4 text-signal"/></a>}</div>
}
function Home(cards: Cards) {
  const { products } = useContext(Catalog)
  return <>
    <section className="relative isolate flex min-h-[510px] items-end overflow-hidden bg-[#090909] sm:min-h-[523px] sm:items-center lg:min-h-[548px]">
      <Photo src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1400&q=80" alt="Cream, black and orange sneaker suspended against dark concrete" className="absolute top-0 right-0 -z-20 h-[70%] w-full object-cover object-[72%_48%] sm:h-full sm:w-[82%] sm:object-center"/>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#090909_8%,#090909_22%,transparent_77%)] sm:bg-[linear-gradient(90deg,#090909_5%,#090909_14%,rgba(9,9,9,.83)_29%,transparent_61%)]"/>
      <div className={`${wrap} relative pt-38 pb-10 sm:py-12`}>
        <p className={`${eyebrow} mb-4 flex items-center gap-3`}><span aria-hidden="true" className="h-px w-7 bg-signal"/> The new drop</p>
        <h1 className="font-display text-[clamp(4.5rem,8.7vw,8.6rem)] leading-[.79] font-black tracking-[-.018em] uppercase italic">Walk In<br/><span className="text-signal">Style<span aria-hidden="true">.</span></span></h1>
        <p className="mt-5 max-w-75 text-[15px] leading-relaxed text-[#d6d4d1] sm:mt-6 sm:text-base">Statement footwear for wherever the day takes you.</p>
        <a className={`${solid} mt-5 sm:mt-7`} href="#/shop">Shop Collection <Icon name="arrow" className="size-4"/></a>
        <a href="#/product/1" className="absolute right-9 bottom-0 hidden min-h-11 items-center gap-2 border-b border-white/45 text-sm font-bold tracking-[.13em] uppercase hover:text-signal md:inline-flex lg:right-14 xl:right-16"><span className="text-signal">01</span> Street Runner <Icon name="diagonal" className="size-4"/></a>
      </div>
    </section>
    <section className="border-y border-line bg-[#141414]">
      <div className={`${wrap} py-8 sm:py-9`}>
        <SectionTitle tag="Find your fit" title="Shop by Category"/>
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-6">
          {categories.map((c, i) => <a key={c} href={`#${collection('category', c)}`} className="group relative flex min-h-26 flex-col items-center justify-center gap-1 border border-line bg-[#1b1b1b] px-1 py-3 text-center transition hover:border-signal sm:min-h-28"><span className="absolute top-2 right-2 text-xs font-bold text-muted sm:right-3">0{i+1}</span><span className="text-signal transition group-hover:-translate-y-1"><CategoryIcon index={i}/></span><span className="text-sm font-bold tracking-wide uppercase">{c}</span></a>)}
        </div>
      </div>
    </section>
    <section className={`${wrap} py-12 sm:py-16`}><SectionTitle tag="Just landed" title="New Arrivals" link={collection('sort', 'newest')}/><Grid items={products.slice(0, 4)} {...cards}/></section>
    <section className="border-y border-line bg-[#141414]"><div className={`${wrap} py-12 sm:py-16`}><SectionTitle tag="The crowd favourites" title="Best Sellers" link="/shop"/><Grid items={[products[0], products[4], products[8], products[11]]} {...cards}/></div></section>
    <section className={`${wrap} grid items-stretch py-12 sm:py-16 lg:grid-cols-2`} id="brand-story"><Photo src="vireleo-story.webp" alt="Street Runners worn on a concrete ramp" lazy className="aspect-[1.55] size-full object-cover"/><div className="flex flex-col items-start justify-center border border-line bg-panel p-6 sm:p-10 lg:p-14"><p className={`${eyebrow} mb-3`}>The Vireleo story</p><h2 className={heading}>Made to move.</h2><p className="mt-4 max-w-md leading-relaxed text-muted">We build footwear for days that don’t stand still. From early starts to late nights, VIRELEO pairs confident design with the comfort to go a little further.</p><a href="#/shop" className={`${outline} mt-6`}>Explore footwear <Icon name="arrow" className="size-4"/></a></div></section>
    <section className={`${wrap} pb-14 sm:pb-18`}><SectionTitle tag="On the street" title="In Their Words"/><div className="grid gap-3 md:grid-cols-3">{[['The Street Runners get compliments everywhere I go. Comfortable right out of the box.', 'Ayesha K.'], ['Court Classic goes with everything. The finish looks even better in person.', 'Hamza R.'], ['I wore the Active Flex for a whole day on my feet. They felt great from start to finish.', 'Sara M.']].map(([quote, name]) => <figure key={name} className="border border-line bg-panel p-5"><div aria-label="5 out of 5 stars" className="mb-3 tracking-[.18em] text-signal">★★★★★</div><blockquote className="mb-4 text-sm leading-relaxed text-muted">“{quote}”</blockquote><figcaption className="text-sm font-bold">{name} <span className="ml-2 text-muted">· Demo review</span></figcaption></figure>)}</div></section>
  </>
}
function Breadcrumb({ current, shop = false }: { current: string; shop?: boolean }) {
  return <div className="mb-6 flex flex-wrap items-center gap-x-3 text-sm text-muted"><a href="#/" className="flex min-h-11 items-center hover:text-signal">Home</a><span>/</span>{shop && <><a href="#/shop" className="flex min-h-11 items-center hover:text-signal">Shop</a><span>/</span></>}<span aria-current="page" className="text-white">{current}</span></div>
}
function Shop({ query, wishlist, toggle }: Cards & { query: URLSearchParams }) {
  const { products, variants } = useContext(Catalog)
  const ceiling = Math.max(15000, ...products.map(p => Math.ceil(p.price / 500) * 500))
  const [category, setCategory] = useState(query.get('category') || '')
  const [size, setSize] = useState<number[]>([])
  const [colour, setColour] = useState<Colour[]>([])
  const [max, setMax] = useState(ceiling)
  const [sort, setSort] = useState(query.get('sort') || 'featured')
  const [filters, setFilters] = useState(false)
  const audience = query.get('audience')
  const search = query.get('q') || ''
  const sale = query.has('sale')
  const list = products.filter(p => (!category || p.category === category) && (!audience || p.audience.includes(audience)) && (!sale || p.old) && (!search || `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase())) && ((!size.length && !colour.length) || variants.some(v => v.id === p.id && v.stock > 0 && (!size.length || size.includes(v.size)) && (!colour.length || colour.includes(v.colour)))) && p.price <= max)
  if (sort === 'low') list.sort((a, b) => a.price - b.price)
  if (sort === 'high') list.sort((a, b) => b.price - a.price)
  if (sort === 'newest') list.sort((a, b) => (a.id > initialProducts.length ? -a.id : a.id <= 4 ? a.id : 17 - a.id) - (b.id > initialProducts.length ? -b.id : b.id <= 4 ? b.id : 17 - b.id))
  const clear = () => { setCategory(''); setSize([]); setColour([]); setMax(ceiling) }
  const chooseSize = (s: number) => setSize(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  const chooseColour = (c: Colour) => setColour(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])
  return <section className={`${wrap} pt-4 pb-16`}>
    <Breadcrumb current="Shop"/><SectionTitle page tag="The footwear edit" title={search ? `Results for “${search}”` : sale ? 'Sale' : audience ? `Shop ${audience}` : 'Shop Footwear'}/>
    <div className="grid items-start gap-6 lg:grid-cols-[195px_minmax(0,1fr)] xl:gap-9">
      <button className={`${outline} w-fit lg:hidden`} aria-expanded={filters} aria-controls="shop-filters" onClick={() => setFilters(!filters)}><Icon name="filter"/> Filters</button>
      <aside id="shop-filters" className={`${filters ? 'block' : 'hidden'} border border-line p-4 lg:block`}>
        <div className="flex flex-wrap items-center justify-between gap-x-2"><h2 className="font-bold">Filters</h2><button onClick={clear} className="min-h-11 text-sm text-signal hover:underline">Clear all</button></div>
        <fieldset className="mt-3 border-t border-line pt-2"><legend className="pr-2 text-sm font-bold">Category</legend>{['All', ...categories].map(c => <label key={c} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="radio" name="category" checked={category === (c === 'All' ? '' : c)} onChange={() => setCategory(c === 'All' ? '' : c)} className="size-4 accent-signal"/>{c}</label>)}</fieldset>
        <fieldset className="mt-3 border-t border-line pt-3"><legend className="pr-2 text-sm font-bold">Size (EU)</legend><div className="grid grid-cols-3 gap-1">{sizes.map(s => <button key={s} onClick={() => chooseSize(s)} aria-pressed={size.includes(s)} className={`min-h-11 border text-sm ${size.includes(s) ? 'border-signal bg-signal text-ink' : 'border-line hover:border-signal'}`}>{s}</button>)}</div></fieldset>
        <fieldset className="mt-5 border-t border-line pt-2"><legend className="pr-2 text-sm font-bold">Colour</legend>{colours.map(c => <label key={c} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={colour.includes(c)} onChange={() => chooseColour(c)} className="size-4 accent-signal"/>{c}</label>)}</fieldset>
        <label className="mt-3 block border-t border-line pt-4 text-sm font-bold">Max price: {money(max)}<input type="range" min="0" max={ceiling} step="500" value={max} onChange={e => setMax(+e.target.value)} className="block h-11 w-full accent-signal"/></label>
      </aside>
      <div className="min-w-0"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted" aria-live="polite">{list.length} {list.length === 1 ? 'product' : 'products'}</p><label className="flex items-center gap-2 text-sm"><span>Sort by</span><select className={`${field} w-auto max-w-full`} value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="low">Price Low to High</option><option value="high">Price High to Low</option></select></label></div>
        {list.length ? <Grid items={list} wishlist={wishlist} toggle={toggle} showSwatches/> : <Empty title="No matching shoes" text="Try changing your filters or searching for another style." action={<><button onClick={clear} className={outline}>Clear filters</button><a href="#/shop" className={solid}>Browse all shoes</a></>}/>}
      </div>
    </div>
  </section>
}
type Item = { id: number; colour: Colour; size: number; qty: number }
const itemKey = (i: Item) => `${i.id}-${i.colour}-${i.size}`
function Quantity({ qty, change, limit = 99 }: { qty: number; change: (n: number) => void; limit?: number }) {
  return <div className="inline-flex w-fit items-center border border-neutral-600"><button disabled={qty <= 1} aria-label="Decrease quantity" className="grid size-11 place-items-center hover:text-signal disabled:opacity-50" onClick={() => change(qty - 1)}><Icon name="minus" className="size-4"/></button><output aria-label="Quantity" className="min-w-8 text-center text-sm">{qty}</output><button disabled={qty >= limit} aria-label="Increase quantity" className="grid size-11 place-items-center hover:text-signal disabled:opacity-50" onClick={() => change(qty + 1)}><Icon name="plus" className="size-4"/></button></div>
}
function Detail({ p, add, wishlist, toggle, preselect, items }: Cards & { p: Product; preselect: string | null; items: Item[]; add: (i: Item, buy: boolean) => void }) {
  const { variants } = useContext(Catalog)
  const options = variants.filter(v => v.id === p.id)
  const [colour, setColour] = useState<Colour>(options.find(v => v.colour === preselect)?.colour ?? (options.some(v => v.colour === p.colour) ? p.colour : options[0]?.colour ?? p.colour))
  const [size, setSize] = useState<number>()
  const [qty, setQty] = useState(1)
  const [view, setView] = useState(0)
  const [guide, setGuide] = useState(false)
  const [error, setError] = useState(false)
  const sizeRef = useRef<HTMLDivElement>(null)
  const remaining = (s: number) => (options.find(v => v.colour === colour && v.size === s)?.stock ?? 0) - (items.find(i => i.id === p.id && i.colour === colour && i.size === s)?.qty ?? 0)
  const shots = [{ src: productImage(p), name: 'Side profile' }, { src: productImage(p), name: 'Material close-up' }, ...(p.id === 1 ? [{ src: 'vireleo-story.webp', name: 'On foot' }] : [])]
  const order = (buy: boolean) => {
    if (!size || remaining(size) < qty) { setError(true); sizeRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus(); return }
    add({ id: p.id, colour, size, qty }, buy)
  }
  return <section className={`${wrap} pt-4 pb-16`}><Breadcrumb current={p.name} shop/>
    <div className="grid items-start gap-7 lg:grid-cols-[1.2fr_1fr] xl:gap-16">
      <div><div className="aspect-[1.2] overflow-hidden bg-[#eeece9]"><Photo key={view} src={shots[view].src} alt={`${p.name} — ${shots[view].name}`} className={`size-full object-cover ${view === 1 ? 'scale-[1.65]' : ''}`}/></div><div className="mt-3 flex gap-3">{shots.map((shot, i) => <button key={shot.name} aria-label={shot.name} aria-pressed={view === i} onClick={() => setView(i)} className={`size-16 overflow-hidden border-2 ${view === i ? 'border-signal' : 'border-line'}`}><Photo src={shot.src} alt="" className={`size-full object-cover ${i === 1 ? 'scale-150' : ''}`}/></button>)}</div></div>
      <div><p className={`${eyebrow} mb-2`}>{p.category}</p><h1 className={heading}>{p.name}</h1><div className="mt-4 flex flex-wrap items-baseline gap-3"><strong className="text-2xl text-signal">{money(p.price)}</strong>{p.old && <del className="text-muted">{money(p.old)}</del>}</div>
        <p className="mt-4 max-w-md leading-relaxed text-muted">A confident silhouette with an easy fit. Designed to keep up with wherever your day takes you.</p>
        <fieldset className="mt-5"><legend className="mb-2 text-sm font-bold">Colour: {colour}</legend><div className="flex gap-2">{colours.filter(c => options.some(v => v.colour === c)).map(c => <button key={c} onClick={() => { setColour(c); setSize(undefined); setQty(1); setError(false) }} aria-label={c} aria-pressed={colour === c} className={`grid size-11 place-items-center rounded-full border ${swatch[c]} ${c === 'White' ? 'text-ink' : ''} ${colour === c ? 'border-signal ring-1 ring-signal' : 'border-neutral-500'}`}>{colour === c && <Icon name="tick" className="size-4"/>}</button>)}</div>{colour !== p.colour && <p className="mt-2 text-sm text-muted">Photos are for reference; selected colour may differ.</p>}</fieldset>
        <fieldset className="mt-3"><legend className="sr-only">EU size</legend><div className="flex flex-wrap items-center justify-between gap-x-3 text-sm"><span className="font-bold">Size (EU){size ? `: ${size}` : ''}</span><button onClick={() => setGuide(true)} className="min-h-11 text-signal underline underline-offset-4">Size Guide</button></div><div ref={sizeRef} className="flex flex-wrap gap-2">{sizes.map(s => <button key={s} disabled={remaining(s) <= 0} aria-pressed={size === s} onClick={() => { setSize(s); setQty(1); setError(false) }} className={`min-h-11 min-w-11 border px-2 text-sm font-bold disabled:line-through disabled:opacity-50 ${size === s ? 'border-signal bg-signal text-ink' : 'border-neutral-600 hover:border-signal'}`}>{s}</button>)}</div>{(error || sizes.every(s => remaining(s) <= 0)) && <p role="status" className="mt-2 text-sm text-signal">{sizes.every(s => remaining(s) <= 0) ? 'No more pairs available in this colour.' : 'Choose an available size and quantity to continue.'}</p>}</fieldset>
        <div className="mt-5 flex flex-wrap items-center gap-3"><Quantity qty={qty} change={setQty} limit={size ? Math.min(99, remaining(size)) : 1}/><button aria-label="Save to wishlist" aria-pressed={wishlist.includes(p.id)} className="grid h-12 w-12 place-items-center border border-neutral-600 hover:text-signal" onClick={() => toggle(p.id)}><Icon name="heart" filled={wishlist.includes(p.id)}/></button></div>
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2"><button onClick={() => order(false)} className={solid}><Icon name="bag"/> Add to Cart</button><button onClick={() => order(true)} className={outline}>Buy Now <Icon name="arrow"/></button></div>
      </div>
    </div>
    {guide && <Dialog title="Size Guide" close={() => setGuide(false)}><p className="mb-4 text-sm text-muted">Measure from heel to longest toe. If between sizes, choose the larger size.</p><table className="w-full text-left text-sm"><thead><tr><th className="pb-2">EU size</th><th className="pb-2">Foot length</th></tr></thead><tbody>{sizes.map((s, i) => <tr key={s} className="border-t border-line"><td className="py-2">{s}</td><td className="py-2">{(24.5 + i * .65).toFixed(1)} cm</td></tr>)}</tbody></table></Dialog>}
  </section>
}
function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="border border-line bg-panel px-4 py-12 text-center"><h2 className="font-display text-4xl font-bold uppercase">{title}</h2><p className="mt-2 text-sm text-muted">{text}</p>{action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}</div>
}
function totals(items: Item[], coupon: boolean, products: Product[]) {
  const subtotal = items.reduce((sum, i) => sum + (products.find(p => p.id === i.id)?.price ?? 0) * i.qty, 0)
  const discount = coupon ? Math.round(subtotal * .1) : 0
  const delivery = subtotal > 5000 || subtotal === 0 ? 0 : 299
  return { subtotal, discount, delivery, total: subtotal - discount + delivery }
}
function Summary({ items, coupon, children, showItems = false, snapshot }: { items: Item[]; coupon: boolean; children?: ReactNode; showItems?: boolean; snapshot?: Product[] }) {
  const catalog = useContext(Catalog)
  const products = snapshot ?? catalog.products
  const { subtotal, discount, delivery, total } = totals(items, coupon, products)
  return <aside className="border border-line bg-panel p-4 sm:p-6"><h2 className="font-display text-3xl font-bold uppercase">Order Summary</h2>
    {showItems && <ul className="mt-3 border-b border-line pb-3">{items.map(i => { const p = products.find(p => p.id === i.id)!; return <li key={itemKey(i)} className="flex flex-wrap justify-between gap-x-3 py-2 text-sm"><span>{p.name} × {i.qty}<span className="block text-muted">{i.colour} · EU {i.size}</span></span><span>{money(p.price * i.qty)}</span></li> })}</ul>}
    <dl className="mt-4 grid grid-cols-[1fr_auto] gap-3 text-sm"><dt className="text-muted">Subtotal</dt><dd>{money(subtotal)}</dd><dt className="text-muted">Delivery</dt><dd>{delivery ? money(delivery) : 'Free'}</dd>{discount > 0 && <><dt className="text-muted">Discount</dt><dd className="text-signal">−{money(discount)}</dd></>}<dt className="border-t border-line pt-3 text-base font-bold">Total</dt><dd className="border-t border-line pt-3 text-base font-bold">{money(total)}</dd></dl>{children}
  </aside>
}
function Cart({ items, update, coupon, apply, couponActive }: { items: Item[]; update: (key: string, n: number) => void; coupon: boolean; apply: (b: boolean) => void; couponActive: boolean }) {
  const { products, variants } = useContext(Catalog)
  const [code, setCode] = useState('')
  const [feedback, setFeedback] = useState('')
  return <section className={`${wrap} pt-4 pb-16`}><Breadcrumb current="Cart"/><SectionTitle page tag="Your selection" title="Shopping Cart"/>
    {!items.length ? <Empty title="Your cart is empty" text="Find a new pair and make it yours." action={<a href="#/shop" className={solid}>Shop Footwear <Icon name="arrow"/></a>}/> : <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid gap-3">{items.map(i => { const p = products.find(p => p.id === i.id)!; const limit = Math.min(99, variants.find(v => variantKey(v) === itemKey(i))?.stock ?? 0); return <article key={itemKey(i)} className="flex flex-wrap items-center gap-3 border border-line p-3 sm:gap-5"><a href={`#/product/${p.id}`}><Photo src={productImage(p)} alt={p.name} className="h-20 w-23 object-cover sm:h-23 sm:w-28"/></a><div className="min-w-28 flex-1"><a href={`#/product/${p.id}`} className="font-bold hover:text-signal">{p.name}</a><p className="mt-1 text-sm text-muted">{i.colour} · EU {i.size}</p>{limit < i.qty && <p className="text-sm text-signal">{limit ? `Only ${limit} left` : 'Out of stock'}</p>}<button onClick={() => update(itemKey(i), 0)} className="min-h-11 text-sm text-muted underline hover:text-signal">Remove</button></div><Quantity qty={i.qty} limit={limit} change={n => update(itemKey(i), n)}/><strong className="ml-auto text-sm">{money(p.price * i.qty)}</strong></article> })}</div>
      <Summary items={items} coupon={coupon}><form className="mt-5" onSubmit={e => { e.preventDefault(); const valid = couponActive && code.trim().toUpperCase() === 'VIRELEO10'; if (valid) apply(true); setFeedback(valid ? '10% discount applied.' : couponActive ? 'Code not recognized. Try VIRELEO10.' : 'This coupon is not currently available.') }}><label htmlFor="promo-code" className="text-sm font-bold">Coupon code</label><div className="mt-2 flex gap-2"><input id="promo-code" value={code} onChange={e => setCode(e.target.value)} placeholder={couponActive ? 'VIRELEO10' : 'Enter code'} className={`${field} min-w-0`}/><button className={`${outline} px-3`}>Apply</button></div>{(feedback || coupon) && <p role="status" className="mt-2 text-sm text-signal">{feedback || '10% discount applied.'}</p>}{coupon && <button type="button" className="min-h-11 text-sm underline" onClick={() => { apply(false); setFeedback('Coupon removed.') }}>Remove coupon</button>}</form><a href="#/checkout" className={`${solid} mt-4 w-full`}>Checkout <Icon name="arrow"/></a></Summary>
    </div>}
  </section>
}
type Order = { number: string; name: string; items: Item[]; coupon: boolean; snapshot: Product[] }
function Checkout({ items, coupon, submit }: { items: Item[]; coupon: boolean; submit: (name: string) => void }) {
  const { variants } = useContext(Catalog)
  const stale = items.some(i => (variants.find(v => variantKey(v) === itemKey(i))?.stock ?? 0) < i.qty)
  const fields = [{ id: 'name', label: 'Full name', type: 'text', auto: 'name' }, { id: 'phone', label: 'Phone number', type: 'tel', auto: 'tel' }, { id: 'email', label: 'Email address', type: 'email', auto: 'email' }, { id: 'city', label: 'City', type: 'text', auto: 'address-level2' }, { id: 'address', label: 'Delivery address', type: 'text', auto: 'street-address' }]
  function place(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const input = new FormData(e.currentTarget); const name = String(input.get('name') || '').trim(); if (name) submit(name) }
  if (stale) return <section className={`${wrap} pt-4 pb-16`}><Breadcrumb current="Checkout"/><SectionTitle page tag="One step closer" title="Checkout"/><Empty title="Stock has changed" text="Adjust the affected quantities in your cart before placing your order." action={<a href="#/cart" className={solid}>Back to Cart</a>}/></section>
  return <section className={`${wrap} pt-4 pb-16`}><Breadcrumb current="Checkout"/><SectionTitle page tag="One step closer" title="Checkout"/>
    {!items.length ? <Empty title="Nothing to check out" text="Add a pair to your cart to continue." action={<a href="#/shop" className={solid}>Shop Footwear</a>}/> : <form onSubmit={place} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_365px]"><div className="grid gap-5"><fieldset className="border border-line bg-panel p-4 sm:p-6"><legend className="sr-only">Delivery details</legend><h2 className="mb-4 font-display text-3xl font-bold uppercase">Delivery Details</h2><div className="grid gap-4 sm:grid-cols-2">{fields.map(f => <label key={f.id} className={`block text-sm font-bold ${f.id === 'address' ? 'sm:col-span-2' : ''}`}>{f.label}<input required name={f.id} type={f.type} autoComplete={f.auto} pattern={f.type === 'tel' ? '\\+?(?:[0-9][\\s\\-]?){6,14}[0-9]' : f.type === 'text' ? '.*\\S.*' : undefined} title={f.type === 'tel' ? 'Enter 7–15 digits, with an optional country code.' : undefined} className={`${field} mt-2 font-normal`}/></label>)}</div></fieldset><fieldset className="border border-line bg-panel p-4 sm:p-6"><legend className="sr-only">Payment method</legend><h2 className="font-display text-3xl font-bold uppercase">Payment</h2><label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-bold"><input type="radio" name="payment" value="cod" defaultChecked className="size-4 accent-signal"/> Cash on Delivery</label><p className="text-sm text-muted">This is a demo checkout. No payment will be collected and no items will ship.</p></fieldset></div><Summary items={items} coupon={coupon} showItems><button className={`${solid} mt-6 w-full`}>Place Order <Icon name="arrow"/></button></Summary></form>}
  </section>
}
function Confirmation({ order }: { order: Order | null }) {
  return <section className={`${wrap} pt-4 pb-16`}><Breadcrumb current="Order Confirmation"/>{!order ? <Empty title="No recent order" text="Your demo confirmation will appear here after checkout." action={<a href="#/shop" className={solid}>Shop Footwear</a>}/> : <div className="mx-auto max-w-xl"><div className="mb-5 border border-line bg-panel p-6 text-center sm:p-9"><div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-signal text-ink"><Icon name="tick" className="size-7"/></div><p className={`${eyebrow} mb-2`}>Demo order {order.number}</p><h1 className={heading}>Order Confirmed</h1><p className="mt-3 text-muted">Thanks, {order.name}! Your Cash on Delivery demo order is complete. Nothing will be shipped or charged.</p></div><Summary items={order.items} coupon={order.coupon} snapshot={order.snapshot} showItems/><a href="#/shop" className={`${solid} mt-5`}>Continue Shopping <Icon name="arrow"/></a></div>}</section>
}
function Footer() {
  return <footer className="border-t border-line bg-[#0b0b0b]"><div className={`${wrap} grid gap-x-12 gap-y-5 py-8 sm:grid-cols-3 sm:py-10`}><div><Logo/><p className="mt-2 max-w-64 text-sm leading-relaxed text-muted">Statement footwear for wherever the day takes you.</p></div><div><h2 className="mb-1 text-sm font-bold tracking-wider uppercase">Explore</h2><div className="flex flex-wrap gap-x-4 text-sm text-muted">{[['Shop', '/shop'], ['Men', collection('audience', 'Men')], ['Women', collection('audience', 'Women')], ['Sale', collection('sale', '1')], ['Admin', '/admin']].map(([label, to]) => <a className="flex min-h-11 items-center hover:text-signal" key={label} href={`#${to}`}>{label}</a>)}</div></div><div><h2 className="mb-3 text-sm font-bold tracking-wider uppercase">Delivery & Payment</h2><p className="text-sm leading-relaxed text-muted">Free delivery on orders over PKR 5,000.<br/>Cash on Delivery available at checkout.</p></div></div><div className="border-t border-line"><div className={`${wrap} flex flex-wrap justify-between gap-2 py-4 text-sm text-muted`}><span>© {new Date().getFullYear()} VIRELEO</span><span>Footwear demo storefront</span></div></div></footer>
}
const getRoute = () => window.location.hash.slice(1) || '/'
export default function App() {
  const [route, setRoute] = useState(getRoute)
  const [products, setProducts] = useState(initialProducts)
  const [variants, setVariants] = useState(initialVariants)
  const [adminOrders, setAdminOrders] = useState(demoOrders)
  const [couponActive, setCouponActive] = useState(true)
  const [wishlist, setWishlist] = useState<number[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [coupon, setCoupon] = useState(false)
  const [order, setOrder] = useState<Order | null>(null)
  const [modal, setModal] = useState<'search' | 'wishlist' | null>(null)
  const [search, setSearch] = useState('')
  const [menu, setMenu] = useState(false)
  const [notice, setNotice] = useState('')
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    function changed() { setRoute(getRoute()); setMenu(false); setModal(null); window.scrollTo(0, 0); requestAnimationFrame(() => main.current?.focus({ preventScroll: true })) }
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3600)
    return () => window.clearTimeout(timer)
  }, [notice])
  const [path, params] = route.split('?')
  const query = new URLSearchParams(params)
  const isAdmin = path === '/admin' || path.startsWith('/admin/')
  const p = path.startsWith('/product/') ? products.find(x => x.id === Number(path.split('/')[2])) : undefined
  useEffect(() => {
    const title = isAdmin ? `Admin · ${adminSection(path)}` : p?.name || ({ '/shop': 'Shop', '/cart': 'Cart', '/checkout': 'Checkout', '/confirmation': 'Order Confirmation' } as Record<string, string>)[path]
    document.title = title ? `${title} | VIRELEO` : 'VIRELEO — Walk In Style'
  }, [path, p, isAdmin])
  const toggle = (id: number) => setWishlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const cards = { wishlist, toggle }
  function add(i: Item, buy: boolean) {
    setItems(prev => prev.some(x => itemKey(x) === itemKey(i)) ? prev.map(x => itemKey(x) === itemKey(i) ? { ...x, qty: Math.min(99, x.qty + i.qty) } : x) : [...prev, i])
    if (buy) window.location.hash = '/checkout'
    else setNotice(`${products.find(p => p.id === i.id)?.name} added to your cart.`)
  }
  const update = (key: string, n: number) => setItems(prev => n === 0 ? prev.filter(i => itemKey(i) !== key) : prev.map(i => itemKey(i) === key ? { ...i, qty: n } : i))
  function submit(name: string) {
    let reference = Date.now()
    while (adminOrders.some(o => o.number === `VL-${String(reference).slice(-6)}`)) reference++
    const number = `VL-${String(reference).slice(-6)}`
    const lines = items.map(i => ({ ...i, name: products.find(p => p.id === i.id)!.name }))
    const next: AdminOrder = { number, customer: name, lines, total: totals(items, coupon, products).total, status: 'Pending' }
    setAdminOrders(prev => [next, ...prev])
    setVariants(prev => prev.map(v => ({ ...v, stock: v.stock - (items.find(i => itemKey(i) === variantKey(v))?.qty ?? 0) })))
    setOrder({ number, name, items, coupon, snapshot: products })
    setItems([]); setCoupon(false); window.location.hash = '/confirmation'
  }
  const count = items.reduce((n, i) => n + i.qty, 0)
  const nav = [['Home', '/'], ['Shop', '/shop'], ['Men', collection('audience', 'Men')], ['Women', collection('audience', 'Women')], ['Sale', collection('sale', '1')]]
  const active = (to: string) => route === to || (to === '/shop' && ((path === '/shop' && !query.has('sale') && !query.has('audience')) || !!p))
  const navLink = (label: string, to: string) => <a key={label} href={`#${to}`} aria-current={active(to) ? 'page' : undefined} onClick={() => setMenu(false)} className={`relative flex min-h-11 items-center text-sm font-bold tracking-[.10em] uppercase transition hover:text-signal ${active(to) ? 'text-signal md:after:absolute md:after:inset-x-0 md:after:bottom-0 md:after:h-0.5 md:after:bg-signal' : label === 'Sale' ? 'text-signal' : 'text-[#e6e4e1]'}`}>{label}</a>
  const skip = <a className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3 focus:text-black" href="#main-content" onClick={e => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
  if (isAdmin) return <div className="min-h-screen">
    {skip}
    <header className="border-b border-line bg-[#0d0d0d]"><div className="mx-auto flex min-h-[72px] max-w-400 flex-wrap items-center justify-between gap-x-3 px-4 sm:px-8"><div className="flex items-center gap-2 sm:gap-4"><Logo/><span className="border-l border-line pl-2 text-xs font-bold tracking-widest text-signal uppercase sm:pl-4">Admin <span className="hidden sm:inline">· Demo</span></span></div><a href="#/" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:text-signal">Storefront <Icon name="diagonal" className="size-4"/></a></div></header>
    <main id="main-content" ref={main} tabIndex={-1} className="outline-none"><Admin section={adminSection(path)} products={products} variants={variants} orders={adminOrders} couponActive={couponActive} setCouponActive={value => { setCouponActive(value); if (!value) setCoupon(false) }} setStatus={(number, status) => setAdminOrders(prev => prev.map(o => o.number === number ? { ...o, status } : o))} saveStock={v => setVariants(prev => prev.map(x => variantKey(x) === variantKey(v) ? v : x))} saveProduct={(p, stock) => {
      if (products.some(x => x.id === p.id)) {
        setProducts(prev => prev.map(x => x.id === p.id ? p : x))
        if (!variants.some(x => x.id === p.id && x.colour === p.colour)) setVariants(prev => [...prev, ...demoVariants(p, 0)])
      } else { setProducts(prev => [...prev, p]); setVariants(prev => [...prev, ...demoVariants(p, stock)]) }
    }} Photo={Photo} Dialog={Dialog}/></main>
  </div>
  return <Catalog.Provider value={{ products, variants }}><div className="flex min-h-screen flex-col">
    {skip}
    <div className="flex min-h-[34px] items-center justify-center gap-2 bg-signal px-3 py-1.5 text-center text-sm font-bold tracking-wide text-ink"><Icon name="truck" className="size-4"/> Free Delivery on orders over PKR 5000</div>
    <header className="relative z-10 border-b border-line bg-[#0d0d0d]">
      <div className={`${wrap} flex min-h-[68px] items-center justify-between gap-2 sm:min-h-[74px] md:grid md:grid-cols-[1fr_auto_1fr]`}>
        <div className="flex items-center gap-1.5"><button className="-ml-2 grid size-11 place-items-center hover:text-signal md:hidden" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="mobile-navigation" onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'}/></button><Logo/></div>
        <nav aria-label="Main navigation" className="hidden items-center gap-5 md:flex lg:gap-9">{nav.map(([label, to]) => navLink(label, to))}</nav>
        <div className="-mr-2 flex items-center justify-end sm:mr-0">
          <button aria-label="Search" onClick={() => { setSearch(query.get('q') || ''); setModal('search') }} className="grid size-11 place-items-center hover:text-signal"><Icon name="search"/></button>
          <button aria-label={`Wishlist${wishlist.length ? ` (${wishlist.length})` : ''}`} onClick={() => setModal('wishlist')} className="grid size-11 place-items-center hover:text-signal"><Icon name="heart" filled={wishlist.length > 0}/></button>
          <a href="#/cart" aria-label={`Cart, ${count} items`} className="relative grid size-11 place-items-center hover:text-signal"><Icon name="bag"/><span className="absolute top-0.5 right-0 grid h-4 min-w-4 place-items-center rounded-full bg-signal px-0.5 text-xs leading-none font-bold text-ink">{count}</span></a>
        </div>
      </div>
      {menu && <nav id="mobile-navigation" aria-label="Mobile navigation" className={`${wrap} grid grid-cols-2 border-t border-line py-2 md:hidden`}>{nav.map(([label, to]) => navLink(label, to))}</nav>}
    </header>
    <main id="main-content" ref={main} tabIndex={-1} className="flex-1 outline-none">
      {path === '/' ? <Home {...cards}/> : path === '/shop' ? <Shop key={route} query={query} {...cards}/> : p ? <Detail key={route} p={p} preselect={query.get('colour')} items={items} add={add} {...cards}/> : path === '/cart' ? <Cart items={items} update={update} coupon={coupon} apply={setCoupon} couponActive={couponActive}/> : path === '/checkout' ? <Checkout items={items} coupon={coupon} submit={submit}/> : path === '/confirmation' ? <Confirmation order={order}/> : <div className={`${wrap} py-14`}><Empty title="Page not found" text="This page isn’t available." action={<a href="#/shop" className={solid}>Back to Shop</a>}/></div>}
    </main>
    <Footer/>
    {modal === 'search' && <Dialog title="Search Footwear" close={() => setModal(null)}><form onSubmit={e => { e.preventDefault(); setModal(null); window.location.hash = collection('q', search.trim()) }}><label className="block text-sm font-bold">Search by style or category<input autoFocus className={`${field} mt-2 font-normal`} type="search" placeholder="Try ‘Street Runner’" value={search} onChange={e => setSearch(e.target.value)}/></label><button className={`${solid} mt-4`}><Icon name="search"/> Search</button></form></Dialog>}
    {modal === 'wishlist' && <Dialog title="Your Wishlist" close={() => setModal(null)}>{!wishlist.length ? <p className="pb-3 text-sm text-muted">Tap the heart on any pair to save it here for this session.</p> : <ul className="divide-y divide-line">{products.filter(p => wishlist.includes(p.id)).map(p => <li className="flex items-center gap-3 py-3" key={p.id}><a className="flex flex-1 items-center gap-3 text-sm font-bold hover:text-signal" href={`#/product/${p.id}`} onClick={() => setModal(null)}><Photo src={productImage(p)} alt="" className="size-16 object-cover"/><span>{p.name}<span className="mt-1 block text-muted">{money(p.price)}</span></span></a><button className="grid size-11 place-items-center text-signal" aria-label={`Remove ${p.name} from wishlist`} onClick={() => toggle(p.id)}><Icon name="heart" filled/></button></li>)}</ul>}</Dialog>}
    <div role="status" className={notice ? 'fixed right-3 bottom-3 left-3 z-20 flex flex-wrap items-center justify-between gap-x-3 border border-signal bg-panel px-4 py-2 text-sm shadow-xl sm:left-auto' : 'sr-only'}>{notice && <><span>{notice}</span><a href="#/cart" onClick={() => setNotice('')} className="inline-flex min-h-11 items-center gap-2 font-bold text-signal">View Cart <Icon name="arrow" className="size-4"/></a></>}</div>
  </div></Catalog.Provider>
}
