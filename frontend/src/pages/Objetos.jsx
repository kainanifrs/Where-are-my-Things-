
import "./Objetos.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Objetos() {
    const navigate = useNavigate();

    const idUsuarioLogado = sessionStorage.getItem("idUsuario");

    const [pesquisa, setPesquisa] = useState("");
    const [objetos, setObjetos] = useState([]);
    const [registros, setRegistros] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [locais, setLocais] = useState([]);

    const [tipoSelecionado, setTipoSelecionado] = useState("");
    const [categoriaSelecionada, setCategoriaSelecionada] = useState("");
    const [localSelecionado, setLocalSelecionado] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [objetoEditando, setObjetoEditando] = useState(null);
    const [dadosEdicao, setDadosEdicao] = useState({});
    const [mensagem, setMensagem] = useState("");

    useEffect(() => {
        if (!idUsuarioLogado) {
            navigate("/login");
        }
    }, []);

    // Busca os objetos
    useEffect(() => {
        async function buscarObjetos() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch(
                    "http://localhost:8080/api/objetos",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar objetos.");
                }

                const dados = await resposta.json();
                setObjetos(dados);

            } catch (erro) {
                console.error("Erro ao buscar objetos:", erro);
            } finally {
                setCarregando(false);
            }
        }

        buscarObjetos();
    }, []);

    // Busca os registros
    useEffect(() => {
        async function buscarRegistros() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch(
                    "http://localhost:8080/api/registros",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar registros.");
                }

                const dados = await resposta.json();
                setRegistros(dados);

            } catch (erro) {
                console.error("Erro ao buscar registros:", erro);
            }
        }

        buscarRegistros();
    }, []);

    // Busca categorias ativas
    useEffect(() => {
        async function buscarCategorias() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch(
                    "http://localhost:8080/api/categorias/ativas",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar categorias.");
                }

                const dados = await resposta.json();
                setCategorias(dados);

            } catch (erro) {
                console.error("Erro ao buscar categorias:", erro);
            }
        }

        buscarCategorias();
    }, []);

    // Busca locais ativos
    useEffect(() => {
        async function buscarLocais() {
            try {
                const token = sessionStorage.getItem("token");

                const resposta = await fetch(
                    "http://localhost:8080/api/locais/ativos",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar locais.");
                }

                const dados = await resposta.json();
                setLocais(dados);

            } catch (erro) {
                console.error("Erro ao buscar locais:", erro);
            }
        }

        buscarLocais();
    }, []);

    // Abre o formulário de edição
    function iniciarEdicao(objeto) {
        setObjetoEditando(objeto);

        setDadosEdicao({
            nome: objeto.nome || "",
            descricao: objeto.descricao || "",
            marca: objeto.marca || "",
            cor: objeto.cor || "",
            idCategoria: objeto.categoria?.idCategoria || ""
        });

        setMensagem("");
    }

    // Atualiza os campos do formulário
    function alterarCampo(evento) {
        const { name, value } = evento.target;

        setDadosEdicao((anterior) => ({
            ...anterior,
            [name]: value
        }));
    }

    // Salva as alterações
    async function salvarEdicao(evento) {
        evento.preventDefault();

        try {
            const token = sessionStorage.getItem("token");

            const categoriaSelecionadaEdicao = categorias.find(
                (categoria) =>
                    String(categoria.idCategoria) ===
                    String(dadosEdicao.idCategoria)
            );

            if (!categoriaSelecionadaEdicao) {
                setMensagem("Selecione uma categoria válida.");
                return;
            }

            const resposta = await fetch(
                `http://localhost:8080/api/objetos/${objetoEditando.idObjeto}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        nome: dadosEdicao.nome,
                        descricao: dadosEdicao.descricao,
                        marca: dadosEdicao.marca,
                        cor: dadosEdicao.cor,
                        foto: objetoEditando.foto || null,
                        categoria: {
                            idCategoria: Number(dadosEdicao.idCategoria)
                        }
                    })
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível editar o objeto.");
            }

            setObjetos((anteriores) =>
                anteriores.map((objeto) =>
                    objeto.idObjeto === objetoEditando.idObjeto
                        ? {
                            ...objeto,
                            nome: dadosEdicao.nome,
                            descricao: dadosEdicao.descricao,
                            marca: dadosEdicao.marca,
                            cor: dadosEdicao.cor,
                            categoria: categoriaSelecionadaEdicao
                        }
                        : objeto
                )
            );

            setObjetoEditando(null);
            setMensagem("Objeto atualizado com sucesso!");

        } catch (erro) {
            console.error("Erro ao editar objeto:", erro);
            setMensagem("Erro ao editar objeto. Tente novamente.");
        }
    }

    // Exclui o objeto e seus registros
    async function excluirObjeto(objeto) {
        const confirmar = window.confirm(
            `Deseja realmente excluir o objeto "${objeto.nome}"? Todos os registros relacionados a ele também serão excluídos.`
        );

        if (!confirmar) {
            return;
        }

        try {
            const token = sessionStorage.getItem("token");

            const resposta = await fetch(
                `http://localhost:8080/api/objetos/${objeto.idObjeto}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível excluir o objeto.");
            }

            setObjetos((anteriores) =>
                anteriores.filter(
                    (item) => item.idObjeto !== objeto.idObjeto
                )
            );

            setRegistros((anteriores) =>
                anteriores.filter(
                    (registro) =>
                        String(registro.objeto?.idObjeto) !==
                        String(objeto.idObjeto)
                )
            );

            if (objetoEditando?.idObjeto === objeto.idObjeto) {
                setObjetoEditando(null);
            }

            setMensagem("Objeto excluído com sucesso!");

        } catch (erro) {
            console.error("Erro ao excluir objeto:", erro);
            setMensagem("Erro ao excluir objeto. Tente novamente.");
        }
    }

    // Marca o registro como encontrado
    async function marcarComoEncontrado(registro) {
        const confirmar = window.confirm(
            `Você encontrou o objeto "${registro.objeto?.nome}"? O registro será marcado como resolvido.`
        );

        if (!confirmar) {
            return;
        }

        try {
            const token = sessionStorage.getItem("token");

            const resposta = await fetch(
                `http://localhost:8080/api/registros/${registro.idRegistro}/encontrado`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível atualizar o registro.");
            }

            const registroAtualizado = await resposta.json();

            setRegistros((anteriores) =>
                anteriores.map((item) =>
                    item.idRegistro === registro.idRegistro
                        ? registroAtualizado
                        : item
                )
            );

            setMensagem("Objeto marcado como encontrado com sucesso!");

        } catch (erro) {
            console.error("Erro ao marcar objeto como encontrado:", erro);
            setMensagem("Erro ao atualizar o registro. Tente novamente.");
        }
    }

    // Aplicação dos filtros
    const objetosFiltrados = objetos.filter((objeto) => {
        const correspondePesquisa = objeto.nome
            .toLowerCase()
            .includes(pesquisa.toLowerCase());

        const correspondeTipo =
            tipoSelecionado === "" ||
            registros.some((registro) =>
                String(registro.objeto.idObjeto) === String(objeto.idObjeto) &&
                registro.tipoRegistro === tipoSelecionado
            );

        const correspondeCategoria =
            categoriaSelecionada === "" ||
            String(objeto.categoria?.idCategoria) ===
            String(categoriaSelecionada);

        const correspondeLocal =
            localSelecionado === "" ||
            registros.some((registro) =>
                String(registro.objeto.idObjeto) === String(objeto.idObjeto) &&
                String(registro.localOcorrencia?.idLocal) ===
                String(localSelecionado)
            );

        return correspondePesquisa &&
            correspondeTipo &&
            correspondeCategoria &&
            correspondeLocal;
    });

    return (
        <main className="pagina-objetos">
            <Navbar />

            <div className="conteudo-objetos">

                <h1>Objetos perdidos e encontrados</h1>

                <button
                    className="btn-cadastrar-objeto"
                    onClick={() => navigate("/cadastrar-objeto")}
                >
                    + Cadastrar objeto
                </button>

                <p className="descricao-objetos">
                    Confira os objetos registrados na plataforma e encontre
                    aquilo que você está procurando.
                </p>

                {mensagem && (
                    <p className="mensagem-objetos">{mensagem}</p>
                )}

                <div className="filtros-objetos">

                    <input
                        type="text"
                        placeholder="Pesquisar objeto..."
                        value={pesquisa}
                        onChange={(evento) => setPesquisa(evento.target.value)}
                    />

                    <select
                        value={tipoSelecionado}
                        onChange={(evento) => setTipoSelecionado(evento.target.value)}
                    >
                        <option value="">Todos os tipos</option>
                        <option value="PERDIDO">Perdido</option>
                        <option value="ENCONTRADO">Encontrado</option>
                    </select>

                    <select
                        value={categoriaSelecionada}
                        onChange={(evento) =>
                            setCategoriaSelecionada(evento.target.value)
                        }
                    >
                        <option value="">Todas as categorias</option>

                        {categorias.map((categoria) => (
                            <option
                                key={categoria.idCategoria}
                                value={categoria.idCategoria}
                            >
                                {categoria.nome}
                            </option>
                        ))}
                    </select>

                    <select
                        value={localSelecionado}
                        onChange={(evento) => setLocalSelecionado(evento.target.value)}
                    >
                        <option value="">Todos os locais</option>

                        {locais.map((local) => (
                            <option key={local.idLocal} value={local.idLocal}>
                                {local.nome}
                            </option>
                        ))}
                    </select>

                </div>

                <div className="lista-objetos">

                    {carregando ? (
                        <p>Carregando objetos...</p>
                    ) : objetosFiltrados.length === 0 ? (
                        <p>Nenhum objeto encontrado.</p>
                    ) : (
                        objetosFiltrados.map((objeto) => {

                            const pertenceAoUsuario =
                                String(objeto.usuario?.idUsuario) ===
                                String(idUsuarioLogado);

                            const registrosDoObjeto = registros.filter(
                                (registro) =>
                                    String(registro.objeto?.idObjeto) ===
                                    String(objeto.idObjeto)
                            );

                            return (
                                <article
                                    className="card-objeto"
                                    key={objeto.idObjeto}
                                >

                                    {registrosDoObjeto.map((registro) => {

                                        const registroDoUsuario =
                                            String(registro.usuario?.idUsuario) ===
                                            String(idUsuarioLogado);

                                        const podeMarcarComoEncontrado =
                                            registroDoUsuario &&
                                            registro.tipoRegistro === "PERDIDO" &&
                                            registro.status === "ATIVO";

                                        return (
                                            <div key={registro.idRegistro}>

                                                <span
                                                    className={`etiqueta-tipo ${
                                                        registro.tipoRegistro === "PERDIDO"
                                                            ? "perdido"
                                                            : "encontrado"
                                                    }`}
                                                >
                                                    {registro.tipoRegistro}
                                                </span>

                                                {registro.status === "RESOLVIDO" && (
                                                    <span className="status-resolvido">
                                                        RESOLVIDO
                                                    </span>
                                                )}

                                                <p>
                                                    <strong>Local: </strong>
                                                    {registro.localOcorrencia?.nome}
                                                </p>

                                                {podeMarcarComoEncontrado && (
                                                    <button
                                                        type="button"
                                                        className="btn-encontrado-objeto"
                                                        onClick={() =>
                                                            marcarComoEncontrado(registro)
                                                        }
                                                    >
                                                        Marcar como encontrado
                                                    </button>
                                                )}

                                            </div>
                                        );
                                    })}

                                    <h2>{objeto.nome}</h2>

                                    <p>
                                        <strong>Categoria: </strong>
                                        {objeto.categoria?.nome}
                                    </p>

                                    <p>
                                        <strong>Cor: </strong>
                                        {objeto.cor}
                                    </p>

                                    <p>
                                        <strong>Marca: </strong>
                                        {objeto.marca}
                                    </p>

                                    <p>
                                        <strong>Descrição: </strong>
                                        {objeto.descricao}
                                    </p>

                                    {pertenceAoUsuario && (
                                        <div className="acoes-objeto">

                                            <button
                                                type="button"
                                                className="btn-editar-objeto"
                                                onClick={() => iniciarEdicao(objeto)}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                className="btn-excluir-objeto"
                                                onClick={() => excluirObjeto(objeto)}
                                            >
                                                Excluir
                                            </button>

                                        </div>
                                    )}

                                    {objetoEditando?.idObjeto === objeto.idObjeto && (
                                        <form
                                            className="form-editar-objeto"
                                            onSubmit={salvarEdicao}
                                        >
                                            <h3>Editar objeto</h3>

                                            <label>Nome:</label>
                                            <input
                                                type="text"
                                                name="nome"
                                                value={dadosEdicao.nome}
                                                onChange={alterarCampo}
                                                required
                                            />

                                            <label>Descrição:</label>
                                            <textarea
                                                name="descricao"
                                                value={dadosEdicao.descricao}
                                                onChange={alterarCampo}
                                            />

                                            <label>Marca:</label>
                                            <input
                                                type="text"
                                                name="marca"
                                                value={dadosEdicao.marca}
                                                onChange={alterarCampo}
                                            />

                                            <label>Cor:</label>
                                            <input
                                                type="text"
                                                name="cor"
                                                value={dadosEdicao.cor}
                                                onChange={alterarCampo}
                                            />

                                            <label>Categoria:</label>
                                            <select
                                                name="idCategoria"
                                                value={dadosEdicao.idCategoria}
                                                onChange={alterarCampo}
                                                required
                                            >
                                                <option value="">
                                                    Selecione uma categoria
                                                </option>

                                                {categorias.map((categoria) => (
                                                    <option
                                                        key={categoria.idCategoria}
                                                        value={categoria.idCategoria}
                                                    >
                                                        {categoria.nome}
                                                    </option>
                                                ))}
                                            </select>

                                            <button type="submit">
                                                Salvar alterações
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setObjetoEditando(null)}
                                            >
                                                Cancelar
                                            </button>

                                        </form>
                                    )}

                                </article>
                            );
                        })
                    )}

                </div>
            </div>
        </main>
    );
}

export default Objetos;