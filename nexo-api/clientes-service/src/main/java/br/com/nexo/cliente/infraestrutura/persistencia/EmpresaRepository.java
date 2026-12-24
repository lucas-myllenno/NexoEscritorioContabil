package br.com.nexo.cliente.infraestrutura.persistencia;

import br.com.nexo.cliente.dominio.modelo.Empresa;
import br.com.nexo.cliente.dominio.modelo.StatusEmpresa;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmpresaRepository extends JpaRepository<Empresa, UUID> {

    Optional<Empresa> findByIdAndEscritorioId(UUID id, String escritorioId);

    boolean existsByCnpjAndEscritorioId(String cnpj, String escritorioId);

    boolean existsByCnpjAndEscritorioIdAndIdNot(String cnpj, String escritorioId, UUID id);

    long countByEscritorioId(String escritorioId);

    @Query("""
            select e from Empresa e
            where e.escritorioId = :escritorioId
              and (:status is null or e.status = :status)
              and (:busca is null or lower(e.razaoSocial) like lower(concat('%', :busca, '%'))
                   or lower(e.nomeFantasia) like lower(concat('%', :busca, '%'))
                   or e.cnpj like concat('%', :busca, '%'))
            order by e.razaoSocial asc
            """)
    List<Empresa> buscar(
            @Param("escritorioId") String escritorioId,
            @Param("status") StatusEmpresa status,
            @Param("busca") String busca
    );
}
