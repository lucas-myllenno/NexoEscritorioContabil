package br.com.nexo.email.apresentacao.dto;

import br.com.nexo.email.aplicacao.DadosEmail;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record EmailRequest(
    @NotNull UUID empresaId,
    @Valid @NotNull DadosEmail email
) {
}
