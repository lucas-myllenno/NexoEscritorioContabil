package br.com.nexo.documento.infraestrutura.persistencia;

import br.com.nexo.documento.dominio.modelo.Documento;
import br.com.nexo.documento.dominio.modelo.StatusDocumento;
import br.com.nexo.documento.dominio.modelo.TipoDocumento;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DocumentoRepository extends JpaRepository<Documento, UUID> {

    Optional<Documento> findByIdAndEscritorioId(UUID id, String escritorioId);

    List<Documento> findByEscritorioIdOrderByVencimentoAsc(String escritorioId);

    @Query("""
        select d from Documento d
        where d.escritorioId = :escritorioId
          and (:empresaId is null or d.empresaId = :empresaId)
          and (:tipo is null or d.tipo = :tipo)
          and (:busca is null or lower(d.nome) like lower(concat('%', :busca, '%')))
        order by d.vencimento asc nulls last, d.criadoEm desc
        """)
    List<Documento> buscar(
        @Param("escritorioId") String escritorioId,
        @Param("empresaId") UUID empresaId,
        @Param("tipo") TipoDocumento tipo,
        @Param("busca") String busca
    );

    long countByEscritorioIdAndStatusNot(String escritorioId, StatusDocumento status);
}
