import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, definirAoExpirarSessao, lerToken, salvarToken } from "../lib/api.js";

const AuthContext = createContext(null);

// Guarda o usuário logado e oferece entrar / cadastrar / sair para todo o app.
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  // true enquanto confere o token salvo (evita "piscar" a tela de login).
  const [carregando, setCarregando] = useState(() => Boolean(lerToken()));

  const sair = useCallback(() => {
    salvarToken(null);
    setUsuario(null);
  }, []);

  useEffect(() => {
    definirAoExpirarSessao(sair);

    if (!lerToken()) return;

    api("/auth/me")
      .then((d) => setUsuario(d.usuario))
      .catch(() => sair())
      .finally(() => setCarregando(false));
  }, [sair]);

  const aplicarSessao = ({ token, usuario }) => {
    salvarToken(token);
    setUsuario(usuario);

    return usuario;
  };

  const entrar = useCallback(
    (email, senha) => api("/auth/login", { metodo: "POST", corpo: { email, senha } }).then(aplicarSessao),
    [],
  );

  const cadastrar = useCallback(
    (dados) => api("/auth/cadastro", { metodo: "POST", corpo: dados }).then(aplicarSessao),
    [],
  );

  const valor = useMemo(
    () => ({ usuario, carregando, entrar, cadastrar, sair }),

    [usuario, carregando, entrar, cadastrar, sair],
  );
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  
  return ctx;
}
