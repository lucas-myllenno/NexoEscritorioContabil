package br.com.nexo.campanha.apresentacao.dto;

import br.com.nexo.campanha.dominio.modelo.CategoriaCampanha;
import br.com.nexo.campanha.dominio.modelo.StatusCampanha;
import java.time.Instant;
import java.util.UUID;

public record CampanhaResponse(
    UUID id,
    String nome,
    CategoriaCampanha categoria,
    String assunto,
    String conteudo,
    StatusCampanha status,
    Instant agendadaPara,
    Instant criadoEm,
    Instant atualizadoEm
) {
}
