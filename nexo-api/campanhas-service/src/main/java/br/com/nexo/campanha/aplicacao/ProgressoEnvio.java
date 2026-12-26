package br.com.nexo.campanha.aplicacao;

import java.time.Instant;
import java.util.UUID;

public record ProgressoEnvio(
    UUID campanhaId,
    UUID jobId,
    int totalDestinatarios,
    int ignorados,
    int enfileirados,
    int enviados,
    int falhas,
    Instant iniciadoEm,
    Instant concluidoEm
) {
}
