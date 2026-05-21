import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Loader2,
  ShoppingBag,
  Phone,
  MapPin,
  CreditCard,
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { api } from '../api/api'

const orderStatusOptions = [
  { value: 1, label: 'Pendente' },
  { value: 2, label: 'Aceito' },
  { value: 3, label: 'Preparando' },
  { value: 4, label: 'Saiu para entrega' },
  { value: 5, label: 'Finalizado' },
  { value: 6, label: 'Cancelado' },
]

const statusMap = {
  Pending: 'Pendente',
  Accepted: 'Aceito',
  Preparing: 'Preparando',
  OutForDelivery: 'Saiu para entrega',
  Finished: 'Finalizado',
  Canceled: 'Cancelado',
}

const paymentMap = {
  Cash: 'Dinheiro',
  Pix: 'Pix',
  CreditCard: 'Cartão de crédito',
  DebitCard: 'Cartão de débito',
}

const deliveryMap = {
  Delivery: 'Entrega',
  Pickup: 'Retirada',
}

export default function Orders() {
  const navigate = useNavigate()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    loadOrders()
  }, [])

  async function loadOrders() {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/Orders')
      setOrders(response.data)
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
        return
      }

      setError('Não foi possível carregar os pedidos.')
    } finally {
      setLoading(false)
    }
  }

  async function handleStatusChange(orderId, statusValue) {
    try {
      setUpdatingId(orderId)
      setError('')

      await api.put(`/Orders/${orderId}/status`, {
        status: Number(statusValue),
      })

      await loadOrders()
    } catch (err) {
      setError(getApiError(err, 'Não foi possível atualizar o status do pedido.'))
    } finally {
      setUpdatingId(null)
    }
  }

  const pendingOrders = orders.filter((order) => order.status === 'Pending').length

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-8 text-white">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
            >
              <ArrowLeft size={18} />
              Voltar ao dashboard
            </Link>

            <h1 className="mt-4 text-3xl font-bold">Pedidos</h1>
            <p className="mt-1 text-slate-400">
              Acompanhe e atualize os pedidos recebidos pelo cardápio.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 px-5 py-4">
            <p className="text-sm text-slate-400">Pedidos pendentes</p>
            <p className="mt-1 text-2xl font-bold text-emerald-400">
              {pendingOrders}
            </p>
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
            <Loader2 className="animate-spin text-emerald-400" />
            Carregando pedidos...
          </div>
        ) : orders.length === 0 ? (
          <EmptyOrders />
        ) : (
          <section className="space-y-5">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                updating={updatingId === order.id}
                onStatusChange={handleStatusChange}
              />
            ))}
          </section>
        )}
      </div>
    </main>
  )
}

function EmptyOrders() {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
        <ShoppingBag size={34} />
      </div>

      <h2 className="mt-5 text-2xl font-bold">Nenhum pedido ainda</h2>

      <p className="mx-auto mt-2 max-w-md text-slate-400">
        Quando seus clientes fizerem pedidos pelo cardápio público, eles aparecerão aqui.
      </p>
    </div>
  )
}

function OrderCard({ order, updating, onStatusChange }) {
  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 p-5 md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold">{order.customerName}</h2>
            <StatusBadge status={order.status} />
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Pedido #{order.id.slice(0, 8)} • {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-col gap-2 md:items-end">
          <p className="text-sm text-slate-400">Total</p>
          <p className="text-2xl font-bold text-emerald-400">
            {formatCurrency(order.total)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <h3 className="font-bold">Itens do pedido</h3>

          <div className="mt-4 space-y-3">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800 bg-slate-950 p-4"
              >
                <div className="flex justify-between gap-4">
                  <div>
                    <p className="font-semibold">
                      {item.quantity}x {item.productName}
                    </p>

                    {item.observation && (
                      <p className="mt-1 text-sm text-slate-400">
                        Obs: {item.observation}
                      </p>
                    )}
                  </div>

                  <p className="font-bold text-slate-200">
                    {formatCurrency(item.total)}
                  </p>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  Unidade: {formatCurrency(item.unitPrice)}
                </p>
              </div>
            ))}
          </div>

          {order.observation && (
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-sm font-semibold text-slate-300">
                Observação do pedido
              </p>
              <p className="mt-1 text-sm text-slate-400">{order.observation}</p>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <InfoRow icon={<Phone size={18} />} label="Telefone" value={order.customerPhone} />

          <InfoRow
            icon={<Truck size={18} />}
            label="Tipo"
            value={deliveryMap[order.deliveryType] || order.deliveryType}
          />

          {order.customerAddress && (
            <InfoRow
              icon={<MapPin size={18} />}
              label="Endereço"
              value={order.customerAddress}
            />
          )}

          <InfoRow
            icon={<CreditCard size={18} />}
            label="Pagamento"
            value={paymentMap[order.paymentMethod] || order.paymentMethod}
          />

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <p className="text-sm text-slate-400">Resumo financeiro</p>

            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Entrega</span>
                <span>{formatCurrency(order.deliveryFee)}</span>
              </div>

              <div className="border-t border-slate-800 pt-2">
                <div className="flex justify-between text-base font-bold">
                  <span>Total</span>
                  <span className="text-emerald-400">{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-300">
                Alterar status
              </span>

              <div className="flex gap-2">
                <select
                  value={getStatusNumber(order.status)}
                  onChange={(event) => onStatusChange(order.id, event.target.value)}
                  disabled={updating}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-emerald-400 disabled:opacity-60"
                >
                  {orderStatusOptions.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>

                {updating && (
                  <div className="flex items-center px-2 text-emerald-400">
                    <Loader2 className="animate-spin" size={20} />
                  </div>
                )}
              </div>
            </label>
          </div>
        </aside>
      </div>
    </article>
  )
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
      <div className="mt-1 text-emerald-400">{icon}</div>

      <div>
        <p className="text-sm text-slate-400">{label}</p>
        <p className="mt-1 font-medium text-slate-100">{value}</p>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const label = statusMap[status] || status

  const className = {
    Pending: 'bg-yellow-500/10 text-yellow-300',
    Accepted: 'bg-blue-500/10 text-blue-300',
    Preparing: 'bg-purple-500/10 text-purple-300',
    OutForDelivery: 'bg-orange-500/10 text-orange-300',
    Finished: 'bg-emerald-500/10 text-emerald-300',
    Canceled: 'bg-red-500/10 text-red-300',
  }[status] || 'bg-slate-500/10 text-slate-300'

  const Icon = {
    Pending: Clock,
    Accepted: CheckCircle2,
    Preparing: Clock,
    OutForDelivery: Truck,
    Finished: CheckCircle2,
    Canceled: XCircle,
  }[status] || Clock

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${className}`}>
      <Icon size={14} />
      {label}
    </span>
  )
}

function getStatusNumber(status) {
  const map = {
    Pending: 1,
    Accepted: 2,
    Preparing: 3,
    OutForDelivery: 4,
    Finished: 5,
    Canceled: 6,
  }

  return map[status] || 1
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value || 0)
}

function formatDateTime(value) {
  return new Date(value).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

function getApiError(err, fallback) {
  const data = err.response?.data

  if (!data) return fallback
  if (typeof data === 'string') return data
  if (data.title) return data.title

  return fallback
}