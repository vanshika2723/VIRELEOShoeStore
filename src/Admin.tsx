import { useState, type ComponentType, type FormEvent, type ReactNode } from 'react'
import { isLow, orderStatuses, productImage, swatch, variantKey, type AdminOrder, type Colour, type OrderStatus, type Product, type Variant } from './admin-data'

const sections = ['Dashboard', 'Products', 'Orders', 'Inventory', 'Coupons'] as const
type Section = typeof sections[number]
export const adminSection = (path: string) => sections.find(s => `/admin/${s.toLowerCase()}` === path) ?? 'Dashboard'
const url = (s: Section) => s === 'Dashboard' ? '#/admin' : `#/admin/${s.toLowerCase()}`
const price = (n: number) => `PKR ${n.toLocaleString('en-PK')}`
const pane = 'border border-line bg-panel'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 border border-neutral-600 px-3 text-sm font-bold hover:border-signal hover:text-signal'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 bg-signal px-4 text-sm font-bold text-ink hover:bg-[#ff865c]'
const input = 'min-h-11 w-full border border-neutral-600 bg-ink px-3 text-sm text-white'
const warning = 'text-signal'
const paths: Record<string, string> = {
  Dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  Products: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  Orders: 'M6 5h12l2 16H4zM9 7V5a3 3 0 0 1 6 0v2',
  Inventory: 'M4 9h16v12H4zM3 4h18v5H3zM9 13h6',
  Coupons: 'M3 6h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6zM12 6v2m0 3v2m0 3v2',
  Sales: 'M3 18l6-7 4 4 8-10m-6 0h6v6',
  Pending: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  Alert: 'M12 3l10 17H2zM12 9v4m0 3h.01',
  Arrow: 'M5 12h14m-6-6 6 6-6 6',
  Plus: 'M12 5v14M5 12h14',
}
function Glyph({ name, className = '' }: { name: string; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`size-5 shrink-0 ${className}`}><path d={paths[name]}/></svg>
}
function Table({ headings, label, children }: { headings: string[]; label: string; children: ReactNode }) {
  return <table aria-label={label} className="block w-full text-left text-sm md:table">
    <thead className="max-md:sr-only"><tr className="border-b border-line bg-[#202020] text-muted">{headings.map(h => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
    <tbody className="block divide-y divide-line md:table-row-group">{children}</tbody>
  </table>
}
const row = 'block p-3 md:table-row md:p-0'
function Cell({ label, children }: { label?: string; children: ReactNode }) {
  return <td className="flex min-w-0 items-center justify-between gap-3 py-1.5 wrap-anywhere md:table-cell md:px-4 md:py-2.5">{label && <span aria-hidden="true" className="shrink-0 text-muted md:hidden">{label}</span>}<div className={`min-w-0 ${label ? 'text-right md:text-left' : 'w-full'}`}>{children}</div></td>
}
function Dot({ colour }: { colour: Colour }) {
  return <span aria-hidden="true" className={`inline-block size-3 shrink-0 rounded-full border border-neutral-500 align-middle ${swatch[colour]}`}/>
}
function Badge({ children, attention = false }: { children: ReactNode; attention?: boolean }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold whitespace-nowrap ${attention ? 'border-[#854128] bg-[#352219] text-[#ff9b79]' : 'border-neutral-600 bg-[#252525] text-[#ddd9d6]'}`}><span aria-hidden="true" className="size-1.5 rounded-full bg-current"/>{children}</span>
}
type Props = {
  section: Section
  products: Product[]
  variants: Variant[]
  orders: AdminOrder[]
  couponActive: boolean
  setCouponActive: (active: boolean) => void
  setStatus: (number: string, status: OrderStatus) => void
  saveProduct: (product: Product, stock: number) => void
  saveStock: (variant: Variant) => void
  Photo: ComponentType<{ src: string; alt: string; className?: string }>
  Dialog: ComponentType<{ title: string; close: () => void; children: ReactNode }>
}
const descriptions: Record<Section, string> = {
  Dashboard: 'A snapshot of your store, from orders to stock.',
  Products: 'Add and edit the footwear listed in your shop.',
  Orders: 'Review demo purchases and update their fulfilment status.',
  Inventory: 'Track stock by colour and EU size. Fewer than 5 pairs is low stock.',
  Coupons: 'Manage the discount available at demo checkout.',
}
export default function Admin({ section, products, variants, orders, couponActive, setCouponActive, setStatus, saveProduct, saveStock, Photo, Dialog }: Props) {
  const [editor, setEditor] = useState<Product | 'new' | null>(null)
  const [stockEditor, setStockEditor] = useState<Variant | null>(null)
  const [productFilter, setProductFilter] = useState(1)
  const [onlyLow, setOnlyLow] = useState(false)
  const [feedback, setFeedback] = useState('')
  const low = variants.filter(isLow)
  const byId = new Map(products.map(p => [p.id, p]))
  const inventory = (onlyLow ? low : variants).filter(v => !productFilter || v.id === productFilter)
  const stockById = variants.reduce((map, v) => map.set(v.id, (map.get(v.id) ?? 0) + v.stock), new Map<number, number>())
  const metrics = [
    { label: 'Total orders', value: orders.length, glyph: 'Orders', detail: 'All demo orders', target: 'Orders' },
    { label: 'Total sales', value: price(orders.reduce((total, o) => total + o.total, 0)), glyph: 'Sales', detail: 'Order value, all statuses', target: 'Orders' },
    { label: 'Pending orders', value: orders.filter(o => o.status === 'Pending').length, glyph: 'Pending', detail: 'Awaiting confirmation', target: 'Orders' },
    { label: 'Low stock variants', value: low.length, glyph: 'Alert', detail: 'Fewer than 5 pairs', target: 'Inventory' },
  ] as const
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const existing = editor === 'new' ? undefined : editor ?? undefined
    const name = String(data.get('name')).trim()
    if (!name) return
    const amount = Number(data.get('price'))
    saveProduct({ id: existing?.id ?? Math.max(0, ...products.map(p => p.id)) + 1, name, price: amount, old: existing?.old && existing.old > amount ? existing.old : undefined, category: String(data.get('category')), colour: data.get('colour') as Colour, audience: existing?.audience ?? ['Men', 'Women'], image: existing?.image ?? (existing ? undefined : `footwear/${data.get('image')}.webp`) }, Number(data.get('stock')))
    setEditor(null)
    setFeedback(`${name} ${existing ? 'updated' : 'added'} in your shop.`)
  }
  return <div className="mx-auto grid min-h-[calc(100vh-73px)] max-w-400 border-x border-line lg:grid-cols-[220px_minmax(0,1fr)]">
    <aside className="flex flex-col border-b border-line bg-[#131313] px-4 py-4 sm:px-5 lg:border-r lg:border-b-0 lg:py-8">
      <p className="mb-2 px-2 text-sm font-bold tracking-widest text-muted uppercase lg:mb-4">Workspace</p>
      <nav aria-label="Admin navigation" className="grid grid-cols-2 gap-1 sm:grid-cols-5 lg:grid-cols-1">{sections.map(s => <a key={s} href={url(s)} aria-current={s === section ? 'page' : undefined} onClick={() => setFeedback('')} className={`flex min-h-11 items-center gap-2 border-l-2 px-2.5 text-sm font-bold ${s === section ? 'border-signal bg-[#2c211c] text-[#ff986f]' : 'border-transparent text-muted hover:bg-panel hover:text-white'}`}><Glyph name={s} className="size-4"/>{s}</a>)}</nav>
      <div className="mt-auto hidden pt-8 lg:block"><div className="border-t border-line px-2 pt-5 text-sm leading-relaxed text-muted"><p className="mb-1 font-bold text-white">Demo workspace</p>Changes reset when you reload.</div></div>
    </aside>
    <section className="min-w-0 px-4 py-6 sm:px-8 sm:py-9 xl:px-11">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-sm font-bold tracking-[.17em] text-signal uppercase">Store management</p><h1 className="font-display text-5xl leading-none font-extrabold uppercase sm:text-6xl">{section === 'Dashboard' ? 'Admin Dashboard' : section}</h1><p className="mt-3 text-sm text-muted">{descriptions[section]}</p></div>{section === 'Products' && <button className={primary} onClick={() => { setFeedback(''); setEditor('new') }}><Glyph name="Plus" className="size-4"/> Add Product</button>}</div>
      <p role="status" className={feedback ? 'mb-4 border-l-2 border-signal bg-panel px-3 py-2 text-sm text-signal' : 'sr-only'}>{feedback}</p>
      {section === 'Dashboard' && <>
        <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">{metrics.map(m => <a href={url(m.target)} onClick={() => { if (m.target === 'Inventory') { setOnlyLow(true); setProductFilter(0) } }} key={m.label} className={`${pane} flex min-w-0 flex-col items-start gap-2 p-3 hover:border-signal sm:p-4`}><span className="grid size-9 place-items-center border border-[#75442e] bg-[#2d211b] text-signal"><Glyph name={m.glyph} className="size-4"/></span><span className="mt-1 text-sm text-muted">{m.label}</span><strong className="font-display text-[clamp(1.55rem,3.25vw,2.55rem)] leading-none tracking-wide break-words">{m.value}</strong><span className="text-sm text-muted">{m.detail}</span></a>)}</div>
        <div className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,1.32fr)_minmax(0,1fr)]">
          <div className={pane}><div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-line px-4 py-2"><h2 className="font-display text-3xl font-bold uppercase">Recent Orders</h2><a href={url('Orders')} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-signal hover:underline">View orders <Glyph name="Arrow" className="size-4"/></a></div><ul className="divide-y divide-line px-4">{orders.slice(0, 4).map(o => <li key={o.number} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><div><strong className="block">{o.number}</strong><span className="text-muted">{o.customer}</span></div><strong className="ml-auto">{price(o.total)}</strong><Badge attention={o.status === 'Pending'}>{o.status}</Badge></li>)}</ul></div>
          <div className={pane}><div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-line px-4 py-2"><h2 className="font-display text-3xl font-bold uppercase">Stock Alerts</h2><a href={url('Inventory')} onClick={() => { setOnlyLow(true); setProductFilter(0) }} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-signal hover:underline">View inventory <Glyph name="Arrow" className="size-4"/></a></div>{low.length ? <ul className="divide-y divide-line px-4">{low.slice(0, 4).map(v => <li key={variantKey(v)} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><div><strong className="block">{byId.get(v.id)?.name}</strong><span className="text-muted">{v.colour} · EU {v.size}</span></div><Badge attention>{v.stock} left</Badge></li>)}</ul> : <p className="p-4 text-sm text-muted">All variants have at least 5 pairs.</p>}</div>
        </div>
      </>}
      {section === 'Products' && <div className={pane}><p className="px-4 py-3 text-sm text-muted">{products.length} products</p><Table headings={['Product', 'Category', 'Price', 'Stock', 'Action']} label="Products">{products.map(p => <tr key={p.id} className={row}><Cell><div className="flex items-center gap-3"><Photo src={productImage(p)} alt="" className="h-12 w-16 shrink-0 object-cover"/><strong>{p.name}</strong></div></Cell><Cell label="Category">{p.category}</Cell><Cell label="Price">{price(p.price)}</Cell><Cell label="Stock">{stockById.get(p.id) ?? 0}</Cell><Cell label="Action"><button className={button} aria-label={`Edit ${p.name}`} onClick={() => { setFeedback(''); setEditor(p) }}>Edit</button></Cell></tr>)}</Table></div>}
      {section === 'Orders' && <div className={pane}><p className="px-4 py-3 text-sm text-muted">{orders.length} orders</p><Table headings={['Order', 'Customer', 'Product', 'Total', 'Status']} label="Orders">{orders.map(o => <tr key={o.number} className={row}><Cell><strong className="text-signal">{o.number}</strong></Cell><Cell label="Customer">{o.customer}</Cell><Cell label="Product"><ul className="space-y-1">{o.lines.map((line, i) => <li key={i}><strong>{line.name}{line.qty > 1 ? ` × ${line.qty}` : ''}</strong><span className="block text-muted">{line.colour} · EU {line.size}</span></li>)}</ul></Cell><Cell label="Total"><strong>{price(o.total)}</strong></Cell><Cell label="Status"><select aria-label={`Status for ${o.number}`} className={`${input} ${o.status === 'Pending' ? 'border-signal' : ''}`} value={o.status} onChange={e => { setStatus(o.number, e.target.value as OrderStatus); setFeedback(`${o.number} marked ${e.target.value.toLowerCase()}.`) }}>{orderStatuses.map(s => <option key={s}>{s}</option>)}</select></Cell></tr>)}</Table></div>}
      {section === 'Inventory' && <div className={pane}><div className="flex flex-wrap items-end gap-3 px-4 py-3"><label className="text-sm font-bold">Product<select className={`${input} mt-1 block`} value={productFilter} onChange={e => setProductFilter(Number(e.target.value))}><option value={0}>All products</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-signal" checked={onlyLow} onChange={e => setOnlyLow(e.target.checked)}/> Low stock only</label><p className="pb-2 text-sm text-muted sm:ml-auto">{inventory.length} variants</p></div>
        {inventory.length ? <Table headings={['Product', 'Colour', 'EU size', 'Stock', 'Availability', 'Action']} label="Inventory">{inventory.map(v => <tr key={variantKey(v)} className={row}><Cell><strong>{byId.get(v.id)?.name}</strong></Cell><Cell label="Colour"><span className="inline-flex items-center gap-2"><Dot colour={v.colour}/>{v.colour}</span></Cell><Cell label="EU size">EU {v.size}</Cell><Cell label="Stock"><strong className={isLow(v) ? warning : ''}>{v.stock}</strong></Cell><Cell label="Availability"><Badge attention={isLow(v)}>{v.stock === 0 ? 'Out of stock' : isLow(v) ? 'Low stock' : 'In stock'}</Badge></Cell><Cell label="Action"><button className={button} aria-label={`Edit stock for ${byId.get(v.id)?.name}, ${v.colour}, EU ${v.size}`} onClick={() => { setFeedback(''); setStockEditor(v) }}>Edit stock</button></Cell></tr>)}</Table> : <p className="border-t border-line p-4 text-sm text-muted">No variants match these filters.</p>}
      </div>}
      {section === 'Coupons' && <div className={pane}><Table headings={['Code', 'Discount', 'Status', 'Action']} label="Coupons"><tr className={row}><Cell><strong className="tracking-wide text-signal">VIRELEO10</strong></Cell><Cell label="Discount">10% off subtotal</Cell><Cell label="Status"><Badge attention={!couponActive}>{couponActive ? 'Active' : 'Disabled'}</Badge></Cell><Cell label="Action"><button className={button} onClick={() => { setCouponActive(!couponActive); setFeedback(`VIRELEO10 ${couponActive ? 'disabled' : 'enabled'}.`) }}>{couponActive ? 'Disable' : 'Enable'}</button></Cell></tr></Table></div>}
    </section>
    {editor && <Dialog title={editor === 'new' ? 'Add Product' : 'Edit Product'} close={() => setEditor(null)}><form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1 text-sm font-bold sm:col-span-2">Name<input name="name" required maxLength={70} pattern=".*\S.*" className={input} defaultValue={editor === 'new' ? '' : editor.name}/></label>
      <label className="grid gap-1 text-sm font-bold">Category<select name="category" className={input} defaultValue={editor === 'new' ? 'Sneakers' : editor.category}>{['Sneakers', 'Sports', 'Casual', 'Formal', 'Sandals', 'Boots'].map(c => <option key={c}>{c}</option>)}</select></label>
      <label className="grid gap-1 text-sm font-bold">Price (PKR)<input name="price" type="number" min="1" max="999999" step="1" required className={input} defaultValue={editor === 'new' ? '' : editor.price}/></label>
      <label className="grid gap-1 text-sm font-bold">Featured colour<select name="colour" className={input} defaultValue={editor === 'new' ? 'Black' : editor.colour}>{Object.keys(swatch).map(c => <option key={c}>{c}</option>)}</select></label>
      {editor === 'new' && <><label className="grid gap-1 text-sm font-bold">Initial stock (EU 42)<input name="stock" type="number" min="0" max="9999" step="1" required defaultValue={5} className={input}/></label><label className="grid gap-1 text-sm font-bold sm:col-span-2">Demo product photo<select name="image" className={input}>{products.filter(p => !p.image).map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select></label></>}
      <div className="mt-2 flex flex-wrap justify-end gap-2 sm:col-span-2"><button type="button" className={button} onClick={() => setEditor(null)}>Cancel</button><button className={primary}>Save product</button></div>
    </form></Dialog>}
    {stockEditor && <Dialog title="Edit Stock" close={() => setStockEditor(null)}><form onSubmit={e => { e.preventDefault(); const stock = Number(new FormData(e.currentTarget).get('stock')); saveStock({ ...stockEditor, stock }); setStockEditor(null); setFeedback('Variant stock updated.') }} className="grid gap-3"><p className="text-sm text-muted">{byId.get(stockEditor.id)?.name} · {stockEditor.colour} · EU {stockEditor.size}</p><label className="grid gap-1 text-sm font-bold">Pairs in stock<input autoFocus name="stock" type="number" min="0" max="9999" step="1" required defaultValue={stockEditor.stock} className={input}/></label><div className="mt-2 flex justify-end gap-2"><button type="button" className={button} onClick={() => setStockEditor(null)}>Cancel</button><button className={primary}>Save stock</button></div></form></Dialog>}
  </div>
}
