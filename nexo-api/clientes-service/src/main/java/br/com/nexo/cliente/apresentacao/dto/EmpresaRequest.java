package br.com.nexo.cliente.apresentacao.dto;

import br.com.nexo.cliente.aplicacao.DadosContato;
import br.com.nexo.cliente.dominio.modelo.StatusEmpresa;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record EmpresaRequest(
        @NotBlank @Size(max = 18) String cnpj,
        @NotBlank @Size(max = 200) String razaoSocial,
        @Size(max = 200) String nomeFantasia,
        @NotBlank @Size(max = 120) String segmento,
        StatusEmpresa status,
        @Size(max = 120) String cidade,
        @Size(max = 2) String uf,
        @NotEmpty @Valid List<DadosContato> contatos
) {
}
