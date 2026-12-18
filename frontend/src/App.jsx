import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router'
import Login from './pages/Login.jsx'
import ListaTeste from './pages/ListaTeste.jsx'
import Rezolvare from './pages/Rezolvare.jsx'
import Istoric from './pages/Istoric.jsx'

function utilizatorSalvat() {
  const u = localStorage.getItem('utilizator')
  return u ? JSON.parse(u) : null
}

export default function App() {
  const [utilizator, setUtilizator] = useState(utilizatorSalvat)

  function iesire() {
    localStorage.clear()
    setUtilizator(null)
  }

  // nelogat: orice adresa arata login-ul; dupa login, ramai pe adresa ceruta
  if (!utilizator) return <main><Login onLogin={setUtilizator} /></main>

  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Teste</Link>
        {utilizator.rol === 'STUDENT' && <Link to="/istoric">Istoricul meu</Link>}
        <span>{utilizator.email} ({utilizator.rol})</span>
        <button onClick={iesire}>Ieșire</button>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<ListaTeste utilizator={utilizator} />} />
          <Route path="/incercari/:id" element={<Rezolvare />} />
          <Route path="/istoric" element={<Istoric />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
