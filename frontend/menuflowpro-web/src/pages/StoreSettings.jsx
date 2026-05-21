import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Loader2,
  Save,
  Store,
  Copy,
  ExternalLink,
} from 'lucide-react'
import { api } from '../api/api'

export default function StoreSettings() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [copied, setCopied] = useState(false)

  const [form, setForm] = useState({
    name: '',
    whatsappNumber: '',
    logoUrl: '',
    bannerUrl: '',
    description: '',
    isOpen: true,
  })

  const [publicUrl, setPublicUrl] = useState('')
  const [subscription, setSubscription] = useState(null)

  const loadStore = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/Store/me')
      const store = response.data

      setForm({
        name: store.name || '',
        whatsappNumber: store.whatsappNumber || '',
        logoUrl: store.logoUrl || '',
        bannerUrl: store.bannerUrl || '',
        description: store.description || '',
        isOpen: store.isOpen,
      })

      setPublicUrl(store.publicUrl)
      setSubscription(store.subscription)
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
        return
      }

      setError('Não foi possível carregar os dados da loja.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    loadStore()
  }, [loadStore])

  function handleChange(event) {
    const { name, value, type, checked } = event.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.name.trim()) {
      setError('O nome da loja é obrigatório.')
      return
    }

    if (!form.whatsappNumber.trim()) {
      setError('O WhatsApp da loja é obrigatório.')
      return
    }

    try {
      setSaving(true)

      const response = await api.put('/Store/me', {
        name: form.name,
        whatsappNumber: form.whatsappNumber,
        logoUrl: form.logoUrl || null,
        bannerUrl: form.bannerUrl || null,
        description: form.description || null,
        isOpen: form.isOpen,
      })

      const store = response.data

      setPublicUrl(store.publicUrl)
      setSubscription(store.subscription)

      localStorage.setItem('menuflowpro.storeName', store.name)
      localStorage.setItem('menuflowpro.publicUrl', store.publicUrl)

      setSuccess('Dados da loja atualizados com sucesso.')
    } catch (err) {
      if (err.response?.status === 402) {
        setError('Seu teste grátis expirou ou sua assinatura está inativa.')
        return
      }

      setError(getApiError(err, 'Não foi possível atualizar os dados da loja.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleCopyLink() {
    if (!publicUrl) return

    await navigator.clipboard.writeText(publicUrl)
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
          Carregando dados da loja...
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-8 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
          >
            <ArrowLeft size={18} />
            Voltar ao dashboard
          </Link>

          <h1 className="mt-4 text-3xl font-bold">Minha loja</h1>
          <p className="mt-1 text-slate-400">
            Edite as informações públicas do seu cardápio.
          </p>
        </header>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-bold">Dados da loja</h2>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  label="Nome da loja"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="João Burguer"
                />

                <Field
                  label="WhatsApp"
                  name="whatsappNumber"
                  value={form.whatsappNumber}
                  onChange={handleChange}
                  placeholder="84999999999"
                />
              </div>

              <Field
                label="Logo URL"
                name="logoUrl"
                value={form.logoUrl}
                onChange={handleChange}
                placeholder="https://exemplo.com/logo.png"
                required={false}
              />

              <Field
                label="Banner URL"
                name="bannerUrl"
                value={form.bannerUrl}
                onChange={handleChange}
                placeholder="https://exemplo.com/banner.png"
                required={false}
              />

              <TextArea
                label="Descrição"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Ex: Hambúrguer artesanal, combos, batatas e bebidas."
              />

              <label className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
                <input
                  type="checkbox"
                  name="isOpen"
                  checked={form.isOpen}
                  onChange={handleChange}
                  className="h-4 w-4"
                />

                <span className="text-sm font-medium text-slate-300">
                  Loja aberta para receber pedidos
                </span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-70 md:w-auto"
              >
                {saving ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <Save size={18} />
                )}
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </form>
          </section>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                <Store size={30} />
              </div>

              <h2 className="mt-4 text-xl font-bold">Link do cardápio</h2>

              <p className="mt-2 text-sm text-slate-400">
                Compartilhe este link no WhatsApp, Instagram ou bio da sua loja.
              </p>

              <div className="mt-4 rounded-xl bg-slate-950 p-4">
                <p className="break-all text-sm font-medium text-emerald-400">
                  {publicUrl}
                </p>
              </div>

              <div className="mt-4 grid gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  <Copy size={18} />
                  {copied ? 'Copiado!' : 'Copiar link'}
                </button>

                {publicUrl && (
                  <a
                    href={publicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-3 font-semibold text-slate-200 transition hover:bg-slate-700"
                  >
                    <ExternalLink size={18} />
                    Abrir cardápio
                  </a>
                )}
              </div>
            </section>

            {subscription && (
              <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <h2 className="text-xl font-bold">Assinatura</h2>

                <div className="mt-4 space-y-3 text-sm">
                  <Info label="Status" value={subscription.status} />
                  <Info label="Dias restantes" value={subscription.remainingDays} />
                  <Info
                    label="Fim do teste"
                    value={new Date(subscription.trialEndDate).toLocaleDateString(
                      'pt-BR',
                    )}
                  />
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>
    </main>
  )
}

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = true,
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
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400"
      />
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
        rows={4}
        className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400"
      />
    </label>
  )
}

function Info({ label, value }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-800 pb-3 last:border-b-0 last:pb-0">
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold text-slate-100">{value}</span>
    </div>
  )
}

function getApiError(err, fallback) {
  const data = err.response?.data

  if (!data) return fallback
  if (typeof data === 'string') return data
  if (data.title) return data.title

  return fallback
}