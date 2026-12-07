package br.com.wherearemythings.repository;

import br.com.wherearemythings.entity.Registro;
import br.com.wherearemythings.entity.Objeto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RegistroRepository extends JpaRepository<Registro, Long> {

    void deleteByObjeto_Categoria_IdCategoria(Long idCategoria);

    List<Objeto> findDistinctObjetoByLocalOcorrencia_IdLocal(Long idLocal);

    void deleteByObjetoIn(List<Objeto> objetos);

    void deleteByObjeto_IdObjeto(Long idObjeto);
}