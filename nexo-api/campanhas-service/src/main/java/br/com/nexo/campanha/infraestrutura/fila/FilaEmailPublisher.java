package br.com.nexo.campanha.infraestrutura.fila;

import br.com.nexo.campanha.dominio.modelo.Campanha;
import java.util.UUID;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class FilaEmailPublisher {

    public static final String FILA_EMAIL_SEND = "email.send";

    private final RabbitTemplate rabbitTemplate;

    public FilaEmailPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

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

    public void enfileirar(JobEnvioEmail job) {
        rabbitTemplate.convertAndSend(FILA_EMAIL_SEND, job);
    }

    public static JobEnvioEmail de(UUID jobId, Campanha campanha, ContatoDestino contato) {
        return new JobEnvioEmail(
            jobId,
            campanha.getId(),
            campanha.getEscritorioId(),
            contato.id(),
            contato.nome(),
            contato.email(),
            contato.empresaId(),
            contato.empresaNome(),
            campanha.getAssunto(),
            campanha.getConteudo()
        );
    }

    public record ContatoDestino(
        UUID id,
        String nome,
        String email,
        String categoria,
        String status,
        String empresaId,
        String empresaNome
    ) {
    }
}
