package br.com.nexo.cliente.aplicacao;

import br.com.nexo.cliente.dominio.ValidadorCnpj;
import br.com.nexo.cliente.dominio.excecao.RecursoNaoEncontradoException;
import br.com.nexo.cliente.dominio.excecao.RegraNegocioException;
import br.com.nexo.cliente.dominio.modelo.Empresa;
import br.com.nexo.cliente.dominio.modelo.StatusEmpresa;
import br.com.nexo.cliente.infraestrutura.mensageria.EventoDominioPublisher;
import br.com.nexo.cliente.infraestrutura.persistencia.EmpresaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class EmpresaService {

    private final EmpresaRepository empresas;
    private final ContatoService contatoService;
    private final EventoDominioPublisher eventos;

    public EmpresaService(
            EmpresaRepository empresas,
            ContatoService contatoService,
            EventoDominioPublisher eventos
    ) {
        this.empresas = empresas;
        this.contatoService = contatoService;
        this.eventos = eventos;
    }

    @Transactional(readOnly = true)
    public List<Empresa> listar(String escritorioId, StatusEmpresa status, String busca) {
        return empresas.buscar(escritorioId, status, busca);
    }

    @Transactional(readOnly = true)
    public Empresa buscarPorId(String escritorioId, UUID id) {
        return empresas.findByIdAndEscritorioId(id, escritorioId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empresa não encontrada."));
    }

    @Transactional
    public Empresa criar(String escritorioId, DadosEmpresa dados, List<DadosContato> contatosIniciais) {
        if (contatosIniciais == null || contatosIniciais.isEmpty()) {
            throw new RegraNegocioException("É obrigatório cadastrar pelo menos um contato para a empresa.");
        }
        String cnpj = ValidadorCnpj.normalizar(dados.cnpj());
        validarDados(dados, cnpj);
        if (empresas.existsByCnpjAndEscritorioId(cnpj, escritorioId)) {
            throw new RegraNegocioException("Já existe uma empresa com este CNPJ nesta carteira.");
        }

        Empresa empresa = new Empresa(escritorioId, cnpj, dados.razaoSocial().trim(), dados.segmento().trim());
        aplicarOpcionais(empresa, dados);
        empresas.save(empresa);

        for (DadosContato contato : contatosIniciais) {
            contatoService.criarParaEmpresa(empresa, contato);
        }
        eventos.publicar("empresa.criada", escritorioId,
                EventoDominioPublisher.chaveEmpresa(empresa.getId()), dadosEvento(empresa));
        return empresa;
    }

    @Transactional
    public Empresa atualizar(String escritorioId, UUID id, DadosEmpresa dados) {
        Empresa empresa = buscarPorId(escritorioId, id);
        String cnpj = ValidadorCnpj.normalizar(dados.cnpj());
        validarDados(dados, cnpj);
        if (empresas.existsByCnpjAndEscritorioIdAndIdNot(cnpj, escritorioId, id)) {
            throw new RegraNegocioException("Já existe uma empresa com este CNPJ nesta carteira.");
        }

        empresa.definirCnpj(cnpj);
        empresa.setRazaoSocial(dados.razaoSocial().trim());
        empresa.setSegmento(dados.segmento().trim());
        if (dados.status() != null) {
            empresa.setStatus(dados.status());
        }
        aplicarOpcionais(empresa, dados);
        empresa.atualizar();
        empresas.save(empresa);
        eventos.publicar("empresa.atualizada", escritorioId,
                EventoDominioPublisher.chaveEmpresa(empresa.getId()), dadosEvento(empresa));
        return empresa;
    }

    @Transactional
    public void excluir(String escritorioId, UUID id) {
        Empresa empresa = buscarPorId(escritorioId, id);
        empresas.delete(empresa);
        eventos.publicar("empresa.excluida", escritorioId,
                EventoDominioPublisher.chaveEmpresa(empresa.getId()), dadosEvento(empresa));
    }

    private void validarDados(DadosEmpresa dados, String cnpj) {
        if (cnpj == null || !ValidadorCnpj.isValido(cnpj)) {
            throw new RegraNegocioException("CNPJ inválido. Informe um CNPJ com dígitos verificadores corretos.");
        }
        if (dados.razaoSocial() == null || dados.razaoSocial().isBlank()) {
            throw new RegraNegocioException("Razão social é obrigatória.");
        }
        if (dados.segmento() == null || dados.segmento().isBlank()) {
            throw new RegraNegocioException("Segmento é obrigatório.");
        }
    }

    private void aplicarOpcionais(Empresa empresa, DadosEmpresa dados) {
        empresa.setNomeFantasia(dados.nomeFantasia());
        empresa.setCidade(dados.cidade());
        empresa.setUf(dados.uf());
    }

    private Map<String, Object> dadosEvento(Empresa empresa) {
        return Map.of(
                "id", empresa.getId().toString(),
                "cnpj", empresa.getCnpj(),
                "razaoSocial", empresa.getRazaoSocial(),
                "segmento", empresa.getSegmento(),
                "status", empresa.getStatus().name()
        );
    }

    public record DadosEmpresa(
            String cnpj,
            String razaoSocial,
            String nomeFantasia,
            String segmento,
            StatusEmpresa status,
            String cidade,
            String uf
    ) {
    }
}
