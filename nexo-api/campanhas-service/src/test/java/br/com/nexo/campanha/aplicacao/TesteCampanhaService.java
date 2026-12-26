package br.com.nexo.campanha.aplicacao;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.nexo.campanha.dominio.excecao.RegraNegocioException;
import br.com.nexo.campanha.dominio.modelo.Campanha;
import br.com.nexo.campanha.dominio.modelo.CategoriaCampanha;
import br.com.nexo.campanha.dominio.modelo.StatusCampanha;
import br.com.nexo.campanha.infraestrutura.clientes.ClienteContatoClient;
import br.com.nexo.campanha.infraestrutura.clientes.ClienteContatoClient.ContatoResumo;
import br.com.nexo.campanha.infraestrutura.fila.FilaEmailPublisher;
import br.com.nexo.campanha.infraestrutura.fila.ProgressoCampanhas;
import br.com.nexo.campanha.infraestrutura.mensageria.EventoDominioPublisher;
import br.com.nexo.campanha.infraestrutura.persistencia.CampanhaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TesteCampanhaService {

    @Mock CampanhaRepository campanhas;
    @Mock EventoDominioPublisher eventos;
    @Mock FilaEmailPublisher fila;
    @Mock ProgressoCampanhas progresso;
    @Mock ClienteContatoClient clientes;

    private CampanhaService service;

    @BeforeEach
    void setUp() {
        service = new CampanhaService(campanhas, eventos, fila, progresso, clientes);
    }

    private DadosCampanha dadosValidos() {
        return new DadosCampanha("Campanha Teste", CategoriaCampanha.FINANCEIRO,
            "Assunto teste", "Conteúdo", null, null);
    }

    @Test
    void criarRejeitaDadosInvalidos() {
        DadosCampanha dados = new DadosCampanha(" ", null, "", null, null, null);
        assertThrows(RegraNegocioException.class, () -> service.criar("tenant", dados));
        verify(campanhas, never()).save(any());
    }

    @Test
    void criarSalvaCampanhaComoRascunho() {
        when(campanhas.save(any(Campanha.class))).thenAnswer(inv -> {
            Campanha campanha = inv.getArgument(0);
            org.springframework.test.util.ReflectionTestUtils.setField(campanha, "id", UUID.randomUUID());
            return campanha;
        });
        Campanha criada = service.criar("tenant", dadosValidos());
        assertEquals(StatusCampanha.RASCUNHO, criada.getStatus());
        verify(eventos).publicar(org.mockito.ArgumentMatchers.eq("campanha.criada"),
            org.mockito.ArgumentMatchers.eq("tenant"), any(), any());
    }

    @Test
    void enviarRejeitaCampanhaConcluida() {
        Campanha campanha = new Campanha("tenant", "Teste", CategoriaCampanha.DONO, "Assunto");
        campanha.setStatus(StatusCampanha.CONCLUIDA);
        when(campanhas.findByIdAndEscritorioId(campanha.getId(), "tenant"))
            .thenReturn(Optional.of(campanha));
        UUID id = campanha.getId();
        assertThrows(RegraNegocioException.class, () -> service.enviar("tenant", id));
        verify(fila, never()).enfileirar(any());
    }

    @Test
    void enviarEnfileiraApenasContatosAtivos() {
        Campanha campanha = new Campanha("tenant", "Teste", CategoriaCampanha.FINANCEIRO, "Assunto");
        UUID id = campanha.getId();
        when(campanhas.findByIdAndEscritorioId(id, "tenant")).thenReturn(Optional.of(campanha));
        when(campanhas.save(any(Campanha.class))).thenAnswer(inv -> inv.getArgument(0));
        when(clientes.buscarContatos("tenant", CategoriaCampanha.FINANCEIRO)).thenReturn(List.of(
            new ContatoResumo(UUID.randomUUID().toString(), UUID.randomUUID().toString(),
                "Empresa A", "Ana", "ana@a.com", "FINANCEIRO", "ATIVO"),
            new ContatoResumo(UUID.randomUUID().toString(), UUID.randomUUID().toString(),
                "Empresa B", "Bia", "bia@b.com", "FINANCEIRO", "AGUARDANDO")
        ));

        ResultadoEnvio resultado = service.enviar("tenant", id);

        assertEquals(1, resultado.totalDestinatarios());
        assertEquals(1, resultado.ignorados());
        verify(fila).enfileirar(any(FilaEmailPublisher.JobEnvioEmail.class));
        verify(progresso).iniciar(id, resultado.jobId(), 1, 1);
    }

    @Test
    void enviarRejeitaQuandoNaoHaContatosAtivos() {
        Campanha campanha = new Campanha("tenant", "Teste", CategoriaCampanha.DONO, "Assunto");
        UUID id = campanha.getId();
        when(campanhas.findByIdAndEscritorioId(id, "tenant")).thenReturn(Optional.of(campanha));
        when(clientes.buscarContatos("tenant", CategoriaCampanha.DONO)).thenReturn(List.of(
            new ContatoResumo(UUID.randomUUID().toString(), UUID.randomUUID().toString(),
                "Empresa A", "Ana", "ana@a.com", "DONO", "INATIVO")
        ));
        assertThrows(RegraNegocioException.class, () -> service.enviar("tenant", id));
        verify(fila, never()).enfileirar(any());
    }
}
