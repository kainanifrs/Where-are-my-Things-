
import "./Categorias.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Categorias() {
    const navigate = useNavigate();

    const tipoUsuario = sessionStorage.getItem("tipoUsuario");
    const token = sessionStorage.getItem("token");

    const [categorias, setCategorias] = useState([]);
    const [nomeCategoria, setNomeCategoria] = useState("");
    const [carregando, setCarregando] = useState(true);

    // Verificar se o usuário está logado e se é ADMIN
    useEffect(() => {
        if (!sessionStorage.getItem("idUsuario")) {
            navigate("/login");
            return;
        }

        if (tipoUsuario !== "ADMIN") {
            navigate("/objetos");
        }
    }, []);

    // Buscar categorias
    useEffect(() => {
        async function buscarCategorias() {
            try {
                const resposta = await fetch(
                    "http://localhost:8080/api/categorias",
                    {
                        headers: {
                            "Authorization": `Bearer ${token}`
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
            } finally {
                setCarregando(false);
            }
        }

        buscarCategorias();
    }, []);

    // Cadastrar categoria
    async function cadastrarCategoria(evento) {
        evento.preventDefault();

        if (!nomeCategoria.trim()) {
            alert("Informe o nome da categoria.");
            return;
        }

        try {
            const resposta = await fetch(
                "http://localhost:8080/api/categorias",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        nome: nomeCategoria
                    })
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível cadastrar a categoria.");
            }

            const novaCategoria = await resposta.json();

            setCategorias([...categorias, novaCategoria]);
            setNomeCategoria("");

            alert("Categoria cadastrada com sucesso!");

        } catch (erro) {
            alert(erro.message);
        }
    }

    // Editar categoria
    async function editarCategoria(categoria) {
        const novoNome = prompt(
            "Digite o novo nome da categoria:",
            categoria.nome
        );

        if (!novoNome || !novoNome.trim()) {
            return;
        }

        try {
            const resposta = await fetch(
                `http://localhost:8080/api/categorias/${categoria.idCategoria}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        nome: novoNome
                    })
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível editar a categoria.");
            }

            const categoriaAtualizada = await resposta.json();

            setCategorias(categorias.map((item) =>
                item.idCategoria === categoriaAtualizada.idCategoria
                    ? categoriaAtualizada
                    : item
            ));

            alert("Categoria atualizada com sucesso!");

        } catch (erro) {
            alert(erro.message);
        }
    }

    // Desativar categoria
    async function desativarCategoria(idCategoria) {
        const confirmar = window.confirm(
            "Tem certeza que deseja desativar esta categoria?"
        );

        if (!confirmar) {
            return;
        }

        try {
            const resposta = await fetch(
                `http://localhost:8080/api/categorias/${idCategoria}/desativar`,
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível desativar a categoria.");
            }

            setCategorias(categorias.map((categoria) =>
                categoria.idCategoria === idCategoria
                    ? { ...categoria, ativa: false }
                    : categoria
            ));

            alert("Categoria desativada com sucesso!");

        } catch (erro) {
            alert(erro.message);
        }
    }

    // Ativar categoria
    async function ativarCategoria(idCategoria) {
        try {
            const resposta = await fetch(
                `http://localhost:8080/api/categorias/${idCategoria}/ativar`,
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível ativar a categoria.");
            }

            setCategorias(categorias.map((categoria) =>
                categoria.idCategoria === idCategoria
                    ? { ...categoria, ativa: true }
                    : categoria
            ));

            alert("Categoria ativada com sucesso!");

        } catch (erro) {
            alert(erro.message);
        }
    }

    // Remover categoria
    async function removerCategoria(idCategoria) {
        const confirmar = window.confirm(
            "Tem certeza que deseja remover permanentemente esta categoria? Essa ação não poderá ser desfeita."
        );

        if (!confirmar) {
            return;
        }

        try {
            const resposta = await fetch(
                `http://localhost:8080/api/categorias/${idCategoria}`,
                {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                const erro = await resposta.json().catch(() => null);

                throw new Error(
                    erro?.message || "Não foi possível remover a categoria."
                );
            }

            setCategorias(categorias.filter(
                (categoria) => categoria.idCategoria !== idCategoria
            ));

            alert("Categoria removida com sucesso!");

        } catch (erro) {
            alert(erro.message);
        }
    }

    // Limpar todas as categorias
    async function limparTodasCategorias() {
        if (categorias.length === 0) {
            alert("Não existem categorias cadastradas para limpar.");
            return;
        }

        const confirmar = window.confirm(
            "ATENÇÃO!\n\nTem certeza que deseja excluir TODAS as categorias?\n\nTodos os objetos vinculados às categorias e seus respectivos registros também serão apagados permanentemente.\n\nEssa ação não poderá ser desfeita."
        );

        if (!confirmar) {
            return;
        }

        try {
            const resposta = await fetch(
                "http://localhost:8080/api/categorias/limpar",
                {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível limpar as categorias.");
            }

            setCategorias([]);

            alert("Todas as categorias e seus objetos associados foram removidos com sucesso!");

        } catch (erro) {
            alert(erro.message);
        }
    }

    return (
        <main className="pagina-categorias">

            <Navbar />

            <div className="conteudo-categorias">

                <h1>Gerenciar categorias</h1>

                <p className="descricao-categorias">
                    Cadastre, edite e desative as categorias utilizadas
                    no registro dos objetos.
                </p>

                <form
                    className="formulario-categoria"
                    onSubmit={cadastrarCategoria}
                >
                    <input
                        type="text"
                        placeholder="Digite o nome da categoria..."
                        value={nomeCategoria}
                        onChange={(evento) =>
                            setNomeCategoria(evento.target.value)
                        }
                    />

                    <button type="submit">
                        Cadastrar categoria
                    </button>
                </form>

                <button
                    type="button"
                    className="botao-limpar-encontrados"
                    onClick={limparTodasCategorias}
                >
                    Limpar todas as categorias
                </button>

                <h2 className="titulo-lista-categorias">
                    Categorias cadastradas
                </h2>

                <div className="lista-categorias">

                    {carregando ? (
                        <p>Carregando categorias...</p>

                    ) : categorias.length === 0 ? (
                        <p>Nenhuma categoria cadastrada.</p>

                    ) : (
                        categorias.map((categoria) => (
                            <article
                                className="card-categoria"
                                key={categoria.idCategoria}
                            >
                                <div>
                                    <h3>{categoria.nome}</h3>

                                    <p>
                                        Situação: {categoria.ativa ? "Ativa" : "Inativa"}
                                    </p>
                                </div>

                                <div className="acoes-categoria">

                                    <button onClick={() => editarCategoria(categoria)}>
                                        Editar
                                    </button>

                                    {categoria.ativa ? (
                                        <button onClick={() =>
                                            desativarCategoria(categoria.idCategoria)
                                        }>
                                            Desativar
                                        </button>
                                    ) : (
                                        <button onClick={() =>
                                            ativarCategoria(categoria.idCategoria)
                                        }>
                                            Ativar
                                        </button>
                                    )}

                                    <button onClick={() =>
                                        removerCategoria(categoria.idCategoria)
                                    }>
                                        Remover
                                    </button>

                                </div>
                            </article>
                        ))
                    )}

                </div>

            </div>

        </main>
    );
}

export default Categorias;
