package br.com.nexo.documento.aplicacao;

import br.com.nexo.documento.dominio.CalculadoraStatusDocumento;
import br.com.nexo.documento.dominio.excecao.RecursoNaoEncontradoException;
import br.com.nexo.documento.dominio.excecao.RegraNegocioException;
import br.com.nexo.documento.dominio.modelo.Documento;
import br.com.nexo.documento.dominio.modelo.StatusDocumento;
import br.com.nexo.documento.dominio.modelo.TipoDocumento;
import br.com.nexo.documento.infraestrutura.clientes.ClienteContatoClient;
import br.com.nexo.documento.infraestrutura.mensageria.EventoDominioPublisher;
import br.com.nexo.documento.infraestrutura.persistencia.DocumentoRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DocumentoService {

    private final DocumentoRepository documentos;
    private final EventoDominioPublisher eventos;
    private final ClienteContatoClient clientes;

    public DocumentoService(
        DocumentoRepository documentos,
        EventoDominioPublisher eventos,
        ClienteContatoClient clientes
    ) {
        this.documentos = documentos;
        this.eventos = eventos;
        this.clientes = clientes;
    }

    @Transactional(readOnly = true)
    public List<DocumentoResumo> listar(String escritorioId, UUID empresaId, TipoDocumento tipo,
        StatusDocumento status, String busca) {
        Map<UUID, ClienteContatoClient.ContatoResumo> contatos = clientes.buscarContatosPorId(escritorioId);
        LocalDate hoje = LocalDate.now();
        return documentos.buscar(escritorioId, empresaId, tipo, busca).stream()
            .map(d -> comStatusDerivado(d, hoje))
            .filter(d -> status == null || d.getStatus() == status)
            .map(d -> DocumentoResumo.de(d, nomeResponsavel(d, contatos), categoriaResponsavel(d, contatos)))
            .toList();
    }

    @Transactional(readOnly = true)
    public DocumentoResumo buscarPorId(String escritorioId, UUID id) {
        Documento documento = buscar(escritorioId, id);
        Map<UUID, ClienteContatoClient.ContatoResumo> contatos = clientes.buscarContatosPorId(escritorioId);
        Documento comStatus = comStatusDerivado(documento, LocalDate.now());
        return DocumentoResumo.de(comStatus,
            nomeResponsavel(comStatus, contatos), categoriaResponsavel(comStatus, contatos));
    }

    @Transactional
    public Documento criar(String escritorioId, DadosDocumento dados) {
        Documento documento = montar(escritorioId, dados);
        documentos.save(documento);
        StatusDocumento derivado = comStatusDerivado(documento, LocalDate.now()).getStatus();
        eventos.publicar("documento.criado", escritorioId,
            EventoDominioPublisher.chaveDocumento(documento.getId()), dadosEvento(documento, derivado));
        if (derivado == StatusDocumento.VENCIDO) {
            eventos.publicar("documento.vencido", escritorioId,
                EventoDominioPublisher.chaveDocumento(documento.getId()), dadosEvento(documento, derivado));
        }
        return documento;
    }

    @Transactional
    public Documento atualizar(String escritorioId, UUID id, DadosDocumento dados) {
        Documento documento = buscar(escritorioId, id);
        if (!documento.getEmpresaId().equals(dados.empresaId())) {
            throw new RegraNegocioException("Não é possível transferir o documento para outra empresa.");
        }
        StatusDocumento anterior = comStatusDerivado(documento, LocalDate.now()).getStatus();
        aplicarDados(documento, dados);
        documento.atualizar();
        documentos.save(documento);
        StatusDocumento atual = comStatusDerivado(documento, LocalDate.now()).getStatus();
        eventos.publicar("documento.atualizado", escritorioId,
            EventoDominioPublisher.chaveDocumento(documento.getId()), dadosEvento(documento, atual));
        if (anterior != StatusDocumento.VENCIDO && atual == StatusDocumento.VENCIDO) {
            eventos.publicar("documento.vencido", escritorioId,
                EventoDominioPublisher.chaveDocumento(documento.getId()), dadosEvento(documento, atual));
        }
        return documento;
    }

    @Transactional
    public Documento concluir(String escritorioId, UUID id) {
        Documento documento = buscar(escritorioId, id);
        if (documento.getResponsavelId() == null) {
            throw new RegraNegocioException("Não é possível concluir documento sem responsável.");
        }
        documento.concluir();
        documento.atualizar();
        documentos.save(documento);
        eventos.publicar("documento.concluido", escritorioId,
            EventoDominioPublisher.chaveDocumento(documento.getId()), dadosEvento(documento, StatusDocumento.CONCLUIDO));
        return documento;
    }

    @Transactional
    public void excluir(String escritorioId, UUID id) {
        Documento documento = buscar(escritorioId, id);
        documentos.delete(documento);
        eventos.publicar("documento.excluido", escritorioId,
            EventoDominioPublisher.chaveDocumento(documento.getId()), dadosEvento(documento, documento.getStatus()));
    }

    @Transactional(readOnly = true)
    public ResumoMes resumoMes(String escritorioId) {
        LocalDate hoje = LocalDate.now();
        List<Documento> todos = documentos.findByEscritorioIdOrderByVencimentoAsc(escritorioId).stream()
            .map(d -> comStatusDerivado(d, hoje))
            .toList();
        int concluidos = 0, pendentes = 0, vencendo = 0, vencidos = 0;
        for (Documento d : todos) {
            switch (d.getStatus()) {
                case CONCLUIDO -> concluidos++;
                case PENDENTE -> pendentes++;
                case VENCENDO -> vencendo++;
                case VENCIDO -> vencidos++;
            }
        }
        int total = concluidos + pendentes + vencendo + vencidos;
        return new ResumoMes(total, concluidos, pendentes, vencendo, vencidos,
            total == 0 ? 0 : Math.round(concluidos * 100f / total));
    }

    @Transactional(readOnly = true)
    public List<DocumentoResumo> sugerirLembretes(String escritorioId) {
        Map<UUID, ClienteContatoClient.ContatoResumo> contatos = clientes.buscarContatosPorId(escritorioId);
        LocalDate hoje = LocalDate.now();
        return documentos.findByEscritorioIdOrderByVencimentoAsc(escritorioId).stream()
            .map(d -> comStatusDerivado(d, hoje))
            .filter(d -> d.getStatus() == StatusDocumento.VENCIDO || d.getStatus() == StatusDocumento.VENCENDO)
            .sorted((a, b) -> a.getVencimento().compareTo(b.getVencimento()))
            .map(d -> DocumentoResumo.de(d, nomeResponsavel(d, contatos), categoriaResponsavel(d, contatos)))
            .toList();
    }

    private Documento buscar(String escritorioId, UUID id) {
        return documentos.findByIdAndEscritorioId(id, escritorioId)
            .orElseThrow(() -> new RecursoNaoEncontradoException("Documento não encontrado."));
    }

    private Documento montar(String escritorioId, DadosDocumento dados) {
        Documento documento = new Documento(escritorioId, dados.empresaId(), dados.responsavelId(), dados.nome().trim());
        aplicarDados(documento, dados);
        return documento;
    }

    private void aplicarDados(Documento documento, DadosDocumento dados) {
        if (dados.nome() == null || dados.nome().isBlank()) {
            throw new RegraNegocioException("Nome do documento é obrigatório.");
        }
        if (dados.empresaId() == null || dados.responsavelId() == null) {
            throw new RegraNegocioException("Documento deve estar vinculado a uma empresa e a um responsável.");
        }
        if (!documento.isConcluido() && dados.vencimento() == null) {
            throw new RegraNegocioException("Vencimento é obrigatório para documentos pendentes.");
        }
        documento.setNome(dados.nome().trim());
        documento.setResponsavelId(dados.responsavelId());
        if (dados.tipo() != null) {
            documento.setTipo(dados.tipo());
        }
        documento.setVencimento(dados.vencimento());
        if (dados.progresso() != null) {
            if (dados.progresso() < 0 || dados.progresso() > 100) {
                throw new RegraNegocioException("Progresso deve estar entre 0 e 100.");
            }
            documento.setProgresso(dados.progresso());
        }
        documento.setObservacao(dados.observacao());
        documento.setTamanhoKb(dados.tamanhoKb());
        if (!documento.isConcluido()) {
            documento.setStatus(CalculadoraStatusDocumento.derivar(
                dados.vencimento(), false, LocalDate.now()));
        }
    }

    private Documento comStatusDerivado(Documento documento, LocalDate hoje) {
        if (!documento.isConcluido()) {
            documento.setStatus(CalculadoraStatusDocumento.derivar(
                documento.getVencimento(), false, hoje));
        }
        return documento;
    }

    private String nomeResponsavel(Documento d, Map<UUID, ClienteContatoClient.ContatoResumo> contatos) {
        ClienteContatoClient.ContatoResumo c = contatos.get(d.getResponsavelId());
        return c != null ? c.nome() : null;
    }

    private String categoriaResponsavel(Documento d, Map<UUID, ClienteContatoClient.ContatoResumo> contatos) {
        ClienteContatoClient.ContatoResumo c = contatos.get(d.getResponsavelId());
        return c != null ? c.categoria() : null;
    }

    private Map<String, Object> dadosEvento(Documento d, StatusDocumento status) {
        return Map.of(
            "id", d.getId().toString(),
            "empresaId", d.getEmpresaId().toString(),
            "responsavelId", d.getResponsavelId().toString(),
            "nome", d.getNome(),
            "tipo", d.getTipo().name(),
            "vencimento", d.getVencimento() != null ? d.getVencimento().toString() : "",
            "status", status.name()
        );
    }

    public record ResumoMes(
        int total,
        int concluidos,
        int pendentes,
        int vencendo,
        int vencidos,
        int percentualConcluidos
    ) {
    }
}
