import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { api, asculta } from '../api.js'

const data = d => new Date(d).toLocaleString('ro-RO')

// doua pagini, acelasi tabel: /istoric (studentul) si /teste/:id/rezultate (profesorul)
export default function Rezultate() {
  const { id } = useParams()
  const [rezultate, setRezultate] = useState(null)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    api(id ? `/teste/${id}/incercari` : '/incercari/mele').then(setRezultate).catch(e => setEroare(e.message))
  }, [id])

  const [faraLive, setFaraLive] = useState(false)

  useEffect(() => {
    if (!id) return // istoricul studentului nu are nevoie de live
    const oprire = new AbortController()
    asculta(`/teste/${id}/incercari/live`,
      // randul nou apare primul; daca studentul era deja in tabel ("în lucru"), randul vechi e inlocuit
      r => setRezultate(lista => [r, ...(lista ?? []).filter(x => x.incercareId !== r.incercareId)]),
      oprire.signal)
      .catch(e => e.name !== 'AbortError' && setFaraLive(true))
    return () => oprire.abort() // iesirea din pagina inchide conexiunea
  }, [id])

  if (eroare) return <p role="alert">{eroare}</p>
  if (!rezultate) return <p>Se încarcă...</p>

  return (
    <section>
      <h1>{id ? 'Rezultatele testului' : 'Istoricul meu'}</h1>
      {faraLive && <p role="alert">Actualizarea automată nu merge; reîncarcă pagina.</p>}
      {rezultate.length === 0
        ? <p>{id ? 'Niciun student nu a rezolvat încă testul.' : 'Nu ai rezolvat încă niciun test.'}</p>
        : (
          <table>
            <thead>
              <tr><th>{id ? 'Student' : 'Test'}</th><th>Început</th><th>Terminat</th><th>Scor</th></tr>
            </thead>
            <tbody>
              {rezultate.map(r => (
                <tr key={r.incercareId}>
                  <td>{id ? r.studentNume : r.testTitlu}</td>
                  <td>{data(r.inceputaLa)}</td>
                  <td>{r.terminataLa ? data(r.terminataLa) : 'în lucru'}</td>
                  <td>{r.scor === null ? '-' : `${r.scor} / ${r.punctajMaxim}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
    </section>
  )
}
