package br.com.nexo.documento.dominio;

import br.com.nexo.documento.dominio.modelo.StatusDocumento;
import java.time.LocalDate;

public final class CalculadoraStatusDocumento {

    public static final int DIAS_VENCENDO = 7;

    private CalculadoraStatusDocumento() {
    }

    public static StatusDocumento derivar(LocalDate vencimento, boolean concluido, LocalDate hoje) {
        if (concluido) {
            return StatusDocumento.CONCLUIDO;
        }
        if (vencimento == null) {
            return StatusDocumento.PENDENTE;
        }
        if (vencimento.isBefore(hoje)) {
            return StatusDocumento.VENCIDO;
        }
        if (!vencimento.isAfter(hoje.plusDays(DIAS_VENCENDO))) {
            return StatusDocumento.VENCENDO;
        }
        return StatusDocumento.PENDENTE;
    }
}
