package br.com.nexo.cliente.infraestrutura.mensageria;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Component
public class EventoDominioPublisher {

    private static final Logger log = LoggerFactory.getLogger(EventoDominioPublisher.class);

    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final String topico;

    public EventoDominioPublisher(
            KafkaTemplate<String, Object> kafkaTemplate,
            @Value("${nexo.kafka.topico-eventos:nexo.eventos}") String topico
    ) {
        this.kafkaTemplate = kafkaTemplate;
        this.topico = topico;
    }

    public void publicar(String tipoEvento, String escritorioId, String agregado, Map<String, Object> dados) {
        Map<String, Object> evento = Map.of(
                "tipo", tipoEvento,
                "escritorioId", escritorioId,
                "agregado", agregado,
                "ocorridoEm", Instant.now().toString(),
                "dados", dados
        );
        Runnable envio = () -> kafkaTemplate.send(topico, agregado, evento)
                .whenComplete((resultado, erro) -> {
                    if (erro != null) {
                        log.error("Falha ao publicar evento {} para {}", tipoEvento, agregado, erro);
                    }
                });
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    envio.run();
                }
            });
        } else {
            envio.run();
        }
    }

    public static String chaveEmpresa(UUID empresaId) {
        return "empresa:" + empresaId;
    }

    public static String chaveContato(UUID contatoId) {
        return "contato:" + contatoId;
    }
}
