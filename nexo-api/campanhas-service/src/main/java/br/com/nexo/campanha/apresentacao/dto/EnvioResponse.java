package br.com.nexo.campanha.apresentacao.dto;

import java.time.Instant;
import java.util.UUID;

public record EnvioResponse(
    UUID campanhaId,
    UUID jobId,
    int totalDestinatarios,
    int ignorados,
    Instant iniciadoEm
) {
}
