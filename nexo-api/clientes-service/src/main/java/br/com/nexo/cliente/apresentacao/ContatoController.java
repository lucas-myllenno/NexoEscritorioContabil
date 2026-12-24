package br.com.nexo.cliente.apresentacao;

import br.com.nexo.cliente.aplicacao.ContatoService;
import br.com.nexo.cliente.aplicacao.DadosContato;
import br.com.nexo.cliente.apresentacao.dto.ContatoRequest;
import br.com.nexo.cliente.apresentacao.dto.ContatoResponse;
import br.com.nexo.cliente.dominio.modelo.CategoriaContato;
import br.com.nexo.cliente.dominio.modelo.StatusContato;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/contatos")
public class ContatoController {

    private static final String TENANT_HEADER = "X-Tenant-Id";

    private final ContatoService service;

    public ContatoController(ContatoService service) {
        this.service = service;
    }

    @GetMapping
    public List<ContatoResponse> listar(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @RequestParam(required = false) UUID empresaId,
            @RequestParam(required = false) CategoriaContato categoria,
            @RequestParam(required = false) StatusContato status,
            @RequestParam(required = false) String busca
    ) {
        return service.listar(tenantId, empresaId, categoria, status, busca).stream()
                .map(ContatoResponseMapper::paraResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public ContatoResponse buscar(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @PathVariable UUID id
    ) {
        return ContatoResponseMapper.paraResponse(service.buscarPorId(tenantId, id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ContatoResponse criar(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @Valid @RequestBody ContatoRequest request
    ) {
        return ContatoResponseMapper.paraResponse(service.criar(tenantId, request.empresaId(), request.contato()));
    }

    @PutMapping("/{id}")
    public ContatoResponse atualizar(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @PathVariable UUID id,
            @Valid @RequestBody DadosContato dados
    ) {
        return ContatoResponseMapper.paraResponse(service.atualizar(tenantId, id, dados));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @PathVariable UUID id
    ) {
        service.excluir(tenantId, id);
    }

    @PostMapping("/{id}/reenviar-convite")
    public ContatoResponse reenviarConvite(
            @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
            @PathVariable UUID id
    ) {
        return ContatoResponseMapper.paraResponse(service.reenviarConvite(tenantId, id));
    }

}
