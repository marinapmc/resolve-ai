import { useEffect, useState } from "react";

// Devolve `valor` só depois que ele parar de mudar por `ms` milissegundos.
// Usado para não chamar a API a cada tecla digitada nos filtros de preço.
export function useAdiado(valor, ms = 300) {
  const [adiado, setAdiado] = useState(valor);
  const chave = JSON.stringify(valor);

  useEffect(() => {
    const t = setTimeout(() => setAdiado(JSON.parse(chave)), ms);
    return () => clearTimeout(t);
  }, [chave, ms]);

  return adiado;
}
