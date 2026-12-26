package br.com.nexo.documento.infraestrutura.clientes;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class ClienteContatoClient {

    private final RestClient restClient;

    public ClienteContatoClient(
        RestClient.Builder builder,
        @Value("${nexo.clientes-service.url:http://localhost:8081}") String baseUrl
    ) {
        this.restClient = builder.baseUrl(baseUrl).build();
    }

    public Map<UUID, ContatoResumo> buscarContatosPorId(String escritorioId) {
        List<ContatoResumo> contatos = restClient.get()
            .uri("/contatos")
            .header("X-Tenant-Id", escritorioId)
            .retrieve()
            .body(new ParameterizedTypeReference<>() {
            });
        if (contatos == null) {
            return Map.of();
        }
        return contatos.stream().collect(Collectors.toMap(
            c -> UUID.fromString(c.id()), c -> c, (a, b) -> a));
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
