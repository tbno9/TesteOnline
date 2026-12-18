import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { api } from '../api.js'

const data = d => new Date(d).toLocaleString('ro-RO')

// doua pagini, acelasi tabel: /istoric (studentul) si /teste/:id/rezultate (profesorul)
export default function Rezultate() {
  const { id } = useParams()
  const [rezultate, setRezultate] = useState(null)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    api(id ? `/teste/${id}/incercari` : '/incercari/mele').then(setRezultate).catch(e => setEroare(e.message))
  }, [id])

  if (eroare) return <p role="alert">{eroare}</p>
  if (!rezultate) return <p>Se încarcă...</p>

  return (
    <section>
      <h1>{id ? 'Rezultatele testului' : 'Istoricul meu'}</h1>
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
