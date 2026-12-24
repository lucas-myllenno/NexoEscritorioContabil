package br.com.nexo.cliente.apresentacao.dto;

import br.com.nexo.cliente.dominio.modelo.CategoriaContato;
import br.com.nexo.cliente.dominio.modelo.StatusContato;

import java.time.Instant;
import java.util.UUID;

public record ContatoResponse(
        UUID id,
        UUID empresaId,
        String empresaNome,
        String nome,
        String email,
        CategoriaContato categoria,
        StatusContato status,
        Instant criadoEm,
        Instant atualizadoEm
) {
}
