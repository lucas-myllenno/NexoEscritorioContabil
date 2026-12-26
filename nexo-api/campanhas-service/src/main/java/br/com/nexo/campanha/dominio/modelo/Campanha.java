package br.com.nexo.campanha.dominio.modelo;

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
@Table(name = "campanhas")
public class Campanha {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "escritorio_id", nullable = false)
    private String escritorioId;

    @Column(nullable = false)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CategoriaCampanha categoria;

    @Column(nullable = false)
    private String assunto;

    @Column(columnDefinition = "text")
    private String conteudo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusCampanha status = StatusCampanha.RASCUNHO;

    @Column(name = "agendada_para")
    private Instant agendadaPara;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm = Instant.now();

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm = Instant.now();

    protected Campanha() {
    }

    public Campanha(String escritorioId, String nome, CategoriaCampanha categoria, String assunto) {
        this.escritorioId = escritorioId;
        this.nome = nome;
        this.categoria = categoria;
        this.assunto = assunto;
    }

    public UUID getId() {
        return id;
    }

    public String getEscritorioId() {
        return escritorioId;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public CategoriaCampanha getCategoria() {
        return categoria;
    }

    public void setCategoria(CategoriaCampanha categoria) {
        this.categoria = categoria;
    }

    public String getAssunto() {
        return assunto;
    }

    public void setAssunto(String assunto) {
        this.assunto = assunto;
    }

    public String getConteudo() {
        return conteudo;
    }

    public void setConteudo(String conteudo) {
        this.conteudo = conteudo;
    }

    public StatusCampanha getStatus() {
        return status;
    }

    public void setStatus(StatusCampanha status) {
        this.status = status;
    }

    public Instant getAgendadaPara() {
        return agendadaPara;
    }

    public void setAgendadaPara(Instant agendadaPara) {
        this.agendadaPara = agendadaPara;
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
