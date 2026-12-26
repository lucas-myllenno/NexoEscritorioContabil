package br.com.nexo.documento.aplicacao;

import br.com.nexo.documento.dominio.modelo.Documento;
import br.com.nexo.documento.dominio.modelo.StatusDocumento;
import br.com.nexo.documento.dominio.modelo.TipoDocumento;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record DocumentoResumo(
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
    public static DocumentoResumo de(Documento d, String responsavelNome, String responsavelCategoria) {
        return new DocumentoResumo(
            d.getId(), d.getEmpresaId(), d.getResponsavelId(),
            responsavelNome, responsavelCategoria,
            d.getNome(), d.getTipo(), d.getVencimento(), d.getStatus(),
            d.getProgresso(), d.getObservacao(), d.getTamanhoKb(),
            d.getConcluidoEm(), d.getCriadoEm(), d.getAtualizadoEm()
        );
    }
}
