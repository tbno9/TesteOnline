package ro.ubm.paw.testeonline.web;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import ro.ubm.paw.testeonline.service.IncercareService;
import ro.ubm.paw.testeonline.service.RezultateLive;
import ro.ubm.paw.testeonline.web.dto.*;

import java.util.List;

/** API REST pentru rezolvarea testelor. Toata logica e in IncercareService. */
@RestController
@RequestMapping("/api")
public class IncercareApiController {

    private final IncercareService service;
    private final RezultateLive live;

    public IncercareApiController(IncercareService service, RezultateLive live) {
        this.service = service;
        this.live = live;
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
        RezultatDto rezultat = service.trimite(id, req, jwt.getSubject());
        live.anunta(rezultat); // aici tranzactia e deja salvata in BD, deci anuntam doar scoruri reale
        return rezultat;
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

    // PROFESOR: flux SSE cu rezultatele noi la un test (pagina de rezultate se actualizeaza singura)
    @GetMapping(value = "/teste/{testId}/incercari/live", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter live(@PathVariable Long testId) {
        return live.aboneaza(testId);
    }
}
