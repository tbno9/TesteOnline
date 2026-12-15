package ro.ubm.paw.testeonline.web.dto;

import java.time.LocalDateTime;
import java.util.List;

/** Raspunsul la "porneste testul": id-ul incercarii + intrebarile de rezolvat. */
public record IncercareStartDto(Long incercareId, String titlu, int durataMinute,
                                LocalDateTime inceputaLa,
                                List<IntrebareStudentDto> intrebari) { }
