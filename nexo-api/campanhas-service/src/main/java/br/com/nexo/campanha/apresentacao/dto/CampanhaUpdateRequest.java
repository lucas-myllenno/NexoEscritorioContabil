package br.com.nexo.campanha.apresentacao.dto;

import br.com.nexo.campanha.dominio.modelo.CategoriaCampanha;
import br.com.nexo.campanha.dominio.modelo.StatusCampanha;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public record CampanhaUpdateRequest(
    @NotBlank @Size(max = 160) String nome,
    @NotNull CategoriaCampanha categoria,
    @NotBlank @Size(max = 200) String assunto,
    String conteudo,
    Instant agendadaPara,
    StatusCampanha status
) {
}
