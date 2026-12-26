package br.com.nexo.email.dominio.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "emails")
public class Email {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "escritorio_id", nullable = false)
    private String escritorioId;

    @Column(name = "empresa_id", nullable = false)
    private UUID empresaId;

    @Column(name = "contato_id", nullable = false)
    private UUID contatoId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DirecaoEmail direcao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrigemEmail origem = OrigemEmail.MANUAL;

    @Column(name = "campanha_id")
    private UUID campanhaId;

    @Column(name = "job_id")
    private UUID jobId;

    @Column(nullable = false)
    private String assunto;

    @Column(columnDefinition = "text")
    private String corpo;

    @Column(name = "em_resposta_a")
    private UUID emRespostaA;

    @Column(name = "categoria")
    private String categoria;

    @Column(nullable = false)
    private boolean lido = false;

    @Column(nullable = false)
    private boolean arquivado = false;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm = Instant.now();

    protected Email() {
    }

    public Email(String escritorioId, UUID empresaId, UUID contatoId, DirecaoEmail direcao,
        String assunto, String corpo) {
        this.escritorioId = escritorioId;
        this.empresaId = empresaId;
        this.contatoId = contatoId;
        this.direcao = direcao;
        this.assunto = assunto;
        this.corpo = corpo;
    }

    public UUID getId() {
        return id;
    }

    public String getEscritorioId() {
        return escritorioId;
    }

    public UUID getEmpresaId() {
        return empresaId;
    }

    public UUID getContatoId() {
        return contatoId;
    }

    public DirecaoEmail getDirecao() {
        return direcao;
    }

    public OrigemEmail getOrigem() {
        return origem;
    }

    public void setOrigem(OrigemEmail origem) {
        this.origem = origem;
    }

    public UUID getCampanhaId() {
        return campanhaId;
    }

    public void setCampanhaId(UUID campanhaId) {
        this.campanhaId = campanhaId;
    }

    public UUID getJobId() {
        return jobId;
    }

    public void setJobId(UUID jobId) {
        this.jobId = jobId;
    }

    public String getAssunto() {
        return assunto;
    }

    public void setAssunto(String assunto) {
        this.assunto = assunto;
    }

    public String getCorpo() {
        return corpo;
    }

    public void setCorpo(String corpo) {
        this.corpo = corpo;
    }

    public UUID getEmRespostaA() {
        return emRespostaA;
    }

    public void setEmRespostaA(UUID emRespostaA) {
        this.emRespostaA = emRespostaA;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public boolean isLido() {
        return lido;
    }

    public void marcarComoLido() {
        this.lido = true;
    }

    public boolean isArquivado() {
        return arquivado;
    }

    public void setArquivado(boolean arquivado) {
        this.arquivado = arquivado;
    }

    public Instant getCriadoEm() {
        return criadoEm;
    }
}
