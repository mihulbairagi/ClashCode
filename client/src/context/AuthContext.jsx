import { createContext, useContext, useEffect, useState } from 'react'
import { api, setAuthToken } from '../api/client.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('cc_token'))
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('cc_user')
    return raw ? JSON.parse(raw) : null
  })

  useEffect(() => {
    setAuthToken(token)
  }, [token])

  function login(newToken, newUser) {
    localStorage.setItem('cc_token', newToken)
    localStorage.setItem('cc_user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }

  function logout() {
    localStorage.removeItem('cc_token')
    localStorage.removeItem('cc_user')
    setToken(null)
    setUser(null)
  }

  async function register(username, email, password) {
    const { data } = await api.post('/auth/register', { username, email, password })
    login(data.token, data.user)
  }

  async function loginWithCredentials(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    login(data.token, data.user)
  }

  return (
    <AuthContext.Provider
      value={{ token, user, login: loginWithCredentials, register, logout, isAuthenticated: !!token }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
