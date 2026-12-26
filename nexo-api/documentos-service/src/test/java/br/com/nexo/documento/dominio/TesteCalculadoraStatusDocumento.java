package br.com.nexo.documento.dominio;

import static org.junit.jupiter.api.Assertions.assertEquals;

import br.com.nexo.documento.dominio.modelo.StatusDocumento;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class TesteCalculadoraStatusDocumento {

    private final LocalDate hoje = LocalDate.of(2026, 1, 15);

    @Test
    void concluidoSempreConcluido() {
        assertEquals(StatusDocumento.CONCLUIDO,
            CalculadoraStatusDocumento.derivar(hoje.minusDays(30), true, hoje));
        assertEquals(StatusDocumento.CONCLUIDO,
            CalculadoraStatusDocumento.derivar(null, true, hoje));
    }

    @Test
    void vencimentoPassadoEVencido() {
        assertEquals(StatusDocumento.VENCIDO,
            CalculadoraStatusDocumento.derivar(hoje.minusDays(1), false, hoje));
    }

    @Test
    void vencimentoHojeEVencendo() {
        assertEquals(StatusDocumento.VENCENDO,
            CalculadoraStatusDocumento.derivar(hoje, false, hoje));
    }

    @Test
    void vencimentoEmAte7DiasEVencendo() {
        assertEquals(StatusDocumento.VENCENDO,
            CalculadoraStatusDocumento.derivar(hoje.plusDays(7), false, hoje));
    }

    @Test
    void vencimentoAlemDe7DiasEPendente() {
        assertEquals(StatusDocumento.PENDENTE,
            CalculadoraStatusDocumento.derivar(hoje.plusDays(8), false, hoje));
        assertEquals(StatusDocumento.PENDENTE,
            CalculadoraStatusDocumento.derivar(null, false, hoje));
    }
}
