package br.com.nexo.documento.apresentacao.dto;

import br.com.nexo.documento.aplicacao.DocumentoResumo;
import br.com.nexo.documento.dominio.modelo.StatusDocumento;
import br.com.nexo.documento.dominio.modelo.TipoDocumento;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record DocumentoResponse(
    UUID id,
    UUID empresaId,
    UUID responsavelId,
    String responsavelNome,
    String responsavelCategoria,
    String nome,
    TipoDocumento tipo,
    LocalDate vencimento,
    StatusDocumento status,
    int progresso,
    String observacao,
    Integer tamanhoKb,
    Instant concluidoEm,
    Instant criadoEm,
    Instant atualizadoEm
) {
    public static DocumentoResponse de(DocumentoResumo d) {
        return new DocumentoResponse(
            d.id(), d.empresaId(), d.responsavelId(), d.responsavelNome(), d.responsavelCategoria(),
            d.nome(), d.tipo(), d.vencimento(), d.status(), d.progresso(), d.observacao(),
            d.tamanhoKb(), d.concluidoEm(), d.criadoEm(), d.atualizadoEm()
        );
    }
}
