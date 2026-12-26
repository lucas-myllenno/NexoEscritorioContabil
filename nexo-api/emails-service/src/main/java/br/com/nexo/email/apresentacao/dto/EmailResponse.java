package br.com.nexo.email.apresentacao.dto;

import br.com.nexo.email.dominio.modelo.Email;
import java.util.UUID;

public record EmailResponse(
    UUID id,
    UUID empresaId,
    UUID contatoId,
    String direcao,
    String origem,
    UUID campanhaId,
    UUID emRespostaA,
    String assunto,
    String corpo,
    String categoria,
    boolean lido,
    boolean arquivado,
    java.time.Instant criadoEm
) {
    public static EmailResponse de(Email email) {
        return new EmailResponse(
            email.getId(), email.getEmpresaId(), email.getContatoId(),
            email.getDirecao().name(), email.getOrigem().name(),
            email.getCampanhaId(), email.getEmRespostaA(),
            email.getAssunto(), email.getCorpo(), email.getCategoria(),
            email.isLido(), email.isArquivado(), email.getCriadoEm()
        );
    }
}
