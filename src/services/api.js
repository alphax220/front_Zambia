import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 12000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    // Normalise les erreurs pour que les pages puissent toujours faire .catch()
    const normalized = {
      message:
        error.response?.data?.message ||
        error.message ||
        'Network error',
      status: error.response?.status || 0,
      offline: !error.response,
      original: error,
    }
    return Promise.reject(normalized)
  }
)

export const getProduct = (slug) => api.get(`/products/${slug}`)
export const getProductMockups = (slug, colorId) =>
  api.get(`/products/${slug}/mockups/${colorId}`)
export const getDesigns = (params = {}) => api.get('/designs', { params })
export const getDesignCategories = () => api.get('/designs/categories')

// SAV
export const submitSav = (data) => api.post('/sav', data)

// Admin couleurs
export const getAdminColors = (params = {}) => api.get('/admin/colors', { params })
export const createColor = (data) => api.post('/admin/colors', data)
export const updateColor = (id, data) => api.put(`/admin/colors/${id}`, data)
export const validateColor = (id) => api.post(`/admin/colors/${id}/validate`)
export const unvalidateColor = (id) => api.post(`/admin/colors/${id}/unvalidate`)
export const deleteColor = (id) => api.delete(`/admin/colors/${id}`)

// Print on Demand
export const getPodRecommendations = (params = {}) =>
  api.get('/pod/recommendations', { params })
export const togglePodFavorite = (data) => api.post('/pod/favorites', data)

// Publication réseaux sociaux
export const getSocialChannels = () => api.get('/social/channels')
export const publishToSocial = (data) => api.post('/social/publish', data)
export const getPublishHistory = () => api.get('/social/history')

export default api
