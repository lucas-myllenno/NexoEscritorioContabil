package br.com.nexo.campanha.apresentacao;

import br.com.nexo.campanha.aplicacao.CampanhaService;
import br.com.nexo.campanha.aplicacao.DadosCampanha;
import br.com.nexo.campanha.aplicacao.ProgressoEnvio;
import br.com.nexo.campanha.aplicacao.ResultadoEnvio;
import br.com.nexo.campanha.apresentacao.dto.CampanhaRequest;
import br.com.nexo.campanha.apresentacao.dto.CampanhaResponse;
import br.com.nexo.campanha.apresentacao.dto.CampanhaUpdateRequest;
import br.com.nexo.campanha.apresentacao.dto.EnvioResponse;
import br.com.nexo.campanha.apresentacao.dto.ProgressoResponse;
import br.com.nexo.campanha.dominio.modelo.Campanha;
import br.com.nexo.campanha.dominio.modelo.StatusCampanha;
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
@RequestMapping("/campanhas")
public class CampanhaController {

    private static final String TENANT_HEADER = "X-Tenant-Id";

    private final CampanhaService service;

    public CampanhaController(CampanhaService service) {
        this.service = service;
    }

    @GetMapping
    public List<CampanhaResponse> listar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @RequestParam(required = false) StatusCampanha status,
        @RequestParam(required = false) String busca
    ) {
        return service.listar(tenantId, status, busca).stream()
            .map(CampanhaController::paraResponse)
            .toList();
    }

    @GetMapping("/{id}")
    public CampanhaResponse buscar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id
    ) {
        return paraResponse(service.buscarPorId(tenantId, id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CampanhaResponse criar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @Valid @RequestBody CampanhaRequest request
    ) {
        return paraResponse(service.criar(tenantId, dadosDe(request)));
    }

    @PutMapping("/{id}")
    public CampanhaResponse atualizar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id,
        @Valid @RequestBody CampanhaUpdateRequest request
    ) {
        DadosCampanha dados = new DadosCampanha(
            request.nome(), request.categoria(), request.assunto(),
            request.conteudo(), request.agendadaPara(), request.status()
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

    @PostMapping("/{id}/duplicar")
    @ResponseStatus(HttpStatus.CREATED)
    public CampanhaResponse duplicar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id
    ) {
        return paraResponse(service.duplicar(tenantId, id));
    }

    @PostMapping("/{id}/enviar")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public EnvioResponse enviar(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id
    ) {
        ResultadoEnvio resultado = service.enviar(tenantId, id);
        return new EnvioResponse(
            resultado.campanhaId(), resultado.jobId(),
            resultado.totalDestinatarios(), resultado.ignorados(), resultado.iniciadoEm()
        );
    }

    @GetMapping("/{id}/progresso")
    public ProgressoResponse progresso(
        @RequestHeader(name = TENANT_HEADER, defaultValue = "default") String tenantId,
        @PathVariable UUID id
    ) {
        return paraProgresso(service.progresso(tenantId, id));
    }

    private static DadosCampanha dadosDe(CampanhaRequest request) {
        return new DadosCampanha(
            request.nome(), request.categoria(), request.assunto(),
            request.conteudo(), request.agendadaPara(), null
        );
    }

    private static CampanhaResponse paraResponse(Campanha campanha) {
        return new CampanhaResponse(
            campanha.getId(), campanha.getNome(), campanha.getCategoria(),
            campanha.getAssunto(), campanha.getConteudo(), campanha.getStatus(),
            campanha.getAgendadaPara(), campanha.getCriadoEm(), campanha.getAtualizadoEm()
        );
    }

    private static ProgressoResponse paraProgresso(ProgressoEnvio progresso) {
        return new ProgressoResponse(
            progresso.campanhaId(), progresso.jobId(), progresso.totalDestinatarios(),
            progresso.ignorados(), progresso.enfileirados(), progresso.enviados(),
            progresso.falhas(), progresso.iniciadoEm(), progresso.concluidoEm()
        );
    }
}
