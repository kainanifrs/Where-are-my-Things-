package br.com.wherearemythings.repository;

import br.com.wherearemythings.entity.Objeto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ObjetoRepository extends JpaRepository<Objeto, Long> {

    boolean existsByCategoria_IdCategoria(Long idCategoria);

    void deleteByCategoria_IdCategoria(Long idCategoria);

    Optional<Objeto> findByIdObjetoAndUsuario_IdUsuario(
            Long idObjeto, Long idUsuario
    );

    List<Objeto> findByUsuario_IdUsuario(Long idUsuario);
}