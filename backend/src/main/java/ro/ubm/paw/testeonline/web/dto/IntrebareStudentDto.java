package ro.ubm.paw.testeonline.web.dto;

import ro.ubm.paw.testeonline.model.Intrebare;

import java.util.List;

/** Intrebarea pentru student: variantele NU contin "corecta". */
public record IntrebareStudentDto(Long id, String text, int punctaj, int ordine,
                                  List<VariantaStudentDto> variante) {

    public record VariantaStudentDto(Long id, String text) { }

    public static IntrebareStudentDto from(Intrebare i) {
        return new IntrebareStudentDto(i.getId(), i.getText(), i.getPunctaj(), i.getOrdine(),
                i.getVariante().stream()
                        .map(v -> new VariantaStudentDto(v.getId(), v.getText()))
                        .toList());
    }
}
