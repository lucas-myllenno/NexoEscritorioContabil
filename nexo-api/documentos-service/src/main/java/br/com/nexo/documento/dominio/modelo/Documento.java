package br.com.nexo.documento.dominio.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "documentos")
public class Documento {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "escritorio_id", nullable = false)
    private String escritorioId;

    @Column(name = "empresa_id", nullable = false)
    private UUID empresaId;

    @Column(name = "responsavel_id", nullable = false)
    private UUID responsavelId;

    @Column(nullable = false)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoDocumento tipo = TipoDocumento.OUTRO;

    private LocalDate vencimento;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusDocumento status = StatusDocumento.PENDENTE;

    @Column(nullable = false)
    private int progresso = 0;

    private String observacao;

    @Column(name = "tamanho_kb")
    private Integer tamanhoKb;

    @Column(name = "concluido_em")
    private Instant concluidoEm;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm = Instant.now();

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm = Instant.now();

    protected Documento() {
    }

    public Documento(String escritorioId, UUID empresaId, UUID responsavelId, String nome) {
        this.escritorioId = escritorioId;
        this.empresaId = empresaId;
        this.responsavelId = responsavelId;
        this.nome = nome;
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

    public UUID getResponsavelId() {
        return responsavelId;
    }

    public void setResponsavelId(UUID responsavelId) {
        this.responsavelId = responsavelId;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public TipoDocumento getTipo() {
        return tipo;
    }

    public void setTipo(TipoDocumento tipo) {
        this.tipo = tipo;
    }

    public LocalDate getVencimento() {
        return vencimento;
    }

    public void setVencimento(LocalDate vencimento) {
        this.vencimento = vencimento;
    }

    public StatusDocumento getStatus() {
        return status;
    }

    public void setStatus(StatusDocumento status) {
        this.status = status;
    }

    public int getProgresso() {
        return progresso;
    }

    public void setProgresso(int progresso) {
        this.progresso = progresso;
    }

    public String getObservacao() {
        return observacao;
    }

    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }

    public Integer getTamanhoKb() {
        return tamanhoKb;
    }

    public void setTamanhoKb(Integer tamanhoKb) {
        this.tamanhoKb = tamanhoKb;
    }

    public Instant getConcluidoEm() {
        return concluidoEm;
    }

    public void concluir() {
        this.status = StatusDocumento.CONCLUIDO;
        this.progresso = 100;
        this.concluidoEm = Instant.now();
    }

    public boolean isConcluido() {
        return status == StatusDocumento.CONCLUIDO;
    }

    public Instant getCriadoEm() {
        return criadoEm;
    }

    public Instant getAtualizadoEm() {
        return atualizadoEm;
    }

    public void atualizar() {
        this.atualizadoEm = Instant.now();
    }
}
