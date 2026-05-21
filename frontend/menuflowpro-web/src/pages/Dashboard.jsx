import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Store,
  Package,
  Tags,
  ShoppingBag,
  Clock,
  DollarSign,
  Copy,
  LogOut,
  Loader2,
} from 'lucide-react'
import { api } from '../api/api'

export default function Dashboard() {
  const navigate = useNavigate()

  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    async function loadSummary() {
      try {
        const response = await api.get('/Dashboard/summary')
        setSummary(response.data)
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem('menuflowpro.token')
          navigate('/login')
          return
        }

        setError('Não foi possível carregar o dashboard.')
      } finally {
        setLoading(false)
      }
    }

    loadSummary()
  }, [navigate])

  function handleLogout() {
    localStorage.removeItem('menuflowpro.token')
    localStorage.removeItem('menuflowpro.userName')
    localStorage.removeItem('menuflowpro.storeName')
    localStorage.removeItem('menuflowpro.publicUrl')

    navigate('/login')
  }

  async function handleCopyLink() {
    if (!summary?.publicUrl) return

    await navigator.clipboard.writeText(summary.publicUrl)
    setCopied(true)

    setTimeout(() => {
      setCopied(false)
    }, 2000)
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="flex items-center gap-3 text-slate-300">
          <Loader2 className="animate-spin text-emerald-400" />
          Carregando dashboard...
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-red-200">
          {error}
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-medium text-emerald-400">
              MenuFlow Pro
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Dashboard
            </h1>

            <p className="mt-1 text-slate-400">
              Gerencie sua loja, pedidos e cardápio.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-900"
          >
            <LogOut size={18} />
            Sair
          </button>
        </header>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                  <Store />
                </div>

                <div>
                  <h2 className="text-2xl font-bold">{summary.storeName}</h2>
                  <p className="text-sm text-slate-400">
                    /{summary.storeSlug}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-slate-950 p-4">
                <p className="text-sm text-slate-400">Link público do cardápio</p>

                <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-center">
                  <p className="break-all font-medium text-emerald-400">
                    {summary.publicUrl}
                  </p>

                  <button
                    onClick={handleCopyLink}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
                  >
                    <Copy size={16} />
                    {copied ? 'Copiado!' : 'Copiar'}
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">Status da loja</p>

              <div className="mt-3 flex flex-wrap gap-2">
                <Badge active={summary.isOpen}>
                  {summary.isOpen ? 'Aberta' : 'Fechada'}
                </Badge>

                <Badge active={summary.subscriptionStatus === 'Trial' || summary.subscriptionStatus === 'Active'}>
                  {summary.subscriptionStatus}
                </Badge>
              </div>

              <p className="mt-4 text-sm text-slate-400">
                Dias restantes do teste:
              </p>

              <p className="mt-1 text-3xl font-bold text-white">
                {summary.remainingTrialDays}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <MetricCard
            title="Pedidos hoje"
            value={summary.todayOrders}
            icon={<ShoppingBag />}
          />

          <MetricCard
            title="Vendas hoje"
            value={formatCurrency(summary.todayRevenue)}
            icon={<DollarSign />}
          />

          <MetricCard
            title="Pendentes"
            value={summary.pendingOrders}
            icon={<Clock />}
          />

          <MetricCard
            title="Produtos"
            value={summary.totalProducts}
            icon={<Package />}
          />

          <MetricCard
            title="Categorias"
            value={summary.totalCategories}
            icon={<Tags />}
          />
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-4">
            <DashboardShortcut
            title="Categorias"
            description="Organize seu cardápio"
            to="/dashboard/categorias"
            />

            <DashboardShortcut
            title="Produtos"
            description="Cadastre itens e preços"
            to="/dashboard/produtos"
            />

            <DashboardShortcut
            title="Pedidos"
            description="Acompanhe vendas"
            to="/dashboard/pedidos"
            />

            <DashboardShortcut
            title="Minha loja"
            description="Edite dados da loja"
            to="/dashboard/loja"
            />
        </section>
      </div>
    </main>
  )
}

function MetricCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
        {icon}
      </div>

      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  )
}

function DashboardShortcut({ title, description, to }) {
  return (
    <Link
      to={to}
      className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-emerald-500/40 hover:bg-slate-900/80"
    >
      <h3 className="font-bold">{title}</h3>
      <p className="mt-1 text-sm text-slate-400">{description}</p>
    </Link>
  )
}

function Badge({ children, active }) {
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