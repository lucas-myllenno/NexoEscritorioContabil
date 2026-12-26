package br.com.nexo.email.apresentacao;

import br.com.nexo.email.aplicacao.DadosEmail;
import br.com.nexo.email.aplicacao.EmailService;
import br.com.nexo.email.apresentacao.dto.EmailRequest;
import br.com.nexo.email.apresentacao.dto.EmailResponse;
import br.com.nexo.email.dominio.modelo.Email;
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
@RequestMapping("/emails")
public class EmailController {

    private static final String TENANT_HEADER = "X-Tenant-Id";

    private final EmailService service;

    public EmailController(EmailService service) {
        this.service = service;
    }

    @GetMapping
    public List<EmailResponse> listar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @RequestParam(required = false) UUID empresaId,
        @RequestParam(required = false) UUID contatoId,
        @RequestParam(required = false) String categoria,
        @RequestParam(required = false, defaultValue = "false") boolean naoLido,
        @RequestParam(required = false, defaultValue = "false") boolean arquivado,
        @RequestParam(required = false) String busca
    ) {
        return service.listar(tenantId, empresaId, contatoId, categoria, naoLido, arquivado, busca)
            .stream().map(EmailResponse::de).toList();
    }

    @GetMapping("/{id}")
    public EmailResponse buscar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id
    ) {
        return EmailResponse.de(service.buscarPorId(tenantId, id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EmailResponse registrar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @Valid @RequestBody EmailRequest request
    ) {
        Email email = service.registrar(tenantId, request.email());
        return EmailResponse.de(email);
    }

    @PostMapping("/{id}/responder")
    @ResponseStatus(HttpStatus.CREATED)
    public EmailResponse responder(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id,
        @Valid @RequestBody DadosEmail dados
    ) {
        return EmailResponse.de(service.responder(tenantId, id, dados));
    }

    @PostMapping("/{id}/marcar-lido")
    public EmailResponse marcarLido(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id
    ) {
        return EmailResponse.de(service.marcarComoLido(tenantId, id));
    }

    @PostMapping("/{id}/arquivar")
    public EmailResponse alternarArquivado(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id
    ) {
        return EmailResponse.de(service.alternarArquivado(tenantId, id));
    }
}
