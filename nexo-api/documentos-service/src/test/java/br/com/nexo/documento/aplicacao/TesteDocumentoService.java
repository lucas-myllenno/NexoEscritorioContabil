package br.com.nexo.documento.aplicacao;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.nexo.documento.dominio.excecao.RegraNegocioException;
import br.com.nexo.documento.dominio.modelo.Documento;
import br.com.nexo.documento.dominio.modelo.StatusDocumento;
import br.com.nexo.documento.dominio.modelo.TipoDocumento;
import br.com.nexo.documento.infraestrutura.clientes.ClienteContatoClient;
import br.com.nexo.documento.infraestrutura.mensageria.EventoDominioPublisher;
import br.com.nexo.documento.infraestrutura.persistencia.DocumentoRepository;
import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class TesteDocumentoService {

    @Mock DocumentoRepository documentos;
    @Mock EventoDominioPublisher eventos;
    @Mock ClienteContatoClient clientes;

    private DocumentoService service;

    @BeforeEach
    void setUp() {
        service = new DocumentoService(documentos, eventos, clientes);
    }

    private DadosDocumento dadosValidos() {
        return new DadosDocumento(UUID.randomUUID(), UUID.randomUUID(), "Guia DAS",
            TipoDocumento.NOTA_FISCAL, LocalDate.now().plusDays(30), null, null, null);
    }

    private Documento persistido() {
        Documento d = new Documento("tenant", UUID.randomUUID(), UUID.randomUUID(), "Doc");
        ReflectionTestUtils.setField(d, "id", UUID.randomUUID());
        return d;
    }

    @Test
    void criarExigeVencimentoParaPendente() {
        DadosDocumento dados = new DadosDocumento(UUID.randomUUID(), UUID.randomUUID(), "Doc",
            null, null, null, null, null);
        assertThrows(RegraNegocioException.class, () -> service.criar("tenant", dados));
        verify(documentos, never()).save(any());
    }

    @Test
    void criarDocumentoVencidoPublicaEvento() {
        when(documentos.save(any(Documento.class))).thenAnswer(inv -> {
            Documento d = inv.getArgument(0);
            ReflectionTestUtils.setField(d, "id", UUID.randomUUID());
            return d;
        });
        DadosDocumento dados = new DadosDocumento(UUID.randomUUID(), UUID.randomUUID(), "Doc",
            TipoDocumento.CONTRATO, LocalDate.now().minusDays(5), null, null, null);
        service.criar("tenant", dados);
        verify(eventos).publicar(org.mockito.ArgumentMatchers.eq("documento.criado"),
            org.mockito.ArgumentMatchers.eq("tenant"), any(), any());
        verify(eventos).publicar(org.mockito.ArgumentMatchers.eq("documento.vencido"),
            org.mockito.ArgumentMatchers.eq("tenant"), any(), any());
    }

    @Test
    void concluirMarcaConcluidoEPublicaEvento() {
        Documento d = persistido();
        d.setVencimento(LocalDate.now().plusDays(10));
        UUID id = d.getId();
        when(documentos.findByIdAndEscritorioId(id, "tenant")).thenReturn(Optional.of(d));
        when(documentos.save(any(Documento.class))).thenAnswer(inv -> inv.getArgument(0));

        service.concluir("tenant", id);

        assertEquals(StatusDocumento.CONCLUIDO, d.getStatus());
        assertEquals(100, d.getProgresso());
        verify(eventos).publicar(org.mockito.ArgumentMatchers.eq("documento.concluido"),
            org.mockito.ArgumentMatchers.eq("tenant"), any(), any());
    }

    @Test
    void atualizarNaoPermiteTrocarEmpresa() {
        Documento d = persistido();
        UUID id = d.getId();
        when(documentos.findByIdAndEscritorioId(id, "tenant")).thenReturn(Optional.of(d));
        DadosDocumento dados = new DadosDocumento(UUID.randomUUID(), UUID.randomUUID(), "Doc",
            null, LocalDate.now().plusDays(10), null, null, null);
        assertThrows(RegraNegocioException.class, () -> service.atualizar("tenant", id, dados));
    }
}
