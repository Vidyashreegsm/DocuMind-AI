import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  timeout: 60000,
})

export const checkHealth = async () => {
  const response = await api.get('/health')
  return response.data
}

export const getDocuments = async () => {
  const response = await api.get('/api/v1/documents')
  return response.data
}

export const uploadDocument = async (file) => {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post('/api/v1/documents/upload', formData)
  return response.data
}

export const searchDocuments = async (query, topK = 5) => {
  const response = await api.post('/api/v1/search/', {
    query,
    top_k: topK,
  })
  return response.data
}

export default api