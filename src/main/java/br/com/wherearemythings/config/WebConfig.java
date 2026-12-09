package br.com.wherearemythings.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Value("${app.upload.dir:uploads/objetos}")
    private String diretorioUploads;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        Path caminhoImagens = Path.of(diretorioUploads)
                .toAbsolutePath()
                .normalize();

        String localImagens = caminhoImagens.toUri().toString();

        if (!localImagens.endsWith("/")) {
            localImagens += "/";
        }

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(localImagens);
    }
}