
import "./Objetos.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function ObjetosEncontrados() {
    const navigate = useNavigate();

    const idUsuarioLogado = sessionStorage.getItem("idUsuario");
    const tipoUsuarioLogado = sessionStorage.getItem("tipoUsuario");
    const ehAdmin = tipoUsuarioLogado === "ADMIN";

    const [objetos, setObjetos] = useState([]);
    const [registros, setRegistros] = useState([]);
    const [pesquisa, setPesquisa] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [limpandoEncontrados, setLimpandoEncontrados] = useState(false);
    const [mensagem, setMensagem] = useState("");

    useEffect(() => {
        if (!idUsuarioLogado) {
            navigate("/login");
        }
    }, [idUsuarioLogado, navigate]);

    // Busca objetos e registros
    useEffect(() => {
        async function buscarDados() {
            try {
                const token = sessionStorage.getItem("token");

                const [respostaObjetos, respostaRegistros] = await Promise.all([
                    fetch("http://localhost:8080/api/objetos", {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }),
                    fetch("http://localhost:8080/api/registros", {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    })
                ]);

                if (!respostaObjetos.ok || !respostaRegistros.ok) {
                    throw new Error("Erro ao buscar objetos encontrados.");
                }

                const dadosObjetos = await respostaObjetos.json();
                const dadosRegistros = await respostaRegistros.json();

                setObjetos(dadosObjetos);
                setRegistros(dadosRegistros);

            } catch (erro) {
                console.error("Erro ao buscar objetos encontrados:", erro);
            } finally {
                setCarregando(false);
            }
        }

        buscarDados();
    }, []);

    // Limpeza administrativa dos objetos encontrados e confirmados
    async function limparObjetosEncontrados() {
        const confirmar = window.confirm(
            "Tem certeza de que deseja excluir todos os objetos encontrados e confirmados? Essa ação também apagará os registros e as fotos associados. Os objetos que ainda estão perdidos serão mantidos."
        );

        if (!confirmar) {
            return;
        }

        try {
            setLimpandoEncontrados(true);
            setMensagem("");

            const token = sessionStorage.getItem("token");

            const resposta = await fetch(
                "http://localhost:8080/api/registros/admin/limpar-encontrados-confirmados",
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível realizar a limpeza.");
            }

            const quantidadeExcluida = await resposta.json();

            const idsObjetosExcluidos = registros
                .filter(
                    (registro) =>
                        registro.tipoRegistro === "ENCONTRADO" &&
                        registro.status === "CONFIRMADO"
                )
                .map((registro) => String(registro.objeto?.idObjeto));

            setObjetos((listaAtual) =>
                listaAtual.filter(
                    (objeto) =>
                        !idsObjetosExcluidos.includes(String(objeto.idObjeto))
                )
            );

            setRegistros((listaAtual) =>
                listaAtual.filter(
                    (registro) =>
                        !idsObjetosExcluidos.includes(
                            String(registro.objeto?.idObjeto)
                        )
                )
            );

            setMensagem(
                `${quantidadeExcluida} objeto(s) encontrado(s) e confirmado(s) foram excluídos.`
            );

        } catch (erro) {
            console.error("Erro ao limpar objetos encontrados:", erro);
            setMensagem("Erro ao excluir os objetos encontrados. Tente novamente.");
        } finally {
            setLimpandoEncontrados(false);
        }
    }

    // Filtra os objetos que tiveram o registro original resolvido
    const objetosEncontrados = objetos
        .map((objeto) => {
            const registroOriginal = registros.find(
                (registro) =>
                    String(registro.objeto?.idObjeto) === String(objeto.idObjeto) &&
                    registro.tipoRegistro === "PERDIDO" &&
                    !registro.registroRelacionado &&
                    registro.status === "RESOLVIDO"
            );

            if (!registroOriginal) {
                return null;
            }

            const relatoConfirmado = registros.find(
                (registro) =>
                    String(registro.registroRelacionado?.idRegistro) ===
                    String(registroOriginal.idRegistro) &&
                    registro.tipoRegistro === "ENCONTRADO" &&
                    registro.status === "CONFIRMADO"
            );

            if (!relatoConfirmado) {
                return null;
            }

            return {
                ...objeto,
                registroOriginal,
                relatoConfirmado
            };
        })
        .filter(Boolean)
        .filter((objeto) =>
            (objeto.nome || "")
                .toLowerCase()
                .includes(pesquisa.toLowerCase())
        );

    return (
        <main className="pagina-objetos">
            <Navbar />

            <div className="conteudo-objetos">

                <h1>Objetos encontrados</h1>

                <p className="descricao-objetos">
                    Consulte os objetos que foram encontrados e devolvidos
                    aos seus respectivos proprietários.
                </p>

                <div className="filtros-objetos">
                    <input
                        type="text"
                        placeholder="Pesquisar objeto..."
                        value={pesquisa}
                        onChange={(evento) => setPesquisa(evento.target.value)}
                    />
                </div>

                {ehAdmin && (
                    <button
                        type="button"
                        className="btn-limpar-encontrados"
                        onClick={limparObjetosEncontrados}
                        disabled={limpandoEncontrados}
                    >
                        {limpandoEncontrados
                            ? "Limpando..."
                            : "Limpar objetos encontrados"}
                    </button>
                )}

                {mensagem && <p>{mensagem}</p>}

                <div className="lista-objetos lista-objetos-encontrados">

                    {carregando ? (
                        <p>Carregando objetos encontrados...</p>
                    ) : objetosEncontrados.length === 0 ? (
                        <p>Nenhum objeto encontrado para consulta.</p>
                    ) : (
                        objetosEncontrados.map((objeto) => (
                            <article
                                className="card-objeto"
                                key={objeto.idObjeto}
                            >

                                {/* Informações básicas do objeto */}
                                <div className="dados-basicos-objeto-encontrado">

                                    <h2>{objeto.nome}</h2>

                                    <p>
                                        <strong>Categoria: </strong>
                                        {objeto.categoria?.nome || "Não informada"}
                                    </p>

                                    <p>
                                        <strong>Cor: </strong>
                                        {objeto.cor || "Não informada"}
                                    </p>

                                    <p>
                                        <strong>Marca: </strong>
                                        {objeto.marca || "Não informada"}
                                    </p>

                                    <p>
                                        <strong>Descrição: </strong>
                                        {objeto.descricao || "Sem descrição."}
                                    </p>

                                    {/* Foto logo abaixo da descrição */}
                                    {objeto.foto && (
                                        <img
                                            src={`http://localhost:8080${objeto.foto}`}
                                            alt={objeto.nome}
                                            className="imagem-objeto"
                                        />
                                    )}

                                </div>

                                {/* Informações sobre onde o objeto foi perdido */}
                                <div className="relato-encontrado">

                                    <h3>Informações do objeto perdido</h3>

                                    <p>
                                        <strong>Local onde foi perdido: </strong>
                                        {objeto.registroOriginal.localOcorrencia?.nome}
                                    </p>

                                    <p>
                                        <strong>Data em que foi perdido: </strong>
                                        {objeto.registroOriginal.dataOcorrencia
                                            ? new Date(
                                                objeto.registroOriginal.dataOcorrencia
                                            ).toLocaleString("pt-BR")
                                            : "Não informada"}
                                    </p>

                                </div>

                                {/* Informações sobre onde o objeto foi encontrado */}
                                <div className="relato-encontrado">

                                    <h3>Informações de onde foi encontrado</h3>

                                    <p>
                                        <strong>Quem encontrou: </strong>
                                        {objeto.relatoConfirmado.usuario?.nome || "Usuário"}
                                    </p>

                                    <p>
                                        <strong>Local onde foi encontrado: </strong>
                                        {objeto.relatoConfirmado.localOcorrencia?.nome}
                                    </p>

                                    <p>
                                        <strong>Data em que foi encontrado: </strong>
                                        {objeto.relatoConfirmado.dataOcorrencia
                                            ? new Date(
                                                objeto.relatoConfirmado.dataOcorrencia
                                            ).toLocaleString("pt-BR")
                                            : "Não informada"}
                                    </p>

                                    <p>
                                        <strong>Observação: </strong>
                                        {objeto.relatoConfirmado.observacao ||
                                            "Nenhuma observação."}
                                    </p>

                                </div>

                            </article>
                        ))
                    )}

                </div>
            </div>
        </main>
    );
}

export default ObjetosEncontrados;