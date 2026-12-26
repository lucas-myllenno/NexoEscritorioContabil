package br.com.nexo.documento.dominio.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "lembretes")
public class Lembrete {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "escritorio_id", nullable = false)
    private String escritorioId;

    @Column(name = "documento_id", nullable = false)
    private UUID documentoId;

    @Column(nullable = false)
    private String mensagem;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm = Instant.now();

    protected Lembrete() {
    }

    public Lembrete(String escritorioId, UUID documentoId, String mensagem) {
        this.escritorioId = escritorioId;
        this.documentoId = documentoId;
        this.mensagem = mensagem;
    }

    public UUID getId() {
        return id;
    }

    public String getEscritorioId() {
        return escritorioId;
    }

    public UUID getDocumentoId() {
        return documentoId;
    }

    public String getMensagem() {
        return mensagem;
    }

    public Instant getCriadoEm() {
        return criadoEm;
    }
}
