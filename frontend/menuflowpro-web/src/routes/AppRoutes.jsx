import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Home from '../pages/Home'
import Register from '../pages/Register'
import Login from '../pages/Login'
import Dashboard from '../pages/Dashboard'
import Categories from '../pages/Categories'
import Products from '../pages/Products'
import Orders from '../pages/Orders'
import StoreSettings from '../pages/StoreSettings'
import PublicMenu from '../pages/PublicMenu'

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/categorias" element={<Categories />} />
        <Route path="/dashboard/produtos" element={<Products />} />
        <Route path="/dashboard/pedidos" element={<Orders />} />
        <Route path="/dashboard/loja" element={<StoreSettings />} />

        <Route path="/:slug" element={<PublicMenu />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}