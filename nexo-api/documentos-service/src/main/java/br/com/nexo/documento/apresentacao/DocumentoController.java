package br.com.nexo.documento.apresentacao;

import br.com.nexo.documento.aplicacao.DadosDocumento;
import br.com.nexo.documento.aplicacao.DocumentoService;
import br.com.nexo.documento.apresentacao.dto.DocumentoRequest;
import br.com.nexo.documento.apresentacao.dto.DocumentoResponse;
import br.com.nexo.documento.dominio.modelo.StatusDocumento;
import br.com.nexo.documento.dominio.modelo.TipoDocumento;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/documentos")
public class DocumentoController {

    private static final String TENANT_HEADER = "X-Tenant-Id";

    private final DocumentoService service;

    public DocumentoController(DocumentoService service) {
        this.service = service;
    }

    @GetMapping
    public List<DocumentoResponse> listar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @RequestParam(required = false) UUID empresaId,
        @RequestParam(required = false) TipoDocumento tipo,
        @RequestParam(required = false) StatusDocumento status,
        @RequestParam(required = false) String busca
    ) {
        return service.listar(tenantId, empresaId, tipo, status, busca).stream()
            .map(DocumentoResponse::de).toList();
    }

    @GetMapping("/resumo-mes")
    public DocumentoService.ResumoMes resumoMes(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId
    ) {
        return service.resumoMes(tenantId);
    }

    @GetMapping("/sugerir-lembretes")
    public List<DocumentoResponse> sugerirLembretes(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId
    ) {
        return service.sugerirLembretes(tenantId).stream()
            .map(DocumentoResponse::de).toList();
    }

    @GetMapping("/{id}")
    public DocumentoResponse buscar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id
    ) {
        return DocumentoResponse.de(service.buscarPorId(tenantId, id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DocumentoResponse criar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @Valid @RequestBody DocumentoRequest request
    ) {
        return DocumentoResponse.de(service.buscarPorId(
            tenantId, service.criar(tenantId, dadosDe(request)).getId()));
    }

    @PutMapping("/{id}")
    public DocumentoResponse atualizar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id,
        @Valid @RequestBody DocumentoRequest request
    ) {
        service.atualizar(tenantId, id, dadosDe(request));
        return DocumentoResponse.de(service.buscarPorId(tenantId, id));
    }

    @PutMapping("/{id}/concluir")
    public DocumentoResponse concluir(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id
    ) {
        service.concluir(tenantId, id);
        return DocumentoResponse.de(service.buscarPorId(tenantId, id));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id
    ) {
        service.excluir(tenantId, id);
    }

    private static DadosDocumento dadosDe(DocumentoRequest request) {
        return new DadosDocumento(
            request.empresaId(), request.responsavelId(), request.nome(), request.tipo(),
            request.vencimento(), request.progresso(), request.observacao(), request.tamanhoKb()
        );
    }
}
