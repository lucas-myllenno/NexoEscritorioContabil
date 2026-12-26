package br.com.nexo.email.aplicacao;

import br.com.nexo.email.dominio.excecao.RecursoNaoEncontradoException;
import br.com.nexo.email.dominio.excecao.RegraNegocioException;
import br.com.nexo.email.dominio.modelo.DirecaoEmail;
import br.com.nexo.email.dominio.modelo.Email;
import br.com.nexo.email.dominio.modelo.OrigemEmail;
import br.com.nexo.email.infraestrutura.mensageria.EventoDominioPublisher;
import br.com.nexo.email.infraestrutura.persistencia.EmailRepository;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EmailService {

    private final EmailRepository emails;
    private final EventoDominioPublisher eventos;

    public EmailService(EmailRepository emails, EventoDominioPublisher eventos) {
        this.emails = emails;
        this.eventos = eventos;
    }

    @Transactional(readOnly = true)
    public List<Email> listar(String escritorioId, UUID empresaId, UUID contatoId,
        String categoria, boolean naoLido, boolean arquivado, String busca) {
        return emails.buscar(escritorioId, empresaId, contatoId, categoria, naoLido, arquivado, busca);
    }

    @Transactional(readOnly = true)
    public Email buscarPorId(String escritorioId, UUID id) {
        return emails.findByIdAndEscritorioId(id, escritorioId)
            .orElseThrow(() -> new RecursoNaoEncontradoException("E-mail não encontrado."));
    }

    @Transactional
    public Email registrar(String escritorioId, DadosEmail dados) {
        Email email = montar(escritorioId, dados, null);
        emails.save(email);
        eventos.publicar("email.criado", escritorioId,
            EventoDominioPublisher.chaveEmail(email.getId()), dadosEvento(email));
        return email;
    }

    @Transactional
    public Email registrarEnviadoCampanha(String escritorioId, UUID empresaId, UUID contatoId,
        UUID campanhaId, UUID jobId, String assunto, String corpo) {
        Email email = new Email(escritorioId, empresaId, contatoId, DirecaoEmail.ENVIADO, assunto, corpo);
        email.setOrigem(OrigemEmail.CAMPANHA);
        email.setCampanhaId(campanhaId);
        email.setJobId(jobId);
        email.marcarComoLido();
        emails.save(email);
        eventos.publicar("email.enviado", escritorioId,
            EventoDominioPublisher.chaveEmail(email.getId()), dadosEvento(email));
        return email;
    }

    @Transactional
    public Email responder(String escritorioId, UUID id, DadosEmail dados) {
        Email original = buscarPorId(escritorioId, id);
        if (!original.getEmpresaId().equals(dados.empresaId()) || !original.getContatoId().equals(dados.contatoId())) {
            throw new RegraNegocioException("A resposta deve manter a mesma empresa e contato do e-mail original.");
        }
        Email resposta = montar(escritorioId, dados, original.getId());
        emails.save(resposta);
        eventos.publicar("email.criado", escritorioId,
            EventoDominioPublisher.chaveEmail(resposta.getId()), dadosEvento(resposta));
        return resposta;
    }

    @Transactional
    public Email marcarComoLido(String escritorioId, UUID id) {
        Email email = buscarPorId(escritorioId, id);
        email.marcarComoLido();
        emails.save(email);
        return email;
    }

    @Transactional
    public Email alternarArquivado(String escritorioId, UUID id) {
        Email email = buscarPorId(escritorioId, id);
        email.setArquivado(!email.isArquivado());
        emails.save(email);
        return email;
    }

    private Email montar(String escritorioId, DadosEmail dados, UUID emRespostaA) {
        if (dados.assunto() == null || dados.assunto().isBlank()) {
            throw new RegraNegocioException("Assunto é obrigatório.");
        }
        Email email = new Email(escritorioId, dados.empresaId(), dados.contatoId(),
            DirecaoEmail.ENVIADO, dados.assunto().trim(), dados.corpo());
        email.setEmRespostaA(emRespostaA);
        email.setCategoria(dados.categoria());
        return email;
    }

    private Map<String, Object> dadosEvento(Email email) {
        return Map.of(
            "id", String.valueOf(email.getId()),
            "empresaId", String.valueOf(email.getEmpresaId()),
            "contatoId", String.valueOf(email.getContatoId()),
            "direcao", email.getDirecao().name(),
            "origem", email.getOrigem().name(),
            "assunto", email.getAssunto()
        );
    }
}
