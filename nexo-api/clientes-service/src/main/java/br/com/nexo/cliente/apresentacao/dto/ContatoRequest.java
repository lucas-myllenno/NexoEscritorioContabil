package br.com.nexo.cliente.apresentacao.dto;

import br.com.nexo.cliente.aplicacao.DadosContato;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record ContatoRequest(
        @NotNull UUID empresaId,
        @Valid @NotNull DadosContato contato
) {
}
