package ro.ubm.paw.testeonline.service;

import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import ro.ubm.paw.testeonline.web.dto.RezultatDto;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

/** Conexiunile SSE deschise de profesori: le trimite pe loc rezultatele noi. */
@Component
public class RezultateLive {

    // testId -> conexiunile profesorilor care se uita la rezultatele acelui test
    private final Map<Long, List<SseEmitter>> abonati = new ConcurrentHashMap<>();

    public SseEmitter aboneaza(Long testId) {
        SseEmitter emitter = new SseEmitter(0L); // 0 = fara timeout; ramane deschis cat sta profesorul pe pagina
        List<SseEmitter> lista = abonati.computeIfAbsent(testId, id -> new CopyOnWriteArrayList<>());
        lista.add(emitter);
        emitter.onCompletion(() -> lista.remove(emitter));
        emitter.onError(e -> lista.remove(emitter));
        return emitter;
    }

    // shortcut: lista e in memorie, merge doar cu un singur server backend; la mai multe ar trebui un broker (ex. Redis)
    public void anunta(RezultatDto rezultat) {
        List<SseEmitter> lista = abonati.getOrDefault(rezultat.testId(), List.of());
        for (SseEmitter emitter : lista) {
            try {
                emitter.send(rezultat); // ajunge la browser ca "data:{json}"
            } catch (IOException e) {
                lista.remove(emitter); // profesorul a inchis pagina
            }
        }
    }
}
