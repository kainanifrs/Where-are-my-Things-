
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Objetos from "./pages/Objetos";
import ObjetosEncontrados from "./pages/ObjetosEncontrados";
import CadastrarObjeto from "./pages/CadastrarObjeto";
import "./App.css";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import RecuperarSenha from "./pages/RecuperarSenha";
import RedefinirSenha from "./pages/RedefinirSenha";
import Categorias from "./pages/Categorias";
import Locais from "./pages/Locais";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/objetos" element={<Objetos />} />
                <Route path="/objetos-encontrados" element={<ObjetosEncontrados />} />
                <Route path="/cadastrar-objeto" element={<CadastrarObjeto />} />
                <Route path="/login" element={<Login />} />
                <Route path="/cadastro" element={<Cadastro />} />
                <Route path="/recuperar-senha" element={<RecuperarSenha />} />
                <Route path="/redefinir-senha" element={<RedefinirSenha />} />
                <Route path="/categorias" element={<Categorias />} />
                <Route path="/locais" element={<Locais />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;