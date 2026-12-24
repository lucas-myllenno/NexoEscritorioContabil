package br.com.nexo.cliente.aplicacao;

import br.com.nexo.cliente.dominio.excecao.RecursoNaoEncontradoException;
import br.com.nexo.cliente.dominio.excecao.RegraNegocioException;
import br.com.nexo.cliente.dominio.modelo.CategoriaContato;
import br.com.nexo.cliente.dominio.modelo.Contato;
import br.com.nexo.cliente.dominio.modelo.Empresa;
import br.com.nexo.cliente.dominio.modelo.StatusContato;
import br.com.nexo.cliente.infraestrutura.mensageria.EventoDominioPublisher;
import br.com.nexo.cliente.infraestrutura.persistencia.ContatoRepository;
import br.com.nexo.cliente.infraestrutura.persistencia.EmpresaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ContatoService {

    private final ContatoRepository contatos;
    private final EmpresaRepository empresas;
    private final EventoDominioPublisher eventos;

    public ContatoService(
            ContatoRepository contatos,
            EmpresaRepository empresas,
            EventoDominioPublisher eventos
    ) {
        this.contatos = contatos;
        this.empresas = empresas;
        this.eventos = eventos;
    }

    @Transactional(readOnly = true)
    public List<Contato> listar(String escritorioId, UUID empresaId, CategoriaContato categoria,
                                StatusContato status, String busca) {
        return contatos.buscar(escritorioId, empresaId, categoria, status, busca);
    }

    @Transactional(readOnly = true)
    public Contato buscarPorId(String escritorioId, UUID id) {
        return contatos.findByIdAndEmpresaEscritorioId(id, escritorioId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Contato não encontrado."));
    }

    @Transactional(readOnly = true)
    public List<Contato> listarPorEmpresa(String escritorioId, UUID empresaId) {
        buscarEmpresa(escritorioId, empresaId);
        return contatos.findByEmpresaIdOrderByNomeAsc(empresaId);
    }

    @Transactional
    public Contato criar(String escritorioId, UUID empresaId, DadosContato dados) {
        Empresa empresa = buscarEmpresa(escritorioId, empresaId);
        Contato contato = montarContato(empresa, dados, null);
        contatos.save(contato);
        eventos.publicar("contato.criado", escritorioId,
                EventoDominioPublisher.chaveContato(contato.getId()), dadosEvento(contato));
        return contato;
    }

    @Transactional
    public Contato criarParaEmpresa(Empresa empresa, DadosContato dados) {
        Contato contato = montarContato(empresa, dados, null);
        contatos.save(contato);
        eventos.publicar("contato.criado", empresa.getEscritorioId(),
                EventoDominioPublisher.chaveContato(contato.getId()), dadosEvento(contato));
        return contato;
    }

    @Transactional
    public Contato atualizar(String escritorioId, UUID id, DadosContato dados) {
        Contato contato = buscarPorId(escritorioId, id);
        Contato atualizado = montarContato(contato.getEmpresa(), dados, id);
        contato.setNome(atualizado.getNome());
        contato.setEmail(atualizado.getEmail());
        contato.setCategoria(atualizado.getCategoria());
        if (dados.status() != null) {
            contato.setStatus(dados.status());
        }
        contato.atualizar();
        contatos.save(contato);
        eventos.publicar("contato.atualizado", escritorioId,
                EventoDominioPublisher.chaveContato(contato.getId()), dadosEvento(contato));
        return contato;
    }

    @Transactional
    public void excluir(String escritorioId, UUID id) {
        Contato contato = buscarPorId(escritorioId, id);
        contatos.delete(contato);
        eventos.publicar("contato.excluido", escritorioId,
                EventoDominioPublisher.chaveContato(contato.getId()), dadosEvento(contato));
    }

    @Transactional
    public Contato reenviarConvite(String escritorioId, UUID id) {
        Contato contato = buscarPorId(escritorioId, id);
        contato.setStatus(StatusContato.AGUARDANDO);
        contato.atualizar();
        contatos.save(contato);
        eventos.publicar("contato.convite_reenviado", escritorioId,
                EventoDominioPublisher.chaveContato(contato.getId()), dadosEvento(contato));
        return contato;
    }

    private Empresa buscarEmpresa(String escritorioId, UUID empresaId) {
        return empresas.findByIdAndEscritorioId(empresaId, escritorioId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empresa não encontrada."));
    }

    private Contato montarContato(Empresa empresa, DadosContato dados, UUID ignorarId) {
        if (dados.nome() == null || dados.nome().isBlank()) {
            throw new RegraNegocioException("Nome do contato é obrigatório.");
        }
        String email = dados.email() == null ? null : dados.email().trim().toLowerCase();
        if (email == null || !email.contains("@")) {
            throw new RegraNegocioException("E-mail do contato é inválido.");
        }
        if (dados.categoria() == null) {
            throw new RegraNegocioException("Categoria do contato é obrigatória.");
        }
        boolean duplicado = ignorarId == null
                ? contatos.existsByEmpresaIdAndEmailIgnoreCase(empresa.getId(), email)
                : contatos.existsByEmpresaIdAndEmailIgnoreCaseAndIdNot(empresa.getId(), email, ignorarId);
        if (duplicado) {
            throw new RegraNegocioException("Já existe um contato com este e-mail nesta empresa.");
        }
        Contato contato = new Contato(empresa, dados.nome().trim(), email, dados.categoria());
        if (dados.status() != null) {
            contato.setStatus(dados.status());
        }
        return contato;
    }

    private Map<String, Object> dadosEvento(Contato contato) {
        return Map.of(
                "id", contato.getId().toString(),
                "empresaId", contato.getEmpresa().getId().toString(),
                "nome", contato.getNome(),
                "email", contato.getEmail(),
                "categoria", contato.getCategoria().name(),
                "status", contato.getStatus().name()
        );
    }
}
