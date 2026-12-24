package br.com.nexo.cliente.infraestrutura.persistencia;

import br.com.nexo.cliente.dominio.modelo.CategoriaContato;
import br.com.nexo.cliente.dominio.modelo.Contato;
import br.com.nexo.cliente.dominio.modelo.StatusContato;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ContatoRepository extends JpaRepository<Contato, UUID> {

    List<Contato> findByEmpresaIdOrderByNomeAsc(UUID empresaId);

    Optional<Contato> findByIdAndEmpresaEscritorioId(UUID id, String escritorioId);

    boolean existsByEmpresaIdAndEmailIgnoreCase(UUID empresaId, String email);

    boolean existsByEmpresaIdAndEmailIgnoreCaseAndIdNot(UUID empresaId, String email, UUID id);

    long countByEmpresaId(UUID empresaId);

    @Query("""
            select c from Contato c
            where c.empresa.escritorioId = :escritorioId
              and (:empresaId is null or c.empresa.id = :empresaId)
              and (:categoria is null or c.categoria = :categoria)
              and (:status is null or c.status = :status)
              and (:busca is null or lower(c.nome) like lower(concat('%', :busca, '%'))
                   or lower(c.email) like lower(concat('%', :busca, '%'))
                   or lower(c.empresa.razaoSocial) like lower(concat('%', :busca, '%')))
            order by c.nome asc
            """)
    List<Contato> buscar(
            @Param("escritorioId") String escritorioId,
            @Param("empresaId") UUID empresaId,
            @Param("categoria") CategoriaContato categoria,
            @Param("status") StatusContato status,
            @Param("busca") String busca
    );
}
