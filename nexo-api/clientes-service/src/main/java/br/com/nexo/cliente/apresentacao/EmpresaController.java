package br.com.nexo.cliente.apresentacao;

import br.com.nexo.cliente.aplicacao.ContatoService;
import br.com.nexo.cliente.aplicacao.EmpresaService;
import br.com.nexo.cliente.aplicacao.EmpresaService.DadosEmpresa;
import br.com.nexo.cliente.apresentacao.dto.ContatoResponse;
import br.com.nexo.cliente.apresentacao.dto.EmpresaRequest;
import br.com.nexo.cliente.apresentacao.dto.EmpresaResponse;
import br.com.nexo.cliente.apresentacao.dto.EmpresaUpdateRequest;
import br.com.nexo.cliente.dominio.modelo.Empresa;
import br.com.nexo.cliente.dominio.modelo.StatusEmpresa;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/empresas")
public class EmpresaController {

    private static final String TENANT_HEADER = "X-Tenant-Id";

    private final EmpresaService service;
    private final ContatoService contatoService;

    public EmpresaController(EmpresaService service, ContatoService contatoService) {
        this.service = service;
        this.contatoService = contatoService;
    }

    @GetMapping
    public List<EmpresaResponse> listar(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @RequestParam(required = false) StatusEmpresa status,
            @RequestParam(required = false) String busca
    ) {
        return service.listar(tenantId, status, busca).stream()
                .map(EmpresaController::paraResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public EmpresaResponse buscar(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @PathVariable UUID id
    ) {
        return paraResponse(service.buscarPorId(tenantId, id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EmpresaResponse criar(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @Valid @RequestBody EmpresaRequest request
    ) {
        DadosEmpresa dados = new DadosEmpresa(
                request.cnpj(), request.razaoSocial(), request.nomeFantasia(),
                request.segmento(), request.status(), request.cidade(), request.uf()
        );
        return paraResponse(service.criar(tenantId, dados, request.contatos()));
    }

    @PutMapping("/{id}")
    public EmpresaResponse atualizar(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @PathVariable UUID id,
            @Valid @RequestBody EmpresaUpdateRequest request
    ) {
        DadosEmpresa dados = new DadosEmpresa(
                request.cnpj(), request.razaoSocial(), request.nomeFantasia(),
                request.segmento(), request.status(), request.cidade(), request.uf()
        );
        return paraResponse(service.atualizar(tenantId, id, dados));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @PathVariable UUID id
    ) {
        service.excluir(tenantId, id);
    }

    @GetMapping("/{id}/contatos")
    public List<ContatoResponse> contatos(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @PathVariable UUID id
    ) {
        service.buscarPorId(tenantId, id);
        return contatoService.listarPorEmpresa(tenantId, id).stream()
                .map(ContatoResponseMapper::paraResponse)
                .toList();
    }

    private static EmpresaResponse paraResponse(Empresa empresa) {
        return new EmpresaResponse(
                empresa.getId(),
                empresa.getCnpj(),
                empresa.getRazaoSocial(),
                empresa.getNomeFantasia(),
                empresa.getSegmento(),
                empresa.getStatus(),
                empresa.getCidade(),
                empresa.getUf(),
                empresa.getCriadoEm(),
                empresa.getAtualizadoEm()
        );
    }
}
