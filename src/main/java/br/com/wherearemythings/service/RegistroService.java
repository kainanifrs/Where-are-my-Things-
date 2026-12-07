package br.com.wherearemythings.service;

import br.com.wherearemythings.entity.Registro;
import br.com.wherearemythings.entity.LocalOcorrencia;
import br.com.wherearemythings.repository.RegistroRepository;
import br.com.wherearemythings.repository.LocalOcorrenciaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RegistroService {

    private final RegistroRepository registroRepository;
    private final LocalOcorrenciaRepository localRepository;

    public RegistroService(RegistroRepository registroRepository, LocalOcorrenciaRepository localRepository) {
        this.registroRepository = registroRepository;
        this.localRepository = localRepository;
    }

    public Registro salvar(Registro registro) {
        if (registro.getLocalOcorrencia() == null ||
                registro.getLocalOcorrencia().getIdLocal() == null) {
            throw new IllegalArgumentException("Selecione um local.");
        }

        LocalOcorrencia local = localRepository.findById(
                registro.getLocalOcorrencia().getIdLocal()
        ).orElseThrow(() ->
                new IllegalArgumentException("Local não encontrado.")
        );

        if (!local.isAtivo()) {
            throw new IllegalArgumentException("Este local está inativo.");
        }

        registro.setLocalOcorrencia(local);

        return registroRepository.save(registro);
    }

    public List<Registro> listarTodos() {
        return registroRepository.findAll();
    }

    public Registro buscarPorId(Long id) {
        return registroRepository.findById(id).orElse(null);
    }

    public void excluir(Long id) {
        registroRepository.deleteById(id);
    }
}