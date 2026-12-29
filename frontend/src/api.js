// Trimite o cerere la backend: pune tokenul, transforma JSON-ul si erorile ProblemDetail.
export async function api(cale, { metoda = 'GET', corp } = {}) {
  const token = localStorage.getItem('token')
  const raspuns = await fetch('/api' + cale, {
    method: metoda,
    headers: {
      ...(corp !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: 'Bearer ' + token }),
    },
    body: corp === undefined ? undefined : JSON.stringify(corp),
  })

  // token expirat sau invalid: iesim din cont, pagina se reincarca pe ecranul de login
  if (raspuns.status === 401 && token) {
    localStorage.clear()
    window.location.reload()
  }
  if (!raspuns.ok) {
    const problema = await raspuns.json().catch(() => null) // corpul poate lipsi
    throw new Error(problema?.detail ?? `Eroare ${raspuns.status}`)
  }
  return raspuns.status === 204 ? null : raspuns.json()
}

// Flux SSE cu token: EventSource nu poate trimite header-ul Authorization, asa ca citim fetch-ul pe bucati.
export async function asculta(cale, peMesaj, semnal) {
  const raspuns = await fetch('/api' + cale, {
    headers: { Authorization: 'Bearer ' + localStorage.getItem('token') },
    signal: semnal,
  })
  if (!raspuns.ok) throw new Error(`Eroare ${raspuns.status}`)
  const cititor = raspuns.body.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ''
  for (;;) {
    const { value, done } = await cititor.read()
    if (done) return
    const mesaje = (rest + value).split('\n\n') // un mesaj SSE se termina cu un rand gol
    rest = mesaje.pop() // ultima bucata poate fi incompleta
    for (const m of mesaje) {
      const date = m.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5)).join('\n')
      if (date) peMesaj(JSON.parse(date))
    }
  }
}
