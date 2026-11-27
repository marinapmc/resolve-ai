import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import RotaProtegida from "./components/RotaProtegida.jsx";
import Home from "./pages/Home.jsx";
import Catalogo from "./pages/Catalogo.jsx";
import Perfil from "./pages/Perfil.jsx";
import Checkout from "./pages/Checkout.jsx";
import Pedidos from "./pages/Pedidos.jsx";
import PrestadorPainel from "./pages/PrestadorPainel.jsx";
import PrestadorChamado from "./pages/PrestadorChamado.jsx";
import { Cadastro, Entrar } from "./pages/Acesso.jsx";

// Route desenha cada elemento e o outlet troca o contexto mantendo o header e o footer.
// RotaProtegida exige login (e o tipo de conta, quando informado).
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/entrar" element={<Entrar />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/checkout" element={<RotaProtegida tipo="cliente"><Checkout /></RotaProtegida>} />
        <Route path="/pedidos" element={<RotaProtegida tipo="cliente"><Pedidos /></RotaProtegida>} />
        <Route path="/prestador" element={<RotaProtegida tipo="prestador"><PrestadorPainel /></RotaProtegida>} />
        <Route path="/prestador/chamado" element={<RotaProtegida tipo="prestador"><PrestadorChamado /></RotaProtegida>} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}
