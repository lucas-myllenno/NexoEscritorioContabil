package br.com.nexo.campanha.infraestrutura.persistencia;

import br.com.nexo.campanha.dominio.modelo.Campanha;
import br.com.nexo.campanha.dominio.modelo.StatusCampanha;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CampanhaRepository extends JpaRepository<Campanha, UUID> {

    Optional<Campanha> findByIdAndEscritorioId(UUID id, String escritorioId);

    @Query("""
        select c from Campanha c
        where c.escritorioId = :escritorioId
          and (:status is null or c.status = :status)
          and (:busca is null or lower(c.nome) like lower(concat('%', :busca, '%'))
               or lower(c.assunto) like lower(concat('%', :busca, '%')))
        order by c.criadoEm desc
        """)
    List<Campanha> buscar(
        @Param("escritorioId") String escritorioId,
        @Param("status") StatusCampanha status,
        @Param("busca") String busca
    );
}
