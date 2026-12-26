package br.com.nexo.campanha.apresentacao.dto;

import java.time.Instant;
import java.util.UUID;

public record ProgressoResponse(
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
