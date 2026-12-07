package br.com.wherearemythings.repository;

import br.com.wherearemythings.entity.LocalOcorrencia;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LocalOcorrenciaRepository extends JpaRepository<LocalOcorrencia, Long> {
    Optional<LocalOcorrencia> findByNomeIgnoreCase(String nome);

    List<LocalOcorrencia> findByAtivoTrueOrderByNomeAsc();
}
