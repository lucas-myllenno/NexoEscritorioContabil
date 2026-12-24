package br.com.nexo.cliente.apresentacao;

import br.com.nexo.cliente.apresentacao.dto.ContatoResponse;
import br.com.nexo.cliente.dominio.modelo.Contato;

public final class ContatoResponseMapper {

    private ContatoResponseMapper() {
    }

    public static ContatoResponse paraResponse(Contato contato) {
        return new ContatoResponse(
                contato.getId(),
                contato.getEmpresa().getId(),
                nomeExibicao(contato),
                contato.getNome(),
                contato.getEmail(),
                contato.getCategoria(),
                contato.getStatus(),
                contato.getCriadoEm(),
                contato.getAtualizadoEm()
        );
    }

    private static String nomeExibicao(Contato contato) {
        return contato.getEmpresa().getNomeFantasia() != null
                ? contato.getEmpresa().getNomeFantasia()
                : contato.getEmpresa().getRazaoSocial();
    }
}
