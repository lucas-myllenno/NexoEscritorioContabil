package br.com.nexo.cliente.dominio;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TesteValidadorCnpj {

    @Test
    void aceitaCnpjValidoFormatado() {
        assertTrue(ValidadorCnpj.isValido("11.222.333/0001-81"));
    }

    @Test
    void aceitaCnpjValidoSemMascara() {
        assertTrue(ValidadorCnpj.isValido("11222333000181"));
    }

    @Test
    void rejeitaDigitoVerificadorIncorreto() {
        assertFalse(ValidadorCnpj.isValido("11222333000182"));
    }

    @Test
    void rejeitaCnpjComDigitosRepetidos() {
        assertFalse(ValidadorCnpj.isValido("11111111111111"));
    }

    @Test
    void rejeitaTamanhoInvalidoENulo() {
        assertFalse(ValidadorCnpj.isValido("123"));
        assertFalse(ValidadorCnpj.isValido(null));
    }

    @Test
    void normalizaRemovendoPontuacao() {
        assertEquals("11222333000181", ValidadorCnpj.normalizar("11.222.333/0001-81"));
    }

    @Test
    void reconheceFormatoMascarado() {
        assertTrue(ValidadorCnpj.isFormatado("11.222.333/0001-81"));
        assertFalse(ValidadorCnpj.isFormatado("11222333000181"));
    }
}
