
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

const API_URL = "http://localhost:8080";

function Navbar() {
    const navigate = useNavigate();

    const idUsuario = sessionStorage.getItem("idUsuario");
    const tipoUsuario = sessionStorage.getItem("tipoUsuario");

    const [nomeExibido, setNomeExibido] = useState(
        sessionStorage.getItem("nomeUsuario") || "Usuário"
    );

    const [popupAberto, setPopupAberto] = useState(false);
    const [telaAtiva, setTelaAtiva] = useState("inicio");

    const [dadosUsuario, setDadosUsuario] = useState({
        nome: "",
        email: "",
        telefone: ""
    });

    const [senhaAtual, setSenhaAtual] = useState("");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");

    const [mensagem, setMensagem] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    function obterToken() {
        return sessionStorage.getItem("token");
    }

    function limparMensagens() {
        setMensagem("");
        setErro("");
    }

    // Extrai uma mensagem amigável da resposta do servidor
    async function obterMensagemErro(resposta, mensagemPadrao) {
        try {
            const dados = await resposta.json();

            return (
                dados.detail ||
                dados.message ||
                dados.mensagem ||
                mensagemPadrao
            );
        } catch {
            return mensagemPadrao;
        }
    }

    function sair() {
        sessionStorage.clear();
        navigate("/login");
    }

    function voltarInicio() {
        setTelaAtiva("inicio");
        limparMensagens();
        setSenhaAtual("");
        setNovaSenha("");
        setConfirmarSenha("");
    }

    async function abrirEdicao() {
        limparMensagens();
        setCarregando(true);

        try {
            const resposta = await fetch(
                `${API_URL}/api/usuarios/${idUsuario}`,
                {
                    headers: {
                        Authorization: `Bearer ${obterToken()}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error(
                    await obterMensagemErro(
                        resposta,
                        "Não foi possível carregar seus dados."
                    )
                );
            }

            const usuario = await resposta.json();

            setDadosUsuario({
                nome: usuario.nome || "",
                email: usuario.email || "",
                telefone: usuario.telefone || ""
            });

            setTelaAtiva("editar");
        } catch (error) {
            setErro(error.message);
        } finally {
            setCarregando(false);
        }
    }

    async function salvarDados(event) {
        event.preventDefault();
        limparMensagens();

        if (!dadosUsuario.nome.trim() || !dadosUsuario.email.trim()) {
            setErro("Nome e email são obrigatórios.");
            return;
        }

        setCarregando(true);

        try {
            const resposta = await fetch(
                `${API_URL}/api/usuarios/${idUsuario}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${obterToken()}`
                    },
                    body: JSON.stringify(dadosUsuario)
                }
            );

            if (!resposta.ok) {
                throw new Error(
                    await obterMensagemErro(
                        resposta,
                        "Não foi possível atualizar os dados."
                    )
                );
            }

            const usuarioAtualizado = await resposta.json();

            sessionStorage.setItem("nomeUsuario", usuarioAtualizado.nome);
            setNomeExibido(usuarioAtualizado.nome);

            setMensagem("Seus dados foram atualizados com sucesso!");
        } catch (error) {
            setErro(error.message);
        } finally {
            setCarregando(false);
        }
    }

    async function salvarNovaSenha(event) {
        event.preventDefault();
        limparMensagens();

        if (!senhaAtual || !novaSenha || !confirmarSenha) {
            setErro("Preencha todos os campos.");
            return;
        }

        if (novaSenha !== confirmarSenha) {
            setErro("A confirmação da nova senha não corresponde.");
            return;
        }

        // Valida os critérios da senha antes de enviar ao backend
        const senhaValida =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,16}$/.test(novaSenha);

        if (!senhaValida) {
            setErro(
                "A nova senha deve ter entre 8 e 16 caracteres, incluindo letra maiúscula, letra minúscula, número e caractere especial."
            );
            return;
        }

        setCarregando(true);

        try {
            const resposta = await fetch(
                `${API_URL}/api/usuarios/${idUsuario}/senha`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${obterToken()}`
                    },
                    body: JSON.stringify({
                        senhaAtual,
                        novaSenha
                    })
                }
            );

            if (!resposta.ok) {
                throw new Error(
                    await obterMensagemErro(
                        resposta,
                        "Não foi possível alterar a senha. Confira sua senha atual e tente novamente."
                    )
                );
            }

            setSenhaAtual("");
            setNovaSenha("");
            setConfirmarSenha("");

            setMensagem("Senha alterada com sucesso!");
        } catch (error) {
            setErro(error.message);
        } finally {
            setCarregando(false);
        }
    }

    async function excluirConta() {
        const confirmou = window.confirm(
            "Tem certeza de que deseja excluir sua conta permanentemente? Seus objetos cadastrados também serão excluídos. Essa ação não poderá ser desfeita."
        );

        if (!confirmou) {
            return;
        }

        limparMensagens();
        setCarregando(true);

        try {
            const resposta = await fetch(
                `${API_URL}/api/usuarios/${idUsuario}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${obterToken()}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error(
                    await obterMensagemErro(
                        resposta,
                        "Não foi possível excluir a conta."
                    )
                );
            }

            sessionStorage.clear();
            navigate("/login");
        } catch (error) {
            setErro(error.message);
        } finally {
            setCarregando(false);
        }
    }

    return (
        <header className="cabecalho-principal">

            <div className="identidade-site">
                <h1>Where Are My Things?</h1>
                <p>
                    Encontre o que você perdeu. Ajude alguém a encontrar o que procura.
                </p>
            </div>

            <nav className="menu-principal">

                <Link to="/">Início</Link>

                <Link to="/objetos">Objetos Perdidos</Link>

                <Link to="/objetos-encontrados">Objetos Encontrados</Link>

                {idUsuario && (
                    <Link to="/cadastrar-objeto">
                        Cadastrar objeto perdido
                    </Link>
                )}

                {tipoUsuario === "ADMIN" && (
                    <>
                        <Link to="/categorias">
                            Gerenciar categorias
                        </Link>

                        <Link to="/locais">
                            Gerenciar locais
                        </Link>
                    </>
                )}

                {!idUsuario ? (
                    <Link to="/login">
                        Entrar / Cadastrar
                    </Link>
                ) : (
                    <div className="usuario-menu">

                        <button
                            type="button"
                            className="botao-perfil"
                            onClick={() => {
                                setPopupAberto(!popupAberto);
                                voltarInicio();
                            }}
                            aria-label="Abrir menu da conta"
                            aria-expanded={popupAberto}
                        >
                            <span className="icone-perfil">👤</span>
                        </button>

                        {popupAberto && (
                            <div className="popup-conta">

                                <div className="popup-conta-cabecalho">
                                    <span className="icone-perfil-grande">
                                        👤
                                    </span>

                                    <div>
                                        <h3>Minha conta</h3>
                                        <p>{nomeExibido}</p>
                                    </div>
                                </div>

                                {telaAtiva === "inicio" && (
                                    <>
                                        <div className="popup-conta-info">
                                            <p>
                                                <strong>Tipo de conta:</strong>{" "}
                                                {tipoUsuario}
                                            </p>
                                        </div>

                                        <div className="popup-conta-acoes">

                                            <button
                                                type="button"
                                                onClick={abrirEdicao}
                                                disabled={carregando}
                                            >
                                                Editar meus dados
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    limparMensagens();
                                                    setTelaAtiva("senha");
                                                }}
                                            >
                                                Alterar senha
                                            </button>

                                            <button
                                                type="button"
                                                className="botao-excluir-conta"
                                                onClick={() => {
                                                    limparMensagens();
                                                    setTelaAtiva("excluir");
                                                }}
                                            >
                                                Excluir conta
                                            </button>

                                            <button
                                                type="button"
                                                className="botao-sair-conta"
                                                onClick={sair}
                                            >
                                                Sair da conta
                                            </button>

                                        </div>
                                    </>
                                )}

                                {telaAtiva === "editar" && (
                                    <div className="popup-formulario">
                                        <h3>Editar meus dados</h3>

                                        <form onSubmit={salvarDados}>
                                            <label>Nome</label>
                                            <input
                                                type="text"
                                                value={dadosUsuario.nome}
                                                onChange={(e) =>
                                                    setDadosUsuario({
                                                        ...dadosUsuario,
                                                        nome: e.target.value
                                                    })
                                                }
                                                required
                                            />

                                            <label>Email</label>
                                            <input
                                                type="email"
                                                value={dadosUsuario.email}
                                                onChange={(e) =>
                                                    setDadosUsuario({
                                                        ...dadosUsuario,
                                                        email: e.target.value
                                                    })
                                                }
                                                required
                                            />

                                            <label>Telefone</label>
                                            <input
                                                type="text"
                                                value={dadosUsuario.telefone}
                                                onChange={(e) =>
                                                    setDadosUsuario({
                                                        ...dadosUsuario,
                                                        telefone: e.target.value
                                                    })
                                                }
                                            />

                                            <button type="submit" disabled={carregando}>
                                                {carregando ? "Salvando..." : "Salvar alterações"}
                                            </button>
                                        </form>

                                        <button type="button" onClick={voltarInicio}>
                                            Voltar
                                        </button>
                                    </div>
                                )}

                                {telaAtiva === "senha" && (
                                    <div className="popup-formulario">
                                        <h3>Alterar senha</h3>

                                        <form onSubmit={salvarNovaSenha}>
                                            <label>Senha atual</label>
                                            <input
                                                type="password"
                                                value={senhaAtual}
                                                onChange={(e) => setSenhaAtual(e.target.value)}
                                                required
                                            />

                                            <label>Nova senha</label>
                                            <input
                                                type="password"
                                                value={novaSenha}
                                                onChange={(e) => setNovaSenha(e.target.value)}
                                                required
                                            />

                                            <label>Confirmar nova senha</label>
                                            <input
                                                type="password"
                                                value={confirmarSenha}
                                                onChange={(e) => setConfirmarSenha(e.target.value)}
                                                required
                                            />

                                            <button type="submit" disabled={carregando}>
                                                {carregando ? "Salvando..." : "Alterar senha"}
                                            </button>
                                        </form>

                                        <button type="button" onClick={voltarInicio}>
                                            Voltar
                                        </button>
                                    </div>
                                )}

                                {telaAtiva === "excluir" && (
                                    <div className="popup-formulario">
                                        <h3>Excluir minha conta</h3>

                                        <p>
                                            A exclusão é permanente. Seus objetos cadastrados
                                            também serão excluídos.
                                        </p>

                                        <button
                                            type="button"
                                            onClick={excluirConta}
                                            disabled={carregando}
                                        >
                                            {carregando ? "Excluindo..." : "Confirmar exclusão"}
                                        </button>

                                        <button type="button" onClick={voltarInicio}>
                                            Cancelar
                                        </button>
                                    </div>
                                )}

                                {mensagem && (
                                    <p className="mensagem-sucesso">
                                        {mensagem}
                                    </p>
                                )}

                                {erro && (
                                    <p className="mensagem-erro">
                                        {erro}
                                    </p>
                                )}

                            </div>
                        )}
                    </div>
                )}

            </nav>

        </header>
    );
}

export default Navbar;