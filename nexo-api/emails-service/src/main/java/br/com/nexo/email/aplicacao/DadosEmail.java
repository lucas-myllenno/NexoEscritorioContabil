package br.com.nexo.email.aplicacao;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record DadosEmail(
    @NotNull UUID empresaId,
    @NotNull UUID contatoId,
    @NotBlank String assunto,
    String corpo,
    String categoria
) {
}
