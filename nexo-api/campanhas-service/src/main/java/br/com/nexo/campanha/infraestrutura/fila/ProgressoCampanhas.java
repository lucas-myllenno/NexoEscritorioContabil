package br.com.nexo.campanha.infraestrutura.fila;

import br.com.nexo.campanha.aplicacao.ProgressoEnvio;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;

@Component
public class ProgressoCampanhas {

    private record Contadores(
        AtomicInteger enfileirados,
        AtomicInteger enviados,
        AtomicInteger falhas
    ) {
    }

    private record Registro(UUID jobId, UUID campanhaId, ProgressoEnvio inicial, Contadores contadores) {
    }

    private final Map<UUID, Registro> porCampanha = new ConcurrentHashMap<>();
    private final Map<UUID, UUID> campanhaPorJob = new ConcurrentHashMap<>();

    public void iniciar(UUID campanhaId, UUID jobId, int totalDestinatarios, int ignorados) {
        ProgressoEnvio inicial = new ProgressoEnvio(
            campanhaId, jobId, totalDestinatarios, ignorados,
            0, 0, 0, Instant.now(), null
        );
        Registro registro = new Registro(
            jobId, campanhaId, inicial,
            new Contadores(new AtomicInteger(), new AtomicInteger(), new AtomicInteger())
        );
        porCampanha.put(campanhaId, registro);
        campanhaPorJob.put(jobId, campanhaId);
    }

    public void registrarEnfileirados(UUID campanhaId, int quantidade) {
        Registro registro = porCampanha.get(campanhaId);
        if (registro != null) {
            registro.contadores.enfileirados().addAndGet(quantidade);
        }
    }

    public void registrarEnviado(UUID campanhaId) {
        Registro registro = porCampanha.get(campanhaId);
        if (registro != null) {
            registro.contadores.enviados().incrementAndGet();
        }
    }

    public void registrarFalha(UUID campanhaId) {
        Registro registro = porCampanha.get(campanhaId);
        if (registro != null) {
            registro.contadores.falhas().incrementAndGet();
        }
    }

    public void concluir(UUID campanhaId) {
        Registro registro = porCampanha.get(campanhaId);
        if (registro != null) {
            ProgressoEnvio atual = atual(registro);
            ProgressoEnvio concluido = new ProgressoEnvio(
                atual.campanhaId(), atual.jobId(), atual.totalDestinatarios(), atual.ignorados(),
                atual.enfileirados(), atual.enviados(), atual.falhas(),
                atual.iniciadoEm(), Instant.now()
            );
            porCampanha.put(campanhaId,
                new Registro(registro.jobId(), registro.campanhaId(), concluido, registro.contadores()));
        }
    }

    public Optional<ProgressoEnvio> buscarPorCampanha(UUID campanhaId) {
        return Optional.ofNullable(porCampanha.get(campanhaId)).map(this::atual);
    }

    public Optional<ProgressoEnvio> buscarPorJob(UUID jobId) {
        return Optional.ofNullable(campanhaPorJob.get(jobId))
            .flatMap(this::buscarPorCampanha);
    }

    private ProgressoEnvio atual(Registro registro) {
        ProgressoEnvio base = registro.inicial();
        return new ProgressoEnvio(
            base.campanhaId(), registro.jobId(), base.totalDestinatarios(), base.ignorados(),
            registro.contadores.enfileirados().get(),
            registro.contadores.enviados().get(),
            registro.contadores.falhas().get(),
            base.iniciadoEm(), base.concluidoEm()
        );
    }
}
