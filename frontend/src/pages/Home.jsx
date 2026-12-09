
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function Home() {
    const idUsuario = sessionStorage.getItem("idUsuario");
    const nomeUsuario = sessionStorage.getItem("nomeUsuario");

    return (
        <main className="pagina-inicial">
            <Navbar />

            <section className="conteudo-inicial">

                {idUsuario && nomeUsuario && (
                    <div className="boas-vindas">
                        <h2>Olá {nomeUsuario}! 👋</h2>
                        <p>Bem-Vindo</p>
                    </div>
                )}

                <h2>
                    Perdeu um objeto ou encontrou algo que alguém perdeu?
                </h2>

                <p>
                    Nossa plataforma conecta pessoas que perderam objetos
                    com aquelas que os encontraram.
                </p>

                <p>
                    Cadastre um objeto perdido ou consulte os objetos
                    anunciados na plataforma. Se encontrar algum deles,
                    informe o proprietário para que ele possa confirmar
                    se o objeto foi encontrado!
                </p>

                <div className="acoes-inicial">

                    <Link to="/objetos" className="botao-inicial">
                        Ver objetos
                    </Link>

                    {idUsuario ? (
                        <Link
                            to="/cadastrar-objeto"
                            className="botao-inicial"
                        >
                            Cadastrar objeto perdido
                        </Link>
                    ) : (
                        <Link to="/login" className="botao-inicial">
                            Entrar para cadastrar
                        </Link>
                    )}

                </div>

            </section>
        </main>
    );
}

export default Home;