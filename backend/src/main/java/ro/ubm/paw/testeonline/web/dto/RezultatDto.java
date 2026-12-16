package ro.ubm.paw.testeonline.web.dto;

import ro.ubm.paw.testeonline.model.Incercare;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** O incercare terminata (sau inca in lucru): pentru istoricul studentului si pentru profesor. */
public record RezultatDto(Long incercareId, Long testId, String testTitlu, String studentNume,
                          LocalDateTime inceputaLa, LocalDateTime terminataLa,
                          BigDecimal scor, int punctajMaxim) {

    public static RezultatDto from(Incercare i, int punctajMaxim) {
        return new RezultatDto(i.getId(), i.getTest().getId(), i.getTest().getTitlu(),
                i.getStudent().getNume(), i.getInceputaLa(), i.getTerminataLa(),
                i.getScor(), punctajMaxim);
    }
}
