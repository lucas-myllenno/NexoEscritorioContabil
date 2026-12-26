package br.com.nexo.campanha.aplicacao;

import br.com.nexo.campanha.dominio.excecao.RecursoNaoEncontradoException;
import br.com.nexo.campanha.dominio.excecao.RegraNegocioException;
import br.com.nexo.campanha.dominio.modelo.Campanha;
import br.com.nexo.campanha.dominio.modelo.StatusCampanha;
import br.com.nexo.campanha.infraestrutura.clientes.ClienteContatoClient;
import br.com.nexo.campanha.infraestrutura.clientes.ClienteContatoClient.ContatoResumo;
import br.com.nexo.campanha.infraestrutura.fila.FilaEmailPublisher;
import br.com.nexo.campanha.infraestrutura.fila.FilaEmailPublisher.ContatoDestino;
import br.com.nexo.campanha.infraestrutura.fila.ProgressoCampanhas;
import br.com.nexo.campanha.infraestrutura.mensageria.EventoDominioPublisher;
import br.com.nexo.campanha.infraestrutura.persistencia.CampanhaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class CampanhaService {

    private final CampanhaRepository campanhas;
    private final EventoDominioPublisher eventos;
    private final FilaEmailPublisher fila;
    private final ProgressoCampanhas progresso;
    private final ClienteContatoClient clientes;

    public CampanhaService(
            CampanhaRepository campanhas,
            EventoDominioPublisher eventos,
            FilaEmailPublisher fila,
            ProgressoCampanhas progresso,
            ClienteContatoClient clientes
    ) {
        this.campanhas = campanhas;
        this.eventos = eventos;
        this.fila = fila;
        this.progresso = progresso;
        this.clientes = clientes;
    }

    @Transactional(readOnly = true)
    public List<Campanha> listar(String escritorioId, StatusCampanha status, String busca) {
        return campanhas.buscar(escritorioId, status, busca);
    }

    @Transactional(readOnly = true)
    public Campanha buscarPorId(String escritorioId, UUID id) {
        return campanhas.findByIdAndEscritorioId(id, escritorioId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Campanha não encontrada."));
    }

    @Transactional
    public Campanha criar(String escritorioId, DadosCampanha dados) {
        validarDados(dados);
        Campanha campanha = new Campanha(escritorioId, dados.nome().trim(), dados.categoria(), dados.assunto().trim());
        campanha.setConteudo(dados.conteudo());
        campanha.setAgendadaPara(dados.agendadaPara());
        if (dados.status() != null) {
            campanha.setStatus(dados.status());
        } else if (dados.agendadaPara() != null && dados.agendadaPara().isAfter(java.time.Instant.now())) {
            campanha.setStatus(StatusCampanha.AGENDADA);
        }
        campanhas.save(campanha);
        eventos.publicar("campanha.criada", escritorioId,
                EventoDominioPublisher.chaveCampanha(campanha.getId()), dadosEvento(campanha));
        return campanha;
    }

    @Transactional
    public Campanha atualizar(String escritorioId, UUID id, DadosCampanha dados) {
        Campanha campanha = buscarPorId(escritorioId, id);
        validarDados(dados);
        if (campanha.getStatus() == StatusCampanha.ENVIANDO || campanha.getStatus() == StatusCampanha.CONCLUIDA) {
            throw new RegraNegocioException("Campanha em envio ou concluída não pode ser editada.");
        }
        campanha.setNome(dados.nome().trim());
        campanha.setCategoria(dados.categoria());
        campanha.setAssunto(dados.assunto().trim());
        campanha.setConteudo(dados.conteudo());
        campanha.setAgendadaPara(dados.agendadaPara());
        if (dados.status() != null) {
            campanha.setStatus(dados.status());
        }
        campanha.atualizar();
        campanhas.save(campanha);
        eventos.publicar("campanha.atualizada", escritorioId,
                EventoDominioPublisher.chaveCampanha(campanha.getId()), dadosEvento(campanha));
        return campanha;
    }

    @Transactional
    public void excluir(String escritorioId, UUID id) {
        Campanha campanha = buscarPorId(escritorioId, id);
        if (campanha.getStatus() == StatusCampanha.ENVIANDO) {
            throw new RegraNegocioException("Campanha em envio não pode ser excluída.");
        }
        campanhas.delete(campanha);
        eventos.publicar("campanha.excluida", escritorioId,
                EventoDominioPublisher.chaveCampanha(campanha.getId()), dadosEvento(campanha));
    }

    @Transactional
    public Campanha duplicar(String escritorioId, UUID id) {
        Campanha original = buscarPorId(escritorioId, id);
        Campanha copia = new Campanha(escritorioId, "Cópia de " + original.getNome(),
                original.getCategoria(), original.getAssunto());
        copia.setConteudo(original.getConteudo());
        campanhas.save(copia);
        eventos.publicar("campanha.duplicada", escritorioId,
                EventoDominioPublisher.chaveCampanha(copia.getId()), dadosEvento(copia));
        return copia;
    }

    @Transactional
    public ResultadoEnvio enviar(String escritorioId, UUID id) {
        Campanha campanha = buscarPorId(escritorioId, id);
        if (campanha.getStatus() == StatusCampanha.CONCLUIDA) {
            throw new RegraNegocioException("Campanha concluída não pode ser reenviada. Duplique-a para criar um novo envio.");
        }
        if (campanha.getStatus() == StatusCampanha.ENVIANDO) {
            throw new RegraNegocioException("Esta campanha já está em envio.");
        }

        List<ContatoResumo> contatos = clientes.buscarContatos(escritorioId, campanha.getCategoria());
        List<ContatoResumo> ativos = contatos.stream().filter(c -> "ATIVO".equals(c.status())).toList();
        int ignorados = contatos.size() - ativos.size();
        if (ativos.isEmpty()) {
            throw new RegraNegocioException("Nenhum contato ativo encontrado para a categoria desta campanha.");
        }

        UUID jobId = UUID.randomUUID();
        campanha.setStatus(StatusCampanha.ENVIANDO);
        campanha.atualizar();
        campanhas.save(campanha);

        progresso.iniciar(campanha.getId(), jobId, ativos.size(), ignorados);
        for (ContatoResumo contato : ativos) {
            fila.enfileirar(FilaEmailPublisher.de(jobId, campanha, paraDestino(contato)));
        }
        progresso.registrarEnfileirados(campanha.getId(), ativos.size());

        eventos.publicar("campanha.envio_iniciado", escritorioId,
                EventoDominioPublisher.chaveCampanha(campanha.getId()),
                Map.of("jobId", jobId.toString(), "totalDestinatarios", ativos.size(), "ignorados", ignorados));
        return new ResultadoEnvio(campanha.getId(), jobId, ativos.size(), ignorados, java.time.Instant.now());
    }

    @Transactional(readOnly = true)
    public ProgressoEnvio progresso(String escritorioId, UUID id) {
        buscarPorId(escritorioId, id);
        return progresso.buscarPorCampanha(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Nenhum envio encontrado para esta campanha."));
    }

    private ContatoDestino paraDestino(ContatoResumo contato) {
        return new ContatoDestino(
                UUID.fromString(contato.id()),
                contato.nome(),
                contato.email(),
                contato.categoria(),
                contato.status(),
                contato.empresaId(),
                contato.empresaNome()
        );
    }

    private void validarDados(DadosCampanha dados) {
        if (dados.nome() == null || dados.nome().isBlank()) {
            throw new RegraNegocioException("Nome da campanha é obrigatório.");
        }
        if (dados.categoria() == null) {
            throw new RegraNegocioException("Categoria de destino é obrigatória.");
        }
        if (dados.assunto() == null || dados.assunto().isBlank()) {
            throw new RegraNegocioException("Assunto é obrigatório.");
        }
    }

    private Map<String, Object> dadosEvento(Campanha campanha) {
        return Map.of(
                "id", campanha.getId().toString(),
                "nome", campanha.getNome(),
                "categoria", campanha.getCategoria().name(),
                "status", campanha.getStatus().name()
        );
    }
}
