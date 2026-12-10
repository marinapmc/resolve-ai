// Lista suspensa usada pelos campos com autocomplete (ver hooks/useListaSugestoes.js).
export default function ListaSugestoes({ lista, itens, rotulo, renderizar = (item) => item }) {
  if (!lista.aberta) return null;
  return (
    <ul
      {...lista.propsLista}
      aria-label={rotulo}
      className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-surface border border-line rounded-md shadow-lg py-1.5 overflow-hidden"
    >
      {itens.map((item, i) => (
        <li
          key={i}
          {...lista.propsItem(i)}
          className={`px-4 py-2.5 cursor-pointer text-[0.95rem] ${
            i === lista.ativo ? "bg-primary-light text-primary" : "text-ink"
          }`}
        >
          {renderizar(item)}
        </li>
      ))}
    </ul>
  );
}
