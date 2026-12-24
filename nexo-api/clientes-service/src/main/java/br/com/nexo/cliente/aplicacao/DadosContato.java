package br.com.nexo.cliente.aplicacao;

import br.com.nexo.cliente.dominio.modelo.CategoriaContato;
import br.com.nexo.cliente.dominio.modelo.StatusContato;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record DadosContato(
        @NotBlank String nome,
        @NotBlank @Email String email,
        @NotNull CategoriaContato categoria,
        StatusContato status
) {
}
