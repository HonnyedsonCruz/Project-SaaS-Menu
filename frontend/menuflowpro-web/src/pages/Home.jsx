import { Link } from 'react-router-dom'
import { Store, ArrowRight, CheckCircle2 } from 'lucide-react'

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
          <Store size={34} />
        </div>

        <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
          Cardápio digital profissional para pequenos negócios
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-slate-300">
          Crie sua loja, cadastre produtos, receba pedidos e compartilhe seu cardápio online em poucos minutos.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            Começar grátis por 7 dias
            <ArrowRight size={20} />
          </Link>

            <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:bg-slate-900"
            >
            Entrar
            </Link>
        </div>

        <div id="beneficios" className="mt-12 grid w-full gap-4 md:grid-cols-3">
          <Benefit text="Link único para cada lojista" />
          <Benefit text="Pedidos separados por loja" />
          <Benefit text="Teste grátis automático de 7 dias" />
        </div>
      </section>
    </main>
  )
}

function Benefit({ text }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-left">
      <CheckCircle2 className="mb-3 text-emerald-400" />
      <p className="font-medium text-slate-100">{text}</p>
    </div>
  )
}