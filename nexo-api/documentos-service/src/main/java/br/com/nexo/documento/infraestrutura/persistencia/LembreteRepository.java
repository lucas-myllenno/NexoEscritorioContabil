package br.com.nexo.documento.infraestrutura.persistencia;

import br.com.nexo.documento.dominio.modelo.Lembrete;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LembreteRepository extends JpaRepository<Lembrete, UUID> {

    List<Lembrete> findByEscritorioIdOrderByCriadoEmDesc(String escritorioId);

    List<Lembrete> findByDocumentoId(UUID documentoId);
}
