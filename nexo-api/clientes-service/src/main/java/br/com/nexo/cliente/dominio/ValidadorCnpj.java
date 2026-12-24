package br.com.nexo.cliente.dominio;

import java.util.regex.Pattern;

public final class ValidadorCnpj {

    private static final Pattern CNPJ_FORMATADO = Pattern.compile("\\d{2}\\.\\d{3}\\.\\d{3}/\\d{4}-\\d{2}");
    private static final int[] PESOS_DV1 = {5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
    private static final int[] PESOS_DV2 = {6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};

    private ValidadorCnpj() {
    }

    public static String normalizar(String cnpj) {
        if (cnpj == null) {
            return null;
        }
        return cnpj.replaceAll("\\D", "");
    }

    public static boolean isValido(String cnpj) {
        String digitos = normalizar(cnpj);
        if (digitos == null || digitos.length() != 14 || digitos.chars().distinct().count() == 1) {
            return false;
        }
        int dv1 = calcularDigito(digitos.substring(0, 12), PESOS_DV1);
        int dv2 = calcularDigito(digitos.substring(0, 12) + dv1, PESOS_DV2);
        return digitos.charAt(12) == (char) ('0' + dv1) && digitos.charAt(13) == (char) ('0' + dv2);
    }

    public static boolean isFormatado(String cnpj) {
        return cnpj != null && CNPJ_FORMATADO.matcher(cnpj).matches();
    }

    private static int calcularDigito(String base, int[] pesos) {
        int soma = 0;
        for (int i = 0; i < pesos.length; i++) {
            soma += (base.charAt(i) - '0') * pesos[i];
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}
