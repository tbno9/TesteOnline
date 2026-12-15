package ro.ubm.paw.testeonline.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ro.ubm.paw.testeonline.model.Intrebare;

import java.util.List;

public interface IntrebareRepository extends JpaRepository<Intrebare, Long> {

    // intrebarile unui test, in ordine, cu variantele lor (un singur SELECT)
    @EntityGraph(attributePaths = "variante")
    List<Intrebare> findByTestIdOrderByOrdineAsc(Long testId);

    // punctajul maxim al unui test = suma punctajelor intrebarilor (0 daca nu are intrebari)
    @Query("select coalesce(sum(i.punctaj), 0) from Intrebare i where i.test.id = :testId")
    long sumaPunctaj(@Param("testId") Long testId);
}
