package br.com.nexo.email.infraestrutura.fila;

import java.util.UUID;

public record JobEnvioEmail(
    UUID jobId,
    UUID campanhaId,
    String escritorioId,
    UUID contatoId,
    String nomeContato,
    String email,
    String empresaId,
    String empresaNome,
    String assunto,
    String conteudo
) {
}
