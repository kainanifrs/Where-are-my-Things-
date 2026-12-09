
package br.com.wherearemythings.service;

import br.com.wherearemythings.entity.Registro;
import br.com.wherearemythings.entity.LocalOcorrencia;
import br.com.wherearemythings.entity.Usuario;
import br.com.wherearemythings.entity.Objeto;
import br.com.wherearemythings.repository.RegistroRepository;
import br.com.wherearemythings.repository.LocalOcorrenciaRepository;
import br.com.wherearemythings.repository.UsuarioRepository;
import br.com.wherearemythings.repository.ObjetoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Objects;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

@Service
public class RegistroService {

    private final RegistroRepository registroRepository;
    private final LocalOcorrenciaRepository localRepository;
    private final UsuarioRepository usuarioRepository;
    private final ObjetoRepository objetoRepository;
    private final ArquivoService arquivoService;

    public RegistroService(
            RegistroRepository registroRepository,
            LocalOcorrenciaRepository localRepository,
            UsuarioRepository usuarioRepository,
            ObjetoRepository objetoRepository,
            ArquivoService arquivoService) {

        this.registroRepository = registroRepository;
        this.localRepository = localRepository;
        this.usuarioRepository = usuarioRepository;
        this.objetoRepository = objetoRepository;
        this.arquivoService = arquivoService;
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

    // Registra que outro usuário encontrou um objeto perdido
    public Registro registrarEncontrado(
            Long idRegistroOriginal,
            Registro dados,
            Long idUsuario,
            MultipartFile foto) {

        Registro original = registroRepository.findById(idRegistroOriginal)
                .orElseThrow(() ->
                        new IllegalArgumentException("Registro original não encontrado.")
                );

        if (!"PERDIDO".equalsIgnoreCase(original.getTipoRegistro())) {
            throw new IllegalArgumentException(
                    "Este registro não é de um objeto perdido."
            );
        }

        if (!"ATIVO".equalsIgnoreCase(original.getStatus())) {
            throw new IllegalArgumentException(
                    "Este objeto não está mais disponível."
            );
        }

        if (Objects.equals(
                original.getUsuario().getIdUsuario(),
                idUsuario)) {
            throw new IllegalArgumentException(
                    "O próprio dono não pode registrar que encontrou seu objeto."
            );
        }

        if (dados.getLocalOcorrencia() == null ||
                dados.getLocalOcorrencia().getIdLocal() == null) {
            throw new IllegalArgumentException(
                    "Informe o local onde encontrou o objeto."
            );
        }

        LocalOcorrencia local = localRepository.findById(
                dados.getLocalOcorrencia().getIdLocal()
        ).orElseThrow(() ->
                new IllegalArgumentException("Local não encontrado.")
        );

        if (!local.isAtivo()) {
            throw new IllegalArgumentException("Este local está inativo.");
        }

        if (dados.getDataOcorrencia() == null) {
            throw new IllegalArgumentException(
                    "Informe a data em que encontrou o objeto."
            );
        }

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuário não encontrado.")
                );

        Registro novoRegistro = new Registro();

        novoRegistro.setObjeto(original.getObjeto());
        novoRegistro.setUsuario(usuario);
        novoRegistro.setTipoRegistro("ENCONTRADO");
        novoRegistro.setLocalOcorrencia(local);
        novoRegistro.setDataOcorrencia(dados.getDataOcorrencia());
        novoRegistro.setObservacao(dados.getObservacao());
        novoRegistro.setStatus("AGUARDANDO");
        novoRegistro.setRegistroRelacionado(original);

        // Salva a foto separadamente da imagem original do objeto
        if (foto != null && !foto.isEmpty()) {
            String caminhoFoto = arquivoService.salvar(foto);
            novoRegistro.setFotoEncontrado(caminhoFoto);
        }

        try {
            return registroRepository.save(novoRegistro);
        } catch (RuntimeException e) {

            // Se o banco falhar, remove a imagem que acabou de ser salva
            if (novoRegistro.getFotoEncontrado() != null) {
                arquivoService.excluir(novoRegistro.getFotoEncontrado());
            }

            throw e;
        }
    }

    // Proprietário confirma que o objeto encontrado é dele
    @Transactional
    public Registro confirmarEncontrado(Long idRegistroEncontrado, Long idUsuario) {

        Registro encontrado = registroRepository.findById(idRegistroEncontrado)
                .orElseThrow(() ->
                        new IllegalArgumentException("Registro encontrado não localizado.")
                );

        Registro original = encontrado.getRegistroRelacionado();

        validarProprietarioEStatus(encontrado, original, idUsuario);

        original.setStatus("RESOLVIDO");
        encontrado.setStatus("CONFIRMADO");

        registroRepository.save(original);
        Registro relatoConfirmado = registroRepository.save(encontrado);

        List<Registro> outrosRelatos =
                registroRepository.findByRegistroRelacionado_IdRegistroAndStatus(
                        original.getIdRegistro(),
                        "AGUARDANDO"
                );

        for (Registro outroRelato : outrosRelatos) {
            outroRelato.setStatus("ENCERRADO");
            registroRepository.save(outroRelato);
        }

        return relatoConfirmado;
    }

    // Proprietário informa que o objeto encontrado não é dele
    @Transactional
    public Registro recusarEncontrado(Long idRegistroEncontrado, Long idUsuario) {

        Registro encontrado = registroRepository.findById(idRegistroEncontrado)
                .orElseThrow(() ->
                        new IllegalArgumentException("Registro encontrado não localizado.")
                );

        Registro original = encontrado.getRegistroRelacionado();

        validarProprietarioEStatus(encontrado, original, idUsuario);

        encontrado.setStatus("RECUSADO");

        return registroRepository.save(encontrado);
    }

    // Verifica se quem está respondendo é realmente o proprietário
    private void validarProprietarioEStatus(
            Registro encontrado,
            Registro original,
            Long idUsuario) {

        if (!"ENCONTRADO".equalsIgnoreCase(encontrado.getTipoRegistro())) {
            throw new IllegalArgumentException(
                    "Este registro não é uma comunicação de objeto encontrado."
            );
        }

        if (original == null) {
            throw new IllegalArgumentException(
                    "Este registro não está vinculado a um registro original."
            );
        }

        if (!Objects.equals(original.getUsuario().getIdUsuario(), idUsuario)) {
            throw new IllegalArgumentException(
                    "Somente o proprietário pode responder."
            );
        }

        if (!"AGUARDANDO".equalsIgnoreCase(encontrado.getStatus())) {
            throw new IllegalArgumentException(
                    "Este registro já recebeu uma resposta."
            );
        }

        if (!"ATIVO".equalsIgnoreCase(original.getStatus())) {
            throw new IllegalArgumentException(
                    "O registro original não está mais ativo."
            );
        }
    }

    // Exclui completamente os objetos que foram encontrados e confirmados
    @Transactional
    public int limparObjetosEncontradosConfirmados() {

        List<Registro> encontradosConfirmados =
                registroRepository.findByTipoRegistroIgnoreCaseAndStatusIgnoreCase(
                        "ENCONTRADO",
                        "CONFIRMADO"
                );

        Map<Long, Objeto> objetosParaExcluir = new LinkedHashMap<>();

        for (Registro registro : encontradosConfirmados) {
            Objeto objeto = registro.getObjeto();

            if (objeto != null && objeto.getIdObjeto() != null) {
                objetosParaExcluir.putIfAbsent(
                        objeto.getIdObjeto(),
                        objeto
                );
            }
        }

        return excluirObjetosERegistros(objetosParaExcluir);
    }

    // Exclui objetos que continuam perdidos e não possuem confirmação de encontro
    @Transactional
    public int limparObjetosPerdidos() {

        List<Registro> registrosEncontradosConfirmados =
                registroRepository.findByTipoRegistroIgnoreCaseAndStatusIgnoreCase(
                        "ENCONTRADO",
                        "CONFIRMADO"
                );

        Set<Long> idsObjetosJaEncontrados = new LinkedHashSet<>();

        for (Registro registro : registrosEncontradosConfirmados) {
            if (registro.getObjeto() != null &&
                    registro.getObjeto().getIdObjeto() != null) {

                idsObjetosJaEncontrados.add(
                        registro.getObjeto().getIdObjeto()
                );
            }
        }

        List<Registro> registrosPerdidosAtivos =
                registroRepository.findByTipoRegistroIgnoreCaseAndStatusIgnoreCase(
                        "PERDIDO",
                        "ATIVO"
                );

        Map<Long, Objeto> objetosParaExcluir = new LinkedHashMap<>();

        for (Registro registro : registrosPerdidosAtivos) {

            Objeto objeto = registro.getObjeto();

            if (objeto == null || objeto.getIdObjeto() == null) {
                continue;
            }

            // Preserva qualquer objeto que tenha encontro confirmado
            if (idsObjetosJaEncontrados.contains(objeto.getIdObjeto())) {
                continue;
            }

            objetosParaExcluir.putIfAbsent(
                    objeto.getIdObjeto(),
                    objeto
            );
        }

        return excluirObjetosERegistros(objetosParaExcluir);
    }

    // Exclui os registros, os objetos e as fotos correspondentes
    private int excluirObjetosERegistros(
            Map<Long, Objeto> objetosParaExcluir) {

        for (Objeto objeto : objetosParaExcluir.values()) {

            Long idObjeto = objeto.getIdObjeto();
            String foto = objeto.getFoto();

            registroRepository.desvincularRegistrosDoObjeto(idObjeto);

            registroRepository.deleteByObjeto_IdObjeto(idObjeto);

            objetoRepository.delete(objeto);

            if (foto != null && !foto.isBlank()) {

                TransactionSynchronizationManager.registerSynchronization(
                        new TransactionSynchronization() {
                            @Override
                            public void afterCommit() {
                                arquivoService.excluir(foto);
                            }
                        }
                );
            }
        }

        return objetosParaExcluir.size();
    }

    public void excluir(Long id) {
        registroRepository.deleteById(id);
    }
}