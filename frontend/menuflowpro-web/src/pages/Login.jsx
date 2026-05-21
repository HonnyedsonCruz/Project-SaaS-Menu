import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { LogIn, Loader2 } from 'lucide-react'
import { api } from '../api/api'

export default function Login() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/Auth/login', form)

      const data = response.data

      localStorage.setItem('menuflowpro.token', data.token)
      localStorage.setItem('menuflowpro.userName', data.user.name)
      localStorage.setItem('menuflowpro.storeName', data.store.name)
      localStorage.setItem('menuflowpro.publicUrl', data.store.publicUrl)

      navigate('/dashboard')
    } catch (err) {
      const message =
        err.response?.data ||
        'Não foi possível entrar. Verifique seu e-mail e senha.'

      setError(typeof message === 'string' ? message : 'Erro ao entrar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-md items-center">
        <section className="w-full rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <LogIn size={30} />
          </div>

          <div className="mb-6">
            <h1 className="text-3xl font-bold">Entrar</h1>
            <p className="mt-1 text-sm text-slate-400">
              Acesse o painel da sua loja.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field
              label="E-mail"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="joao@email.com"
            />

            <Field
              label="Senha"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Digite sua senha"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading && <Loader2 className="animate-spin" size={18} />}
              {loading ? 'Entrando...' : 'Entrar no dashboard'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-400">
            Ainda não tem conta?{' '}
            <Link to="/register" className="font-semibold text-emerald-400 hover:text-emerald-300">
              Criar conta grátis
            </Link>
          </p>
        </section>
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
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400"
        required
      />
    </label>
  )
}