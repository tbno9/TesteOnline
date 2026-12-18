import { useEffect, useState } from 'react'
import { api } from '../api.js'

const data = d => new Date(d).toLocaleString('ro-RO')

export default function Istoric() {
  const [rezultate, setRezultate] = useState(null)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    api('/incercari/mele').then(setRezultate).catch(e => setEroare(e.message))
  }, []) // [] = o singura data, la deschiderea paginii

  if (eroare) return <p role="alert">{eroare}</p>
  if (!rezultate) return <p>Se încarcă...</p>

  return (
    <section>
      <h1>Istoricul meu</h1>
      {rezultate.length === 0 ? <p>Nu ai rezolvat încă niciun test.</p> : (
        <table>
          <thead>
            <tr><th>Test</th><th>Început</th><th>Terminat</th><th>Scor</th></tr>
          </thead>
          <tbody>
            {rezultate.map(r => (
              <tr key={r.incercareId}>
                <td>{r.testTitlu}</td>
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
