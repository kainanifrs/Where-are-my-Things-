package br.com.wherearemythings.service;

import br.com.wherearemythings.entity.LocalOcorrencia;
import br.com.wherearemythings.repository.LocalOcorrenciaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LocalOcorrenciaService {

    private final LocalOcorrenciaRepository localRepository;

    public LocalOcorrenciaService(LocalOcorrenciaRepository localRepository) {
        this.localRepository = localRepository;
    }

    public LocalOcorrencia salvar(LocalOcorrencia local) {

        if (local.getNome() == null || local.getNome().trim().isEmpty()) {
            throw new IllegalArgumentException("Informe o nome do local.");
        }

        String nome = local.getNome().trim();

        if (nome.length() > 100) {
            throw new IllegalArgumentException("O nome do local deve ter no máximo 100 caracteres.");
        }

        localRepository.findByNomeIgnoreCase(nome).ifPresent(existente -> {
            if (!existente.getIdLocal().equals(local.getIdLocal())) {
                throw new IllegalArgumentException("Já existe um local com esse nome.");
            }
        });

        local.setNome(nome);

        return localRepository.save(local);
    }

    public List<LocalOcorrencia> listarTodos() {
        return localRepository.findAll();
    }

    public List<LocalOcorrencia> listarAtivos() {
        return localRepository.findByAtivoTrueOrderByNomeAsc();
    }

    public LocalOcorrencia buscarPorId(Long id) {
        return localRepository.findById(id).orElse(null);
    }

    public LocalOcorrencia alterarSituacao(Long id, boolean ativo) {
        LocalOcorrencia local = localRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Local não encontrado."));

        local.setAtivo(ativo);

        return localRepository.save(local);
    }

    public void excluir(Long id) {
        LocalOcorrencia local = localRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Local não encontrado."));

        localRepository.delete(local);
    }
}