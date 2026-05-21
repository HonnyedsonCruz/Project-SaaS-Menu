import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
} from 'lucide-react'
import { api } from '../api/api'

export default function Categories() {
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [form, setForm] = useState({
    name: '',
    sortOrder: 0,
    isActive: true,
  })

  const [editForm, setEditForm] = useState({
    name: '',
    sortOrder: 0,
    isActive: true,
  })

  useEffect(() => {
    loadCategories()
  }, [])

  async function loadCategories() {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/Categories')
      setCategories(response.data)
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
        return
      }

      setError('Não foi possível carregar as categorias.')
    } finally {
      setLoading(false)
    }
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function handleEditChange(event) {
    const { name, value, type, checked } = event.target

    setEditForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleCreate(event) {
    event.preventDefault()

    if (!form.name.trim()) {
      setError('Digite o nome da categoria.')
      return
    }

    try {
      setSaving(true)
      setError('')

      await api.post('/Categories', {
        name: form.name,
        sortOrder: Number(form.sortOrder),
        isActive: form.isActive,
      })

      setForm({
        name: '',
        sortOrder: 0,
        isActive: true,
      })

      await loadCategories()
    } catch (err) {
      if (err.response?.status === 402) {
        setError('Seu teste grátis expirou ou sua assinatura está inativa.')
        return
      }

      setError(getApiError(err, 'Não foi possível criar a categoria.'))
    } finally {
      setSaving(false)
    }
  }

  function startEdit(category) {
    setEditingId(category.id)
    setEditForm({
      name: category.name,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setEditForm({
      name: '',
      sortOrder: 0,
      isActive: true,
    })
  }

  async function handleUpdate(id) {
    if (!editForm.name.trim()) {
      setError('Digite o nome da categoria.')
      return
    }

    try {
      setSaving(true)
      setError('')

      await api.put(`/Categories/${id}`, {
        name: editForm.name,
        sortOrder: Number(editForm.sortOrder),
        isActive: editForm.isActive,
      })

      cancelEdit()
      await loadCategories()
    } catch (err) {
      if (err.response?.status === 402) {
        setError('Seu teste grátis expirou ou sua assinatura está inativa.')
        return
      }

      setError(getApiError(err, 'Não foi possível atualizar a categoria.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm('Tem certeza que deseja excluir esta categoria?')

    if (!confirmed) return

    try {
      setSaving(true)
      setError('')

      await api.delete(`/Categories/${id}`)
      await loadCategories()
    } catch (err) {
      if (err.response?.status === 402) {
        setError('Seu teste grátis expirou ou sua assinatura está inativa.')
        return
      }

      setError(getApiError(err, 'Não foi possível excluir a categoria.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-8 text-white">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
            >
              <ArrowLeft size={18} />
              Voltar ao dashboard
            </Link>

            <h1 className="mt-4 text-3xl font-bold">Categorias</h1>
            <p className="mt-1 text-slate-400">
              Organize os produtos do seu cardápio.
            </p>
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-bold">Nova categoria</h2>

          <form onSubmit={handleCreate} className="mt-5 grid gap-4 md:grid-cols-[1fr_140px_160px_auto] md:items-end">
            <Field
              label="Nome"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ex: Hambúrgueres"
            />

            <Field
              label="Ordem"
              name="sortOrder"
              type="number"
              value={form.sortOrder}
              onChange={handleChange}
              placeholder="1"
            />

            <label className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <span className="text-sm font-medium text-slate-300">
                Ativa
              </span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-70"
            >
              {saving ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
              Criar
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 p-6">
            <h2 className="text-xl font-bold">Categorias cadastradas</h2>
          </div>

          {loading ? (
            <div className="flex items-center gap-3 p-6 text-slate-400">
              <Loader2 className="animate-spin text-emerald-400" />
              Carregando...
            </div>
          ) : categories.length === 0 ? (
            <div className="p-6 text-slate-400">
              Nenhuma categoria cadastrada ainda.
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {categories.map((category) => (
                <div key={category.id} className="p-5">
                  {editingId === category.id ? (
                    <div className="grid gap-4 md:grid-cols-[1fr_120px_140px_auto] md:items-end">
                      <Field
                        label="Nome"
                        name="name"
                        value={editForm.name}
                        onChange={handleEditChange}
                      />

                      <Field
                        label="Ordem"
                        name="sortOrder"
                        type="number"
                        value={editForm.sortOrder}
                        onChange={handleEditChange}
                      />

                      <label className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
                        <input
                          type="checkbox"
                          name="isActive"
                          checked={editForm.isActive}
                          onChange={handleEditChange}
                          className="h-4 w-4"
                        />
                        <span className="text-sm font-medium text-slate-300">
                          Ativa
                        </span>
                      </label>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdate(category.id)}
                          disabled={saving}
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-70"
                        >
                          <Save size={17} />
                        </button>

                        <button
                          onClick={cancelEdit}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 font-semibold text-slate-200 hover:bg-slate-800"
                        >
                          <X size={17} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-bold">{category.name}</h3>

                          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                            Ordem {category.sortOrder}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              category.isActive
                                ? 'bg-emerald-500/10 text-emerald-300'
                                : 'bg-red-500/10 text-red-300'
                            }`}
                          >
                            {category.isActive ? 'Ativa' : 'Inativa'}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          Criada em {new Date(category.createdAt).toLocaleDateString('pt-BR')}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(category)}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                        >
                          <Pencil size={16} />
                          Editar
                        </button>

                        <button
                          onClick={() => handleDelete(category.id)}
                          className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 size={16} />
                          Excluir
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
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

function getApiError(err, fallback) {
  const data = err.response?.data

  if (!data) return fallback
  if (typeof data === 'string') return data
  if (data.title) return data.title

  return fallback
}