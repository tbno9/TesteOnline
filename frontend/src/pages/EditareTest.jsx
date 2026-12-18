import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { api } from '../api.js'

const testGol = { titlu: '', descriere: '', domeniu: '', durataMinute: 30 }
const intrebareGoala = () => ({
  text: '', punctaj: 1,
  variante: [{ text: '', corecta: true }, { text: '', corecta: false }],
})

export default function EditareTest() {
  const { id } = useParams() // lipseste la /teste/nou
  const navigate = useNavigate()
  const [test, setTest] = useState(null) // testul salvat, cu intrebarile lui
  const [campuri, setCampuri] = useState(testGol)
  const [intrebare, setIntrebare] = useState(intrebareGoala)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    if (!id) return
    api(`/teste/${id}`)
      .then(t => {
        setTest(t)
        setCampuri({ titlu: t.titlu, descriere: t.descriere ?? '', domeniu: t.domeniu, durataMinute: t.durataMinute })
      })
      .catch(e => setEroare(e.message))
  }, [id])

  // ruleaza o cerere si afiseaza eroarea serverului daca apare
  async function executa(actiune) {
    setEroare(null)
    try {
      await actiune()
    } catch (e) {
      setEroare(e.message)
    }
  }

  function salveazaTest(e) {
    e.preventDefault()
    executa(async () => {
      const corp = { ...campuri, durataMinute: Number(campuri.durataMinute) }
      const salvat = await api(id ? `/teste/${id}` : '/teste', { metoda: id ? 'PUT' : 'POST', corp })
      setTest(salvat)
      if (!id) navigate(`/teste/${salvat.id}`, { replace: true }) // dupa creare, trecem la editare
    })
  }

  function adaugaIntrebare(e) {
    e.preventDefault()
    executa(async () => {
      const noua = await api(`/teste/${id}/intrebari`,
        { metoda: 'POST', corp: { ...intrebare, punctaj: Number(intrebare.punctaj) } })
      setTest(t => ({ ...t, intrebari: [...t.intrebari, noua] }))
      setIntrebare(intrebareGoala())
    })
  }

  function stergeIntrebare(intrebareId) {
    executa(async () => {
      await api(`/intrebari/${intrebareId}`, { metoda: 'DELETE' })
      setTest(t => ({ ...t, intrebari: t.intrebari.filter(i => i.id !== intrebareId) }))
    })
  }

  function stergeTest() {
    if (!confirm('Ștergi testul cu toate întrebările?')) return
    executa(async () => {
      await api(`/teste/${id}`, { metoda: 'DELETE' })
      navigate('/')
    })
  }

  const schimbaCamp = (camp, valoare) => setCampuri(c => ({ ...c, [camp]: valoare }))
  const schimbaVarianta = (index, modificare) => setIntrebare(q => ({
    ...q, variante: q.variante.map((v, i) => (i === index ? { ...v, ...modificare } : v)),
  }))
  const adaugaVarianta = () => setIntrebare(q => ({ ...q, variante: [...q.variante, { text: '', corecta: false }] }))
  const stergeVarianta = index => setIntrebare(q => ({ ...q, variante: q.variante.filter((_, i) => i !== index) }))

  if (id && !test && !eroare) return <p>Se încarcă...</p>

  return (
    <section>
      <h1>{id ? 'Editare test' : 'Test nou'}</h1>
      {eroare && <p role="alert">{eroare}</p>}

      <form onSubmit={salveazaTest}>
        <label>Titlu
          <input value={campuri.titlu} onChange={e => schimbaCamp('titlu', e.target.value)} required maxLength={150} />
        </label>
        <label>Descriere
          <textarea value={campuri.descriere} onChange={e => schimbaCamp('descriere', e.target.value)} maxLength={1000} />
        </label>
        <label>Domeniu
          <input value={campuri.domeniu} onChange={e => schimbaCamp('domeniu', e.target.value)} required maxLength={100} />
        </label>
        <label>Durată (minute)
          <input type="number" min="1" value={campuri.durataMinute}
                 onChange={e => schimbaCamp('durataMinute', e.target.value)} required />
        </label>
        <button>{id ? 'Salvează' : 'Creează'}</button>
      </form>

      {test && (
        <>
          <h2>Întrebări</h2>
          {test.intrebari.length === 0 && <p>Testul nu are încă întrebări.</p>}
          <ol>
            {test.intrebari.map(i => (
              <li key={i.id}>
                {i.text} ({i.punctaj} p)
                <ul>
                  {i.variante.map(v => <li key={v.id}>{v.text}{v.corecta && ' — corectă'}</li>)}
                </ul>
                <button onClick={() => stergeIntrebare(i.id)}>Șterge întrebarea</button>
              </li>
            ))}
          </ol>

          <h2>Întrebare nouă</h2>
          <form onSubmit={adaugaIntrebare}>
            <label>Text
              <textarea value={intrebare.text} required maxLength={1000}
                        onChange={e => setIntrebare(q => ({ ...q, text: e.target.value }))} />
            </label>
            <label>Punctaj
              <input type="number" min="1" value={intrebare.punctaj} required
                     onChange={e => setIntrebare(q => ({ ...q, punctaj: e.target.value }))} />
            </label>
            {intrebare.variante.map((v, index) => (
              <div key={index}>
                <input aria-label={`Varianta ${index + 1}`} placeholder={`Varianta ${index + 1}`}
                       value={v.text} required maxLength={500}
                       onChange={e => schimbaVarianta(index, { text: e.target.value })} />
                <label>
                  <input type="checkbox" checked={v.corecta}
                         onChange={e => schimbaVarianta(index, { corecta: e.target.checked })} /> corectă
                </label>
                <button type="button" onClick={() => stergeVarianta(index)}
                        disabled={intrebare.variante.length <= 2}>Elimină</button>
              </div>
            ))}
            <button type="button" onClick={adaugaVarianta}>+ Variantă</button>
            <button>Adaugă întrebarea</button>
          </form>

          <button onClick={stergeTest}>Șterge testul</button>
        </>
      )}
    </section>
  )
}
