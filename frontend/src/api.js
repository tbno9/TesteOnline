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
