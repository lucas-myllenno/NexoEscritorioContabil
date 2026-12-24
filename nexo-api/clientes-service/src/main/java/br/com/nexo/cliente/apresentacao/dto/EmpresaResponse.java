package br.com.nexo.cliente.apresentacao.dto;

import br.com.nexo.cliente.dominio.modelo.StatusEmpresa;

import java.time.Instant;
import java.util.UUID;

public record EmpresaResponse(
        UUID id,
        String cnpj,
        String razaoSocial,
        String nomeFantasia,
        String segmento,
        StatusEmpresa status,
        String cidade,
        String uf,
        Instant criadoEm,
        Instant atualizadoEm
) {
}
