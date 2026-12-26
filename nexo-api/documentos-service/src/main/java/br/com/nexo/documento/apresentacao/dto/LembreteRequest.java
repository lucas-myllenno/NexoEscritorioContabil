package br.com.nexo.documento.apresentacao.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record LembreteRequest(
    @NotNull UUID documentoId,
    @Size(max = 300) String mensagem
) {
}
