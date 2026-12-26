package br.com.nexo.email.infraestrutura.persistencia;

import br.com.nexo.email.dominio.modelo.Email;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmailRepository extends JpaRepository<Email, UUID> {

    Optional<Email> findByIdAndEscritorioId(UUID id, String escritorioId);

    @Query("""
        select e from Email e
        where e.escritorioId = :escritorioId
          and (:empresaId is null or e.empresaId = :empresaId)
          and (:contatoId is null or e.contatoId = :contatoId)
          and (:categoria is null or e.categoria = :categoria)
          and (:naoLido = false or e.lido = false)
          and (:arquivado = false or e.arquivado = true)
          and (:busca is null or lower(e.assunto) like lower(concat('%', :busca, '%'))
               or lower(e.corpo) like lower(concat('%', :busca, '%')))
        order by e.criadoEm desc
        """)
    List<Email> buscar(
        @Param("escritorioId") String escritorioId,
        @Param("empresaId") UUID empresaId,
        @Param("contatoId") UUID contatoId,
        @Param("categoria") String categoria,
        @Param("naoLido") boolean naoLido,
        @Param("arquivado") boolean arquivado,
        @Param("busca") String busca
    );
}
