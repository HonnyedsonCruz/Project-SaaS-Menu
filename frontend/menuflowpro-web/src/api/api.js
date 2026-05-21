import axios from 'axios'

export const api = axios.create({
  baseURL: 'http://localhost:5223/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('menuflowpro.token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})