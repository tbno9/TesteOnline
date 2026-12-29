package ro.ubm.paw.testeonline.service;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import ro.ubm.paw.testeonline.model.Intrebare;
import ro.ubm.paw.testeonline.model.Varianta;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;

/** Teste unitare pentru scor: fara Spring, fara baza de date. */
class IncercareServiceTest {

    // o intrebare de 5 puncte cu variantele 1 (corecta), 2 (corecta), 3 (gresita)
    private static Intrebare intrebare() {
        Intrebare i = new Intrebare("Ce e Java?", 5, 1, null);
        i.getVariante().add(varianta(1L, true, i));
        i.getVariante().add(varianta(2L, true, i));
        i.getVariante().add(varianta(3L, false, i));
        return i;
    }

    private static Varianta varianta(Long id, boolean corecta, Intrebare i) {
        Varianta v = new Varianta("varianta " + id, corecta, i);
        ReflectionTestUtils.setField(v, "id", id); // id-ul il pune de obicei baza de date
        return v;
    }

    @Test
    void toateVarianteleCorecteBifate_primestePunctajIntreg() {
        assertEquals(5, IncercareService.calculeazaScor(List.of(intrebare()), Set.of(1L, 2L)));
    }

    @Test
    void oVariantaGresitaInPlus_primeste0() {
        // tot sau nimic: corectele + una gresita = 0
        assertEquals(0, IncercareService.calculeazaScor(List.of(intrebare()), Set.of(1L, 2L, 3L)));
    }

    @Test
    void doarOParteDinCorecte_primeste0() {
        assertEquals(0, IncercareService.calculeazaScor(List.of(intrebare()), Set.of(1L)));
    }
}
