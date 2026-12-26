package br.com.nexo.documento.apresentacao.dto;

import br.com.nexo.documento.dominio.modelo.Lembrete;
import java.time.Instant;
import java.util.UUID;

public record LembreteResponse(
    UUID id,
    UUID documentoId,
    String mensagem,
    Instant criadoEm
) {
    public static LembreteResponse de(Lembrete l) {
        return new LembreteResponse(l.getId(), l.getDocumentoId(), l.getMensagem(), l.getCriadoEm());
    }
}
