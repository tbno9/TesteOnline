# TesteOnline

Aplicatie web pentru teste grila online.
- **Profesorul** creeaza teste (titlu, domeniu, durata) cu intrebari si variante de raspuns,
  apoi vede rezultatele studentilor **live**, fara refresh (Server-Sent Events).
- **Studentul** rezolva un test in timpul dat. Daca timpul expira, testul se trimite singur.
  Isi vede apoi istoricul cu scorurile.

## Tehnologii
- **Backend:** Spring Boot 4, Spring Data JPA, Spring Security cu JWT, Flyway, Bean Validation, springdoc OpenAPI
- **Frontend:** React 19 + Vite
- **Baza de date:** PostgreSQL 17
- **Teste:** JUnit + MockMvc, rulate in GitHub Actions
- **Rulare:** Docker Compose (PostgreSQL + backend + nginx cu frontend-ul)

## Rulare cu Docker (recomandat)
Trebuie doar Docker Desktop pornit.

1. In folderul proiectului copiezi `.env.example` in `.env` si completezi valorile:
   - `PAROLA_DB`: orice parola pentru baza de date
   - `JWT_SECRET`: orice text de minim 32 de caractere
2. Pornesti aplicatia:
   ```
   docker compose up --build
   ```
3. Deschizi http://localhost:3000

Swagger UI: http://localhost:3000/swagger-ui.html

Oprire: `Ctrl+C` sau `docker compose down` (datele raman; `docker compose down -v` le sterge).


## Conturi de test
| Email | Parola | Rol |
|---|---|---|
| profesor@teste.ro | admin1234 | PROFESOR |
| student@teste.ro | client1234 | STUDENT |

## Teste automate
```
cd backend
./mvnw test
```
Au nevoie de PostgreSQL si de variabilele `PAROLA_DB` si `JWT_SECRET`.
In GitHub Actions ruleaza la fiecare push (`.github/workflows/ci.yml`).

## Documentatie suplimentara
- [docs/securitate.md](docs/securitate.md): cum functioneaza login-ul cu JWT si rolurile
- `backend/teste-api.http`: exemple de cereri pentru API