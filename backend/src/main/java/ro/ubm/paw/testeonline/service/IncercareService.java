package ro.ubm.paw.testeonline.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ro.ubm.paw.testeonline.model.*;
import ro.ubm.paw.testeonline.repository.*;
import ro.ubm.paw.testeonline.web.dto.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

/** Logica pentru rezolvarea testelor: pornire, trimitere, scor, rezultate. */
@Service
@Transactional
public class IncercareService {

    private static final int TOLERANTA_MINUTE = 1; // pentru intarzieri de retea la trimitere

    private final IncercareRepository incercareRepo;
    private final TestRepository testRepo;
    private final IntrebareRepository intrebareRepo;
    private final UtilizatorRepository utilizatorRepo;

    public IncercareService(IncercareRepository incercareRepo, TestRepository testRepo,
                            IntrebareRepository intrebareRepo, UtilizatorRepository utilizatorRepo) {
        this.incercareRepo = incercareRepo;
        this.testRepo = testRepo;
        this.intrebareRepo = intrebareRepo;
        this.utilizatorRepo = utilizatorRepo;
    }

    public IncercareStartDto porneste(Long testId, String emailStudent) {
        Test test = gasesteTest(testId);
        List<Intrebare> intrebari = intrebareRepo.findByTestIdOrderByOrdineAsc(testId);
        if (intrebari.isEmpty()) {
            throw new CerereInvalidaException("Testul nu are încă întrebări");
        }
        Incercare incercare = incercareRepo.save(new Incercare(test, gasesteUtilizator(emailStudent)));
        return new IncercareStartDto(incercare.getId(), test.getTitlu(), test.getDurataMinute(),
                incercare.getInceputaLa(), intrebari.stream().map(IntrebareStudentDto::from).toList());
    }

    // noRollbackFor: la "timp expirat" inchiderea cu scor 0 trebuie salvata, desi raspundem cu 409
    @Transactional(noRollbackFor = ConflictException.class)
    public RezultatDto trimite(Long incercareId, TrimitereRequest req, String emailStudent) {
        Incercare incercare = incercareRepo.findById(incercareId)
                .filter(i -> i.getStudent().getEmail().equalsIgnoreCase(emailStudent))
                .orElseThrow(() -> new ResursaNegasitaException("Încercarea " + incercareId + " nu există"));
        if (incercare.getTerminataLa() != null) {
            throw new ConflictException("Testul a fost deja trimis");
        }
        LocalDateTime acum = LocalDateTime.now();
        if (inchideDacaExpirata(incercare, acum)) {
            throw new ConflictException("Timpul pentru acest test a expirat; încercarea a fost închisă cu scor 0");
        }

        List<Intrebare> intrebari = intrebareRepo.findByTestIdOrderByOrdineAsc(incercare.getTest().getId());
        Map<Long, Varianta> varianteTest = new HashMap<>();
        intrebari.forEach(i -> i.getVariante().forEach(v -> varianteTest.put(v.getId(), v)));
        if (!varianteTest.keySet().containsAll(req.variantaIds())) {
            throw new CerereInvalidaException("Unele variante trimise nu aparțin acestui test");
        }

        req.variantaIds().forEach(id -> incercare.getRaspunsuri().add(varianteTest.get(id)));
        incercare.setScor(BigDecimal.valueOf(calculeazaScor(intrebari, req.variantaIds())));
        incercare.setTerminataLa(acum);
        int maxim = intrebari.stream().mapToInt(Intrebare::getPunctaj).sum();
        return RezultatDto.from(incercare, maxim);
    }

    // fara readOnly: listarea poate inchide incercarile expirate (vezi rezultate)
    public List<RezultatDto> aleMele(String emailStudent) {
        return rezultate(incercareRepo.findByStudentIdOrderByInceputaLaDesc(
                gasesteUtilizator(emailStudent).getId()));
    }

    public List<RezultatDto> laTest(Long testId) {
        gasesteTest(testId); // 404 daca testul nu exista, nu lista goala
        return rezultate(incercareRepo.findByTestIdOrderByInceputaLaDesc(testId));
    }

    /** Tot sau nimic: punctajul intreg doar daca bifate == exact variantele corecte. */
    static int calculeazaScor(List<Intrebare> intrebari, Set<Long> bifate) {
        int scor = 0;
        for (Intrebare i : intrebari) {
            boolean corect = i.getVariante().stream()
                    .allMatch(v -> v.isCorecta() == bifate.contains(v.getId()));
            if (corect) scor += i.getPunctaj();
        }
        return scor;
    }

    // ---------- ajutatoare ----------

    private List<RezultatDto> rezultate(List<Incercare> incercari) {
        LocalDateTime acum = LocalDateTime.now();
        incercari.forEach(i -> inchideDacaExpirata(i, acum)); // studentul poate sa nu fi trimis niciodata
        Map<Long, Integer> maximPeTest = new HashMap<>(); // un SELECT pe test, nu pe fiecare rand
        return incercari.stream()
                .map(i -> RezultatDto.from(i, maximPeTest.computeIfAbsent(i.getTest().getId(),
                        id -> (int) intrebareRepo.sumaPunctaj(id))))
                .toList();
    }

    /** Incercare neterminata cu timpul expirat -> se inchide cu scor 0. Intoarce true daca a inchis-o. */
    private boolean inchideDacaExpirata(Incercare incercare, LocalDateTime acum) {
        LocalDateTime limita = incercare.getInceputaLa()
                .plusMinutes(incercare.getTest().getDurataMinute() + TOLERANTA_MINUTE);
        if (incercare.getTerminataLa() != null || !acum.isAfter(limita)) {
            return false;
        }
        incercare.setScor(BigDecimal.ZERO);
        incercare.setTerminataLa(limita); // momentul in care a expirat timpul, nu momentul verificarii
        return true;
    }

    private Test gasesteTest(Long id) {
        return testRepo.findById(id)
                .orElseThrow(() -> new ResursaNegasitaException("Testul " + id + " nu există"));
    }

    private Utilizator gasesteUtilizator(String email) {
        return utilizatorRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new CerereInvalidaException("Utilizatorul " + email + " nu există"));
    }
}
