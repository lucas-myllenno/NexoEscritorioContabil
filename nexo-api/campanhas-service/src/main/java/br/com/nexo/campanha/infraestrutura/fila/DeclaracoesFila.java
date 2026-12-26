package br.com.nexo.campanha.infraestrutura.fila;

import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DeclaracoesFila {

    @Bean
    public Queue emailSend() {
        return QueueBuilder.durable(FilaEmailPublisher.FILA_EMAIL_SEND).build();
    }
}
