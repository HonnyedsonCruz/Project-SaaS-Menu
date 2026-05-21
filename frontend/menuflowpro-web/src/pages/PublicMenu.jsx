import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Loader2,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Store,
  MapPin,
  Phone,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { api } from '../api/api'

const paymentOptions = [
  { value: 1, label: 'Dinheiro' },
  { value: 2, label: 'Pix' },
  { value: 3, label: 'Cartão de crédito' },
  { value: 4, label: 'Cartão de débito' },
]

const deliveryOptions = [
  { value: 1, label: 'Entrega' },
  { value: 2, label: 'Retirada' },
]

export default function PublicMenu() {
  const { slug } = useParams()

  const [store, setStore] = useState(null)
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [successOrder, setSuccessOrder] = useState(null)

  const [customer, setCustomer] = useState({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    observation: '',
    paymentMethod: 2,
    deliveryType: 1,
    deliveryFee: 0,
  })

  useEffect(() => {
    async function loadPublicMenu() {
      try {
        setLoading(true)
        setError('')

        const [storeResponse, productsResponse] = await Promise.all([
          api.get(`/public/stores/${slug}`),
          api.get(`/public/stores/${slug}/products`),
        ])

        setStore(storeResponse.data)
        setProducts(productsResponse.data)
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Loja não encontrada.')
          return
        }

        if (err.response?.status === 403) {
          setError('Este cardápio está indisponível no momento.')
          return
        }

        setError('Não foi possível carregar o cardápio.')
      } finally {
        setLoading(false)
      }
    }

    loadPublicMenu()
  }, [slug])

  const groupedProducts = useMemo(() => {
    const groups = {}

    for (const product of products) {
      const key = product.categoryName || 'Sem categoria'

      if (!groups[key]) {
        groups[key] = {
          categoryName: key,
          categorySortOrder: product.categorySortOrder,
          items: [],
        }
      }

      groups[key].items.push(product)
    }

    return Object.values(groups).sort(
      (a, b) => a.categorySortOrder - b.categorySortOrder,
    )
  }, [products])

  const subtotal = cart.reduce((sum, item) => {
    return sum + item.price * item.quantity
  }, 0)

  const deliveryFee = Number(customer.deliveryFee) || 0
  const total = subtotal + deliveryFee

  function handleCustomerChange(event) {
    const { name, value } = event.target

    setCustomer((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id)

      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }

      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          observation: '',
        },
      ]
    })
  }

  function decreaseQuantity(productId) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  function removeFromCart(productId) {
    setCart((prev) => prev.filter((item) => item.productId !== productId))
  }

  function updateItemObservation(productId, observation) {
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, observation } : item,
      ),
    )
  }

  async function handleSubmitOrder(event) {
    event.preventDefault()
    setError('')
    setSuccessOrder(null)

    if (!store?.canReceiveOrders) {
      setError('Esta loja não está disponível para receber pedidos no momento.')
      return
    }

    if (cart.length === 0) {
      setError('Adicione pelo menos um produto ao carrinho.')
      return
    }

    if (!customer.customerName.trim()) {
      setError('Informe seu nome.')
      return
    }

    if (!customer.customerPhone.trim()) {
      setError('Informe seu telefone.')
      return
    }

    if (
      Number(customer.deliveryType) === 1 &&
      !customer.customerAddress.trim()
    ) {
      setError('Informe o endereço para entrega.')
      return
    }

    try {
      setSending(true)

      const payload = {
        customerName: customer.customerName,
        customerPhone: customer.customerPhone,
        customerAddress:
          Number(customer.deliveryType) === 1
            ? customer.customerAddress
            : null,
        observation: customer.observation || null,
        paymentMethod: Number(customer.paymentMethod),
        deliveryType: Number(customer.deliveryType),
        deliveryFee,
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          observation: item.observation || null,
        })),
      }

      const response = await api.post(`/public/stores/${slug}/orders`, payload)

      setSuccessOrder(response.data)
      setCart([])
      setCustomer({
        customerName: '',
        customerPhone: '',
        customerAddress: '',
        observation: '',
        paymentMethod: 2,
        deliveryType: 1,
        deliveryFee: 0,
      })
    } catch (err) {
      setError(getApiError(err, 'Não foi possível enviar o pedido.'))
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="flex items-center gap-3 text-slate-300">
          <Loader2 className="animate-spin text-emerald-400" />
          Carregando cardápio...
        </div>
      </main>
    )
  }

  if (error && !store) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="max-w-md rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-200">
          <XCircle className="mx-auto mb-3" size={36} />
          {error}
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-900">
        {store?.bannerUrl && (
        <div className="h-40 w-full overflow-hidden bg-slate-950 sm:h-52 md:h-64">
            <img
            src={store.bannerUrl}
            alt={store.name}
            className="h-full w-full object-cover object-center"
            />
        </div>
        )}

        <div className="mx-auto max-w-7xl px-6 py-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
                {store?.logoUrl ? (
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-slate-800 bg-slate-950 md:h-24 md:w-24">
                    <img
                    src={store.logoUrl}
                    alt={store.name}
                    className="h-full w-full object-cover object-center"
                    />
                </div>
                ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-slate-800 bg-emerald-500/10 text-emerald-400 md:h-24 md:w-24">
                    <Store size={38} />
                </div>
                )}

              <div>
                <h1 className="text-3xl font-bold">{store?.name}</h1>

                {store?.description && (
                  <p className="mt-1 max-w-2xl text-slate-300">
                    {store.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusBadge active={store?.isOpen}>
                    {store?.isOpen ? 'Aberto' : 'Fechado'}
                  </StatusBadge>

                  <StatusBadge active={store?.canReceiveOrders}>
                    {store?.canReceiveOrders
                      ? 'Recebendo pedidos'
                      : 'Pedidos indisponíveis'}
                  </StatusBadge>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Phone size={16} className="text-emerald-400" />
                {store?.whatsappNumber}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[1fr_420px]">
        <section>
          {successOrder && (
            <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-emerald-200">
              <div className="flex items-center gap-3">
                <CheckCircle2 />
                <div>
                  <p className="font-bold">Pedido enviado com sucesso!</p>
                  <p className="text-sm text-emerald-100/80">
                    Pedido #{successOrder.id.slice(0, 8)} — Total{' '}
                    {formatCurrency(successOrder.total)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && store && (
            <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-200">
              {error}
            </div>
          )}

          {groupedProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
              Nenhum produto disponível no momento.
            </div>
          ) : (
            <div className="space-y-8">
              {groupedProducts.map((group) => (
                <div key={group.categoryName}>
                  <h2 className="mb-4 text-2xl font-bold">
                    {group.categoryName}
                  </h2>

                 <div className="grid gap-4 xl:grid-cols-2">
                    {group.items.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAdd={() => addToCart(product)}
                        disabled={!store?.canReceiveOrders}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <form
            onSubmit={handleSubmitOrder}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <ShoppingCart />
              </div>

              <div>
                <h2 className="text-xl font-bold">Seu pedido</h2>
                <p className="text-sm text-slate-400">
                  {cart.length} item(ns) no carrinho
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {cart.length === 0 ? (
                <p className="rounded-xl bg-slate-950 p-4 text-sm text-slate-400">
                  Adicione produtos para montar seu pedido.
                </p>
              ) : (
                cart.map((item) => (
                  <CartItem
                    key={item.productId}
                    item={item}
                    onAdd={() =>
                      addToCart({
                        id: item.productId,
                        name: item.name,
                        price: item.price,
                      })
                    }
                    onDecrease={() => decreaseQuantity(item.productId)}
                    onRemove={() => removeFromCart(item.productId)}
                    onObservationChange={(value) =>
                      updateItemObservation(item.productId, value)
                    }
                  />
                ))
              )}
            </div>

            <div className="mt-6 border-t border-slate-800 pt-5">
              <h3 className="font-bold">Dados do cliente</h3>

              <div className="mt-4 space-y-4">
                <Field
                  label="Nome"
                  name="customerName"
                  value={customer.customerName}
                  onChange={handleCustomerChange}
                  placeholder="Seu nome"
                />

                <Field
                  label="Telefone"
                  name="customerPhone"
                  value={customer.customerPhone}
                  onChange={handleCustomerChange}
                  placeholder="84999999999"
                />

                <SelectField
                  label="Tipo de pedido"
                  name="deliveryType"
                  value={customer.deliveryType}
                  onChange={handleCustomerChange}
                  options={deliveryOptions}
                />

                {Number(customer.deliveryType) === 1 && (
                  <>
                    <Field
                      label="Endereço"
                      name="customerAddress"
                      value={customer.customerAddress}
                      onChange={handleCustomerChange}
                      placeholder="Rua, número, bairro"
                    />

                    <Field
                      label="Taxa de entrega"
                      name="deliveryFee"
                      type="number"
                      step="0.01"
                      value={customer.deliveryFee}
                      onChange={handleCustomerChange}
                      placeholder="5.00"
                    />
                  </>
                )}

                <SelectField
                  label="Forma de pagamento"
                  name="paymentMethod"
                  value={customer.paymentMethod}
                  onChange={handleCustomerChange}
                  options={paymentOptions}
                />

                <TextArea
                  label="Observação geral"
                  name="observation"
                  value={customer.observation}
                  onChange={handleCustomerChange}
                  placeholder="Ex: troco para 100, sem cebola..."
                />
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-slate-950 p-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>

              <div className="mt-2 flex justify-between text-sm">
                <span className="text-slate-400">Entrega</span>
                <span>{formatCurrency(deliveryFee)}</span>
              </div>

              <div className="mt-3 border-t border-slate-800 pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-emerald-400">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={sending || !store?.canReceiveOrders || cart.length === 0}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sending && <Loader2 className="animate-spin" size={18} />}
              {sending ? 'Enviando pedido...' : 'Enviar pedido'}
            </button>
          </form>
        </aside>
      </div>
    </main>
  )
}

function ProductCard({ product, onAdd, disabled }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <div className="flex h-full flex-col sm:flex-row">
        <div className="h-44 w-full shrink-0 bg-slate-950 sm:h-auto sm:w-40">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full min-h-44 w-full items-center justify-center text-slate-500">
              <ShoppingCart />
            </div>
          )}
        </div>

        <div className="flex min-h-[176px] flex-1 flex-col justify-between p-5">
          <div>
            <h3 className="line-clamp-2 text-lg font-bold leading-tight">
              {product.name}
            </h3>

            {product.description && (
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">
                {product.description}
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-3 min-[430px]:flex-row min-[430px]:items-center min-[430px]:justify-between">
            <p className="whitespace-nowrap text-xl font-bold text-emerald-400">
              {formatCurrency(product.price)}
            </p>

            <button
              type="button"
              onClick={onAdd}
              disabled={disabled}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={16} />
              Adicionar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CartItem({
  item,
  onAdd,
  onDecrease,
  onRemove,
  onObservationChange,
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
      <div className="flex justify-between gap-3">
        <div>
          <p className="font-semibold">{item.name}</p>
          <p className="text-sm text-slate-400">
            {formatCurrency(item.price)} cada
          </p>
        </div>

        <button
          type="button"
          onClick={onRemove}
          className="text-red-300 hover:text-red-200"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDecrease}
            className="rounded-lg border border-slate-700 p-2 hover:bg-slate-800"
          >
            <Minus size={16} />
          </button>

          <span className="w-8 text-center font-bold">{item.quantity}</span>

          <button
            type="button"
            onClick={onAdd}
            className="rounded-lg border border-slate-700 p-2 hover:bg-slate-800"
          >
            <Plus size={16} />
          </button>
        </div>

        <p className="font-bold text-emerald-400">
          {formatCurrency(item.price * item.quantity)}
        </p>
      </div>

      <input
        value={item.observation}
        onChange={(event) => onObservationChange(event.target.value)}
        placeholder="Observação do item"
        className="mt-3 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm outline-none placeholder:text-slate-600 focus:border-emerald-400"
      />
    </div>
  )
}

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = 'text',
  step,
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-300">
        {label}
      </span>

      <input
        name={name}
        value={value}
        onChange={onChange}
        type={type}
        step={step}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400"
        required
      />
    </label>
  )
}

function SelectField({ label, name, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-300">
        {label}
      </span>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-400"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function TextArea({ label, name, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-300">
        {label}
      </span>

      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={3}
        className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400"
      />
    </label>
  )
}

function StatusBadge({ active, children }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? 'bg-emerald-500/10 text-emerald-300'
          : 'bg-red-500/10 text-red-300'
      }`}
    >
      {children}
    </span>
  )
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value || 0)
}

function getApiError(err, fallback) {
  const data = err.response?.data

  if (!data) return fallback
  if (typeof data === 'string') return data
  if (data.title) return data.title

  return fallback
}