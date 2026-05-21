import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Store, Loader2 } from 'lucide-react'
import { api } from '../api/api'

export default function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    storeName: '',
    whatsappNumber: '',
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
      const response = await api.post('/Auth/register', form)

      const data = response.data

      localStorage.setItem('menuflowpro.token', data.token)
      localStorage.setItem('menuflowpro.userName', data.user.name)
      localStorage.setItem('menuflowpro.storeName', data.store.name)
      localStorage.setItem('menuflowpro.publicUrl', data.store.publicUrl)

      navigate('/dashboard')
    } catch (err) {
      const message =
        err.response?.data ||
        'Não foi possível criar sua conta. Tente novamente.'

      setError(typeof message === 'string' ? message : 'Erro ao cadastrar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl items-center gap-10 md:grid-cols-2">
        <section>
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <Store size={30} />
          </div>

          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Comece grátis por 7 dias
          </h1>

          <p className="mt-5 max-w-xl text-lg text-slate-300">
            Crie sua conta, cadastre sua loja e receba um link público para divulgar seu cardápio.
          </p>

          <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <p className="font-semibold text-emerald-400">
              O que acontece após o cadastro?
            </p>

            <ul className="mt-4 space-y-3 text-slate-300">
              <li>• Sua loja é criada automaticamente</li>
              <li>• Você recebe um link único do cardápio</li>
              <li>• Seu teste grátis de 7 dias começa na hora</li>
            </ul>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Criar conta</h2>
            <p className="mt-1 text-sm text-slate-400">
              Preencha os dados para iniciar.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field
              label="Nome do responsável"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="João Silva"
            />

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
              placeholder="Digite uma senha"
            />

            <Field
              label="Nome da loja"
              name="storeName"
              value={form.storeName}
              onChange={handleChange}
              placeholder="João Burguer"
            />

            <Field
              label="WhatsApp da loja"
              name="whatsappNumber"
              value={form.whatsappNumber}
              onChange={handleChange}
              placeholder="84999999999"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading && <Loader2 className="animate-spin" size={18} />}
              {loading ? 'Criando conta...' : 'Criar minha loja grátis'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-400">
            Já tem conta?{' '}
            <Link to="/login" className="font-semibold text-emerald-400 hover:text-emerald-300">
            Entrar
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