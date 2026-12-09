package br.com.wherearemythings.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.UUID;

@Service
public class ArquivoService {

    private static final long TAMANHO_MAXIMO = 5 * 1024 * 1024;

    private static final Set<String> TIPOS_PERMITIDOS = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp"
    );

    private final Path diretorioUploads;

    public ArquivoService(
            @Value("${app.upload.dir:uploads/objetos}") String diretorio) {

        this.diretorioUploads = Paths.get(diretorio)
                .toAbsolutePath()
                .normalize();
    }

    public String salvar(MultipartFile arquivo) {

        if (arquivo == null || arquivo.isEmpty()) {
            throw new IllegalArgumentException("Selecione uma imagem.");
        }

        if (arquivo.getSize() > TAMANHO_MAXIMO) {
            throw new IllegalArgumentException(
                    "A imagem deve ter no máximo 5 MB."
            );
        }

        String tipoConteudo = arquivo.getContentType();

        if (tipoConteudo == null ||
                !TIPOS_PERMITIDOS.contains(tipoConteudo.toLowerCase())) {
            throw new IllegalArgumentException(
                    "Formato inválido. Utilize JPG, PNG ou WebP."
            );
        }

        String extensao = switch (tipoConteudo.toLowerCase()) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new IllegalArgumentException(
                    "Formato de imagem não permitido."
            );
        };

        String nomeArquivo = UUID.randomUUID() + extensao;

        try {
            Files.createDirectories(diretorioUploads);

            Path destino = diretorioUploads.resolve(nomeArquivo)
                    .normalize();

            if (!destino.startsWith(diretorioUploads)) {
                throw new IllegalArgumentException(
                        "Caminho de arquivo inválido."
                );
            }

            Files.copy(arquivo.getInputStream(), destino);

            return "/uploads/" + nomeArquivo;

        } catch (IOException e) {
            throw new RuntimeException(
                    "Não foi possível salvar a imagem.", e
            );
        }
    }

    public void excluir(String caminhoFoto) {

        if (caminhoFoto == null || caminhoFoto.isBlank()) {
            return;
        }

        String nomeArquivo = caminhoFoto.substring(
                caminhoFoto.lastIndexOf('/') + 1
        );

        Path arquivo = diretorioUploads.resolve(nomeArquivo)
                .normalize();

        if (!arquivo.startsWith(diretorioUploads)) {
            throw new IllegalArgumentException(
                    "Caminho de imagem inválido."
            );
        }

        try {
            Files.deleteIfExists(arquivo);
        } catch (IOException e) {
            throw new RuntimeException(
                    "Não foi possível excluir a imagem.", e
            );
        }
    }
}