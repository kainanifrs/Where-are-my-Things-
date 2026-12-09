
package br.com.wherearemythings.repository;

import br.com.wherearemythings.entity.Registro;
import br.com.wherearemythings.entity.Objeto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RegistroRepository extends JpaRepository<Registro, Long> {

    void deleteByObjeto_Categoria_IdCategoria(Long idCategoria);

    List<Objeto> findDistinctObjetoByLocalOcorrencia_IdLocal(Long idLocal);

    void deleteByObjetoIn(List<Objeto> objetos);

    void deleteByObjeto_IdObjeto(Long idObjeto);

    List<Registro> findByRegistroRelacionado_IdRegistroAndStatus(
            Long idRegistro, String status
    );

    List<Registro> findByTipoRegistroIgnoreCaseAndStatusIgnoreCase(
            String tipoRegistro, String status
    );

    // Busca registros criados por determinado usuário
    List<Registro> findByUsuario_IdUsuario(Long idUsuario);

    // Busca registros associados a uma lista de objetos
    List<Registro> findByObjeto_IdObjetoIn(List<Long> idsObjetos);

    // Desvincula registros que apontam para registros que serão excluídos
    @Modifying
    @Query("""
            UPDATE Registro r
            SET r.registroRelacionado = null
            WHERE r.registroRelacionado.idRegistro IN :idsRegistros
            """)
    void desvincularReferenciasARegistros(
            @Param("idsRegistros") List<Long> idsRegistros
    );

    @Modifying
    @Query("""
            UPDATE Registro r
            SET r.registroRelacionado = null
            WHERE r.objeto.idObjeto = :idObjeto
            """)
    void desvincularRegistrosDoObjeto(@Param("idObjeto") Long idObjeto);
}