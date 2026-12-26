package br.com.nexo.campanha.aplicacao;

import java.time.Instant;
import java.util.UUID;

public record ResultadoEnvio(
    UUID campanhaId,
    UUID jobId,
    int totalDestinatarios,
    int ignorados,
    Instant iniciadoEm
) {
}
