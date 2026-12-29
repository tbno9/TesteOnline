package ro.ubm.paw.testeonline.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Teste de integrare: pornesc toata aplicatia (cu baza de date) si trimit cereri HTTP simulate.
 * Niciun test nu scrie in baza de date: login-ul doar citeste, iar celelalte sunt oprite inainte de salvare.
 */
@SpringBootTest
@AutoConfigureMockMvc
class SecuritateApiTest {

    @Autowired
    private MockMvc mvc;

    private static String login(String email, String parola) {
        return """
                {"email": "%s", "parola": "%s"}""".formatted(email, parola);
    }

    @Test
    void loginCuParolaBuna_primesteToken() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(login("profesor@teste.ro", "admin1234")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.tokenType").value("Bearer"));
    }

    @Test
    void loginCuParolaGresita_401ProblemDetail() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(login("profesor@teste.ro", "gresita")))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void faraToken_401() throws Exception {
        mvc.perform(get("/api/teste"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void studentulNuPoateCreaTeste_403() throws Exception {
        // jwt() simuleaza un token valid cu rolul dat, fara login
        mvc.perform(post("/api/teste").contentType(MediaType.APPLICATION_JSON).content("{}")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_STUDENT"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void testFaraTitlu_400Validare() throws Exception {
        // corp invalid: @Valid il respinge inainte sa ajunga in service, deci nu se salveaza nimic
        mvc.perform(post("/api/teste").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"domeniu": "Java", "durataMinute": 10}""")
                        .with(jwt().jwt(j -> j.subject("profesor@teste.ro"))
                                .authorities(new SimpleGrantedAuthority("ROLE_PROFESOR"))))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }
}
