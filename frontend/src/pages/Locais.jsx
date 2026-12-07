
import "./Categorias.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Locais() {
    const navigate = useNavigate();

    const nomeUsuario = sessionStorage.getItem("nomeUsuario");
    const tipoUsuario = sessionStorage.getItem("tipoUsuario");
    const token = sessionStorage.getItem("token");

    const [locais, setLocais] = useState([]);
    const [nomeLocal, setNomeLocal] = useState("");
    const [carregando, setCarregando] = useState(true);

    async function buscarLocais() {
        try {
            const resposta = await fetch("http://localhost:8080/api/locais", {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!resposta.ok) {
                throw new Error("Erro ao buscar locais.");
            }

            const dados = await resposta.json();
            setLocais(dados);

        } catch (erro) {
            alert(erro.message);
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        if (!sessionStorage.getItem("idUsuario")) {
            navigate("/login");
            return;
        }

        if (tipoUsuario !== "ADMIN") {
            navigate("/objetos");
            return;
        }

        buscarLocais();
    }, []);

    async function cadastrarLocal(evento) {
        evento.preventDefault();

        if (!nomeLocal.trim()) {
            alert("Informe o nome do local.");
            return;
        }

        try {
            const resposta = await fetch("http://localhost:8080/api/locais", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    nome: nomeLocal.trim()
                })
            });

            if (!resposta.ok) {
                throw new Error("Não foi possível cadastrar o local.");
            }

            setNomeLocal("");
            await buscarLocais();

            alert("Local cadastrado com sucesso!");

        } catch (erro) {
            alert(erro.message);
        }
    }

    async function editarLocal(local) {
        const novoNome = prompt("Digite o novo nome do local:", local.nome);

        if (!novoNome || !novoNome.trim()) {
            return;
        }

        try {
            const resposta = await fetch(
                `http://localhost:8080/api/locais/${local.idLocal}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        nome: novoNome.trim()
                    })
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível editar o local.");
            }

            await buscarLocais();
            alert("Local atualizado com sucesso!");

        } catch (erro) {
            alert(erro.message);
        }
    }

    async function alterarSituacao(local, ativo) {
        const acao = ativo ? "ativar" : "desativar";

        if (!window.confirm(`Tem certeza que deseja ${acao} este local?`)) {
            return;
        }

        try {
            const resposta = await fetch(
                `http://localhost:8080/api/locais/${local.idLocal}/situacao?ativo=${ativo}`,
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error(`Não foi possível ${acao} o local.`);
            }

            await buscarLocais();
            alert(`Local ${ativo ? "ativado" : "desativado"} com sucesso!`);

        } catch (erro) {
            alert(erro.message);
        }
    }

    async function excluirLocal(local) {
        if (!window.confirm(`Deseja excluir definitivamente o local "${local.nome}"?`)) {
            return;
        }

        try {
            const resposta = await fetch(
                `http://localhost:8080/api/locais/${local.idLocal}`,
                {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error(
                    "Não foi possível excluir. Verifique se existem registros associados a este local."
                );
            }

            await buscarLocais();
            alert("Local excluído com sucesso!");

        } catch (erro) {
            alert(erro.message);
        }
    }

    return (
        <main className="pagina-categorias">

            <header className="cabecalho-categorias">
                <div>
                    <h2>Where are my Things</h2>
                    <p>Gerenciamento administrativo</p>
                </div>

                <div className="usuario-logado">
                    <span>Olá, {nomeUsuario}!</span>

                    <button onClick={() => {
                        sessionStorage.clear();
                        navigate("/login");
                    }}>
                        Sair
                    </button>
                </div>
            </header>

            <div className="conteudo-categorias">

                <h1>Gerenciar locais</h1>

                <p className="descricao-categorias">
                    Cadastre, edite, ative e desative os locais disponíveis
                    para os registros de objetos.
                </p>

                <form
                    className="formulario-categoria"
                    onSubmit={cadastrarLocal}
                >
                    <input
                        type="text"
                        placeholder="Digite o nome do local..."
                        value={nomeLocal}
                        onChange={(evento) => setNomeLocal(evento.target.value)}
                    />

                    <button type="submit">
                        Cadastrar local
                    </button>
                </form>

                <h2 className="titulo-lista-categorias">
                    Locais cadastrados
                </h2>

                <div className="lista-categorias">

                    {carregando ? (
                        <p>Carregando locais...</p>

                    ) : locais.length === 0 ? (
                        <p>Nenhum local cadastrado.</p>

                    ) : (
                        locais.map((local) => (
                            <article
                                className="card-categoria"
                                key={local.idLocal}
                            >
                                <div>
                                    <h3>{local.nome}</h3>

                                    <p>
                                        Situação: {local.ativo ? "Ativo" : "Inativo"}
                                    </p>
                                </div>

                                <div className="acoes-categoria">

                                    <button onClick={() => editarLocal(local)}>
                                        Editar
                                    </button>

                                    <button
                                        onClick={() => alterarSituacao(local, !local.ativo)}
                                    >
                                        {local.ativo ? "Desativar" : "Ativar"}
                                    </button>

                                    <button onClick={() => excluirLocal(local)}>
                                        Excluir
                                    </button>

                                </div>
                            </article>
                        ))
                    )}

                </div>

                <button onClick={() => navigate("/categorias")}>
                    Voltar para categorias
                </button>

            </div>
        </main>
    );
}

export default Locais;