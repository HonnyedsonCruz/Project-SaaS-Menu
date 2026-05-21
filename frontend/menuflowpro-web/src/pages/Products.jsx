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
  Package,
} from 'lucide-react'
import { api } from '../api/api'

export default function Products() {
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)

  const emptyForm = {
    categoryId: '',
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    isAvailable: true,
  }

  const [form, setForm] = useState(emptyForm)
  const [editForm, setEditForm] = useState(emptyForm)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      setLoading(true)
      setError('')

      const [productsResponse, categoriesResponse] = await Promise.all([
        api.get('/Products'),
        api.get('/Categories'),
      ])

      setProducts(productsResponse.data)
      setCategories(categoriesResponse.data)
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
        return
      }

      setError('Não foi possível carregar os produtos.')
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
      setError('Digite o nome do produto.')
      return
    }

    if (Number(form.price) < 0 || form.price === '') {
      setError('Digite um preço válido.')
      return
    }

    try {
      setSaving(true)
      setError('')

      await api.post('/Products', {
        categoryId: form.categoryId || null,
        name: form.name,
        description: form.description || null,
        price: Number(form.price),
        imageUrl: form.imageUrl || null,
        isAvailable: form.isAvailable,
      })

      setForm(emptyForm)
      await loadData()
    } catch (err) {
      if (err.response?.status === 402) {
        setError('Seu teste grátis expirou ou sua assinatura está inativa.')
        return
      }

      setError(getApiError(err, 'Não foi possível criar o produto.'))
    } finally {
      setSaving(false)
    }
  }

  function startEdit(product) {
    setEditingId(product.id)

    setEditForm({
      categoryId: product.categoryId || '',
      name: product.name,
      description: product.description || '',
      price: product.price,
      imageUrl: product.imageUrl || '',
      isAvailable: product.isAvailable,
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setEditForm(emptyForm)
  }

  async function handleUpdate(id) {
    if (!editForm.name.trim()) {
      setError('Digite o nome do produto.')
      return
    }

    if (Number(editForm.price) < 0 || editForm.price === '') {
      setError('Digite um preço válido.')
      return
    }

    try {
      setSaving(true)
      setError('')

      await api.put(`/Products/${id}`, {
        categoryId: editForm.categoryId || null,
        name: editForm.name,
        description: editForm.description || null,
        price: Number(editForm.price),
        imageUrl: editForm.imageUrl || null,
        isAvailable: editForm.isAvailable,
      })

      cancelEdit()
      await loadData()
    } catch (err) {
      if (err.response?.status === 402) {
        setError('Seu teste grátis expirou ou sua assinatura está inativa.')
        return
      }

      setError(getApiError(err, 'Não foi possível atualizar o produto.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm('Tem certeza que deseja excluir este produto?')

    if (!confirmed) return

    try {
      setSaving(true)
      setError('')

      await api.delete(`/Products/${id}`)
      await loadData()
    } catch (err) {
      if (err.response?.status === 402) {
        setError('Seu teste grátis expirou ou sua assinatura está inativa.')
        return
      }

      setError(getApiError(err, 'Não foi possível excluir o produto.'))
    } finally {
      setSaving(false)
    }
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

          <h1 className="mt-4 text-3xl font-bold">Produtos</h1>
          <p className="mt-1 text-slate-400">
            Cadastre os itens do cardápio da sua loja.
          </p>
        </header>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-bold">Novo produto</h2>

          <form onSubmit={handleCreate} className="mt-5 grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label="Nome"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Ex: X-Burguer Artesanal"
              />

              <Field
                label="Preço"
                name="price"
                type="number"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="24.90"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Categoria"
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                categories={categories}
              />

              <Field
                label="URL da imagem"
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://exemplo.com/imagem.jpg"
                required={false}
              />
            </div>

            <TextArea
              label="Descrição"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Descreva os ingredientes ou detalhes do produto..."
            />

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <label className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
                <input
                  type="checkbox"
                  name="isAvailable"
                  checked={form.isAvailable}
                  onChange={handleChange}
                  className="h-4 w-4"
                />
                <span className="text-sm font-medium text-slate-300">
                  Produto disponível
                </span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-70"
              >
                {saving ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
                Criar produto
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 p-6">
            <h2 className="text-xl font-bold">Produtos cadastrados</h2>
          </div>

          {loading ? (
            <div className="flex items-center gap-3 p-6 text-slate-400">
              <Loader2 className="animate-spin text-emerald-400" />
              Carregando...
            </div>
          ) : products.length === 0 ? (
            <div className="p-6 text-slate-400">
              Nenhum produto cadastrado ainda.
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {products.map((product) => (
                <div key={product.id} className="p-5">
                  {editingId === product.id ? (
                    <EditProductForm
                      form={editForm}
                      categories={categories}
                      saving={saving}
                      onChange={handleEditChange}
                      onCancel={cancelEdit}
                      onSave={() => handleUpdate(product.id)}
                    />
                  ) : (
                    <ProductCard
                      product={product}
                      onEdit={() => startEdit(product)}
                      onDelete={() => handleDelete(product.id)}
                    />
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

function ProductCard({ product, onEdit, onDelete }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex gap-4">
            {product.imageUrl ? (
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-950">
                <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover object-center"
                />
            </div>
            ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-slate-500">
                <Package />
            </div>
            )}

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold">{product.name}</h3>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                product.isAvailable
                  ? 'bg-emerald-500/10 text-emerald-300'
                  : 'bg-red-500/10 text-red-300'
              }`}
            >
              {product.isAvailable ? 'Disponível' : 'Indisponível'}
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-400">
            {product.categoryName || 'Sem categoria'}
          </p>

          {product.description && (
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              {product.description}
            </p>
          )}

          <p className="mt-2 text-lg font-bold text-emerald-400">
            {formatCurrency(product.price)}
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onEdit}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
        >
          <Pencil size={16} />
          Editar
        </button>

        <button
          onClick={onDelete}
          className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/10"
        >
          <Trash2 size={16} />
          Excluir
        </button>
      </div>
    </div>
  )
}

function EditProductForm({
  form,
  categories,
  saving,
  onChange,
  onCancel,
  onSave,
}) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Field
          label="Nome"
          name="name"
          value={form.name}
          onChange={onChange}
        />

        <Field
          label="Preço"
          name="price"
          type="number"
          step="0.01"
          value={form.price}
          onChange={onChange}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          label="Categoria"
          name="categoryId"
          value={form.categoryId}
          onChange={onChange}
          categories={categories}
        />

        <Field
          label="URL da imagem"
          name="imageUrl"
          value={form.imageUrl}
          onChange={onChange}
          required={false}
        />
      </div>

      <TextArea
        label="Descrição"
        name="description"
        value={form.description}
        onChange={onChange}
      />

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <label className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
          <input
            type="checkbox"
            name="isAvailable"
            checked={form.isAvailable}
            onChange={onChange}
            className="h-4 w-4"
          />
          <span className="text-sm font-medium text-slate-300">
            Produto disponível
          </span>
        </label>

        <div className="flex gap-2">
          <button
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-70"
          >
            <Save size={17} />
            Salvar
          </button>

          <button
            onClick={onCancel}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 font-semibold text-slate-200 hover:bg-slate-800"
          >
            <X size={17} />
            Cancelar
          </button>
        </div>
      </div>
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
        step={step}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400"
      />
    </label>
  )
}

function SelectField({ label, name, value, onChange, categories }) {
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
        <option value="">Sem categoria</option>

        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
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