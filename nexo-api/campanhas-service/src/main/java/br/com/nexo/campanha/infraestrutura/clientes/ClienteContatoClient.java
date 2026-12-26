package br.com.nexo.campanha.infraestrutura.clientes;

import br.com.nexo.campanha.dominio.modelo.CategoriaCampanha;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class ClienteContatoClient {

    private final RestClient restClient;
    private final String baseUrl;

    public ClienteContatoClient(
        RestClient.Builder builder,
        @Value("${nexo.clientes-service.url:http://localhost:8081}") String baseUrl
    ) {
        this.baseUrl = baseUrl;
        this.restClient = builder.baseUrl(baseUrl).build();
    }

    public List<ContatoResumo> buscarContatos(String escritorioId, CategoriaCampanha categoria) {
        return restClient.get()
            .uri(uriBuilder -> {
                var spec = uriBuilder.path("/contatos");
                if (categoria != null && categoria != CategoriaCampanha.TODOS) {
                    spec = spec.queryParam("categoria", categoria.name());
                }
                return spec.build();
            })
            .header("X-Tenant-Id", escritorioId)
            .retrieve()
            .body(new ParameterizedTypeReference<>() {
            });
    }

    public record ContatoResumo(
        String id,
        String empresaId,
        String empresaNome,
        String nome,
        String email,
        String categoria,
        String status
    ) {
    }
}
