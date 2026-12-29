import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../api.js'

export default function ListaTeste({ utilizator }) {
  const [teste, setTeste] = useState([])
  const [cautare, setCautare] = useState('')
  const [eroare, setEroare] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    let anulat = false // raspunsul unei cautari vechi nu trebuie sa-l suprascrie pe cel nou
    api('/teste?cautare=' + encodeURIComponent(cautare))
      .then(t => { if (!anulat) setTeste(t) })
      .catch(e => setEroare(e.message))
    return () => { anulat = true }
  }, [cautare])

  async function incepe(test) {
    try {
      const incercare = await api(`/teste/${test.id}/incercari`, { metoda: 'POST' })
      const sfarsit = Date.now() + incercare.durataMinute * 60_000 // ceasul browserului
      navigate(`/incercari/${incercare.incercareId}`, { state: { incercare, sfarsit } })
    } catch (e) {
      setEroare(e.message)
    }
  }

  return (
    <section>
      <h1>Teste</h1>
      {utilizator.rol === 'PROFESOR' && <Link to="/teste/nou">+ Test nou</Link>}
      <input type="search" placeholder="Caută după titlu" aria-label="Caută după titlu"
             value={cautare} onChange={e => setCautare(e.target.value)} />
      {eroare && <p role="alert">{eroare}</p>}
      <table>
        <thead>
          <tr><th>Titlu</th><th>Domeniu</th><th>Durată</th><th>Autor</th><th></th></tr>
        </thead>
        <tbody>
          {teste.map(t => (
            <tr key={t.id}>
              <td>{t.titlu}</td>
              <td>{t.domeniu}</td>
              <td>{t.durataMinute} min</td>
              <td>{t.autorNume}</td>
              <td>
                {utilizator.rol === 'STUDENT'
                  ? <button onClick={() => incepe(t)}>Începe</button>
                  : <><Link to={`/teste/${t.id}`}>Editează</Link> <Link to={`/teste/${t.id}/rezultate`}>Rezultate</Link></>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {teste.length === 0 && <p>Niciun test.</p>}
    </section>
  )
}
