package br.com.nexo.documento.aplicacao;

import br.com.nexo.documento.dominio.modelo.Lembrete;
import br.com.nexo.documento.infraestrutura.mensageria.EventoDominioPublisher;
import br.com.nexo.documento.infraestrutura.persistencia.LembreteRepository;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LembreteService {

    private final LembreteRepository lembretes;
    private final EventoDominioPublisher eventos;

    public LembreteService(LembreteRepository lembretes, EventoDominioPublisher eventos) {
        this.lembretes = lembretes;
        this.eventos = eventos;
    }

    @Transactional(readOnly = true)
    public List<Lembrete> listar(String escritorioId) {
        return lembretes.findByEscritorioIdOrderByCriadoEmDesc(escritorioId);
    }

    @Transactional
    public Lembrete criar(String escritorioId, UUID documentoId, String mensagem) {
        Lembrete lembrete = new Lembrete(escritorioId, documentoId,
            mensagem != null && !mensagem.isBlank()
                ? mensagem
                : "Lembrete de documento pendente.");
        lembretes.save(lembrete);
        eventos.publicar("lembrete.criado", escritorioId,
            EventoDominioPublisher.chaveLembrete(lembrete.getId()),
            Map.of("id", lembrete.getId().toString(), "documentoId", documentoId.toString()));
        return lembrete;
    }
}
