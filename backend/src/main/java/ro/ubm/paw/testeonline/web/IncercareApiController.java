package ro.ubm.paw.testeonline.web;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import ro.ubm.paw.testeonline.service.IncercareService;
import ro.ubm.paw.testeonline.web.dto.*;

import java.util.List;

/** API REST pentru rezolvarea testelor. Toata logica e in IncercareService. */
@RestController
@RequestMapping("/api")
public class IncercareApiController {

    private final IncercareService service;

    public IncercareApiController(IncercareService service) {
        this.service = service;
    }

    // STUDENT: porneste testul, primeste intrebarile fara raspunsuri
    @PostMapping("/teste/{testId}/incercari")
    @ResponseStatus(HttpStatus.CREATED)
    public IncercareStartDto porneste(@PathVariable Long testId, @AuthenticationPrincipal Jwt jwt) {
        return service.porneste(testId, jwt.getSubject());
    }

    // STUDENT: trimite variantele bifate, primeste scorul
    @PostMapping("/incercari/{id}/trimite")
    public RezultatDto trimite(@PathVariable Long id, @Valid @RequestBody TrimitereRequest req,
                               @AuthenticationPrincipal Jwt jwt) {
        return service.trimite(id, req, jwt.getSubject());
    }

    // STUDENT: istoricul propriu
    @GetMapping("/incercari/mele")
    public List<RezultatDto> aleMele(@AuthenticationPrincipal Jwt jwt) {
        return service.aleMele(jwt.getSubject());
    }

    // PROFESOR: rezultatele tuturor studentilor la un test
    @GetMapping("/teste/{testId}/incercari")
    public List<RezultatDto> laTest(@PathVariable Long testId) {
        return service.laTest(testId);
    }
}
