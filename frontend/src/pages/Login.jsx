import { useState } from 'react'
import { api } from '../api.js'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [parola, setParola] = useState('')
  const [eroare, setEroare] = useState(null)

  async function trimite(e) {
    e.preventDefault() // formularul nu mai reincarca pagina
    setEroare(null)
    try {
      const { accessToken } = await api('/auth/login', { metoda: 'POST', corp: { email, parola } })
      localStorage.setItem('token', accessToken)
      const eu = await api('/auth/eu') // aflam rolul din token, prin server
      const utilizator = { email: eu.email, rol: eu.roluri[0] }
      localStorage.setItem('utilizator', JSON.stringify(utilizator))
      onLogin(utilizator)
    } catch (err) {
      setEroare(err.message)
    }
  }

  return (
    <form onSubmit={trimite}>
      <h1>Autentificare</h1>
      <label>Email
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
      </label>
      <label>Parolă
        <input type="password" value={parola} onChange={e => setParola(e.target.value)} required />
      </label>
      {eroare && <p role="alert">{eroare}</p>}
      <button>Intră</button>
    </form>
  )
}
