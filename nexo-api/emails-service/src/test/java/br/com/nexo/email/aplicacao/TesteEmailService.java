package br.com.nexo.email.aplicacao;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.nexo.email.dominio.excecao.RegraNegocioException;
import br.com.nexo.email.dominio.modelo.DirecaoEmail;
import br.com.nexo.email.dominio.modelo.Email;
import br.com.nexo.email.dominio.modelo.OrigemEmail;
import br.com.nexo.email.infraestrutura.mensageria.EventoDominioPublisher;
import br.com.nexo.email.infraestrutura.persistencia.EmailRepository;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class TesteEmailService {

    @Mock EmailRepository emails;
    @Mock EventoDominioPublisher eventos;

    private EmailService service;

    @BeforeEach
    void setUp() {
        service = new EmailService(emails, eventos);
    }

    private Email emailPersistido() {
        Email email = new Email("tenant", UUID.randomUUID(), UUID.randomUUID(),
            DirecaoEmail.ENVIADO, "Assunto", "Corpo");
        ReflectionTestUtils.setField(email, "id", UUID.randomUUID());
        return email;
    }

    @Test
    void registrarExigeAssunto() {
        DadosEmail dados = new DadosEmail(UUID.randomUUID(), UUID.randomUUID(), " ", "corpo", null);
        assertThrows(RegraNegocioException.class, () -> service.registrar("tenant", dados));
        verify(emails, never()).save(any());
    }

    @Test
    void responderMantemEmpresaEContato() {
        Email original = emailPersistido();
        when(emails.findByIdAndEscritorioId(original.getId(), "tenant"))
            .thenReturn(Optional.of(original));

        DadosEmail dados = new DadosEmail(UUID.randomUUID(), UUID.randomUUID(), "Re: Assunto", "resp", null);
        assertThrows(RegraNegocioException.class, () -> service.responder("tenant", original.getId(), dados));
    }

    @Test
    void responderVinculaThread() {
        Email original = emailPersistido();
        when(emails.findByIdAndEscritorioId(original.getId(), "tenant"))
            .thenReturn(Optional.of(original));
        when(emails.save(any(Email.class))).thenAnswer(inv -> {
            Email e = inv.getArgument(0);
            ReflectionTestUtils.setField(e, "id", UUID.randomUUID());
            return e;
        });

        DadosEmail dados = new DadosEmail(original.getEmpresaId(), original.getContatoId(),
            "Re: Assunto", "resposta", null);
        Email resposta = service.responder("tenant", original.getId(), dados);

        assertEquals(original.getId(), resposta.getEmRespostaA());
        assertEquals(DirecaoEmail.ENVIADO, resposta.getDirecao());
        verify(eventos).publicar(org.mockito.ArgumentMatchers.eq("email.criado"),
            org.mockito.ArgumentMatchers.eq("tenant"), any(), any());
    }

    @Test
    void registrarEnviadoCampanhaMarcaComoLidoEOrigem() {
        when(emails.save(any(Email.class))).thenAnswer(inv -> {
            Email e = inv.getArgument(0);
            ReflectionTestUtils.setField(e, "id", UUID.randomUUID());
            return e;
        });
        UUID campanhaId = UUID.randomUUID();
        UUID jobId = UUID.randomUUID();

        Email email = service.registrarEnviadoCampanha("tenant", UUID.randomUUID(),
            UUID.randomUUID(), campanhaId, jobId, "Assunto", "Corpo");

        assertEquals(OrigemEmail.CAMPANHA, email.getOrigem());
        assertEquals(campanhaId, email.getCampanhaId());
        assertTrue(email.isLido());
        verify(eventos).publicar(org.mockito.ArgumentMatchers.eq("email.enviado"),
            org.mockito.ArgumentMatchers.eq("tenant"), any(), any());
    }
}
