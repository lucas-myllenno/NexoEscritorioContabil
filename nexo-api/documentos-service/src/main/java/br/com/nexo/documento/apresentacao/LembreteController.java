package br.com.nexo.documento.apresentacao;

import br.com.nexo.documento.aplicacao.LembreteService;
import br.com.nexo.documento.apresentacao.dto.LembreteRequest;
import br.com.nexo.documento.apresentacao.dto.LembreteResponse;
import br.com.nexo.documento.dominio.modelo.Lembrete;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/lembretes")
public class LembreteController {

    private static final String TENANT_HEADER = "X-Tenant-Id";

    private final LembreteService service;
    private final br.com.nexo.documento.aplicacao.DocumentoService documentoService;

    public LembreteController(LembreteService service,
        br.com.nexo.documento.aplicacao.DocumentoService documentoService) {
        this.service = service;
        this.documentoService = documentoService;
    }

    @GetMapping
    public List<LembreteResponse> listar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId
    ) {
        return service.listar(tenantId).stream().map(LembreteResponse::de).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LembreteResponse criar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @Valid @RequestBody LembreteRequest request
    ) {
        documentoService.buscarPorId(tenantId, request.documentoId());
        Lembrete lembrete = service.criar(tenantId, request.documentoId(), request.mensagem());
        return LembreteResponse.de(lembrete);
    }
}
