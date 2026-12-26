package br.com.nexo.documento.apresentacao.dto;

import br.com.nexo.documento.dominio.modelo.TipoDocumento;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;

public record DocumentoRequest(
    @NotNull UUID empresaId,
    @NotNull UUID responsavelId,
    @NotBlank @Size(max = 200) String nome,
    TipoDocumento tipo,
    LocalDate vencimento,
    Integer progresso,
    String observacao,
    Integer tamanhoKb
) {
}
