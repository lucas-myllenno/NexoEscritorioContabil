package br.com.nexo.email.infraestrutura.fila;

import br.com.nexo.email.aplicacao.EmailService;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EnvioEmailConsumer {

    private static final Logger log = LoggerFactory.getLogger(EnvioEmailConsumer.class);

    private final EmailService emailService;

    public EnvioEmailConsumer(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = "email.send")
    public void consumir(JobEnvioEmail job) {
        try {
            enviar(job);
            emailService.registrarEnviadoCampanha(
                job.escritorioId(),
                UUID.fromString(job.empresaId()),
                job.contatoId(),
                job.campanhaId(),
                job.jobId(),
                job.assunto(),
                job.conteudo()
            );
            log.info("E-mail de campanha enviado: campanha={} contato={} destino={}",
                job.campanhaId(), job.contatoId(), job.email());
        } catch (Exception ex) {
            log.error("Falha ao processar job de e-mail {}", job.jobId(), ex);
            throw ex;
        }
    }

    private void enviar(JobEnvioEmail job) {
        // TODO: integrar com Amazon SES / SMTP quando as credenciais estiverem disponíveis.
        // Por ora o envio é apenas registrado no histórico de e-mails.
    }
}
