import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { api } from '../api.js'

export default function Rezolvare() {
  const stare = useLocation().state // pus de ListaTeste; ramane si dupa refresh
  const [bifate, setBifate] = useState(new Set())
  const [acum, setAcum] = useState(() => Date.now())
  const [trimitere, setTrimitere] = useState(false)
  const [rezultat, setRezultat] = useState(null)
  const [eroare, setEroare] = useState(null)

  // ceasul: o data pe secunda; se opreste cand iesim din pagina
  useEffect(() => {
    const ceas = setInterval(() => setAcum(Date.now()), 1000)
    return () => clearInterval(ceas)
  }, [])

  const secunde = stare ? Math.max(0, Math.round((stare.sfarsit - acum) / 1000)) : 0

  // useCallback: aceeasi functie intre desenari, cat timp stare si bifate nu se schimba
  const trimite = useCallback(async () => {
    setTrimitere(true)
    setEroare(null)
    try {
      setRezultat(await api(`/incercari/${stare.incercare.incercareId}/trimite`,
        { metoda: 'POST', corp: { variantaIds: [...bifate] } }))
    } catch (e) {
      setEroare(e.message)
      setTrimitere(false)
    }
  }, [stare, bifate])

  // la final de timp trimitem singuri ce e bifat; dupa o eroare nu mai incercam singuri (ar fi o bucla)
  useEffect(() => {
    if (!stare || trimitere || rezultat || eroare) return
    const alarma = setTimeout(trimite, Math.max(0, stare.sfarsit - Date.now()))
    return () => clearTimeout(alarma)
  }, [stare, trimitere, rezultat, eroare, trimite])

  function comuta(id) {
    setBifate(vechi => {
      const nou = new Set(vechi) // copie: starea React nu se modifica pe loc
      if (nou.has(id)) nou.delete(id)
      else nou.add(id)
      return nou
    })
  }

  if (!stare) return <p>Încercarea nu mai e disponibilă. <Link to="/">Înapoi la teste</Link></p>
  const { incercare } = stare

  if (rezultat) {
    return (
      <section>
        <h1>{incercare.titlu}</h1>
        <p>Scor: <strong>{rezultat.scor} / {rezultat.punctajMaxim}</strong></p>
        <Link to="/istoric">Vezi istoricul</Link>
      </section>
    )
  }

  return (
    <section>
      <h1>{incercare.titlu}</h1>
      <p role="timer">Timp rămas: {Math.floor(secunde / 60)}:{String(secunde % 60).padStart(2, '0')}</p>
      {incercare.intrebari.map(i => (
        <fieldset key={i.id}>
          <legend>{i.ordine}. {i.text} ({i.punctaj} p)</legend>
          {i.variante.map(v => (
            <label key={v.id}>
              <input type="checkbox" checked={bifate.has(v.id)}
                     onChange={() => comuta(v.id)} disabled={trimitere} />
              {v.text}
            </label>
          ))}
        </fieldset>
      ))}
      {eroare && <p role="alert">{eroare}</p>}
      <button onClick={trimite} disabled={trimitere}>Trimite</button>
    </section>
  )
}
