// Moldura padrão das telas: <main> com o container e os espaçamentos do site.
export default function Pagina({ children, className = "" }) {
  return (
    <main id="main">
      <div className={`container pt-6 pb-14 md:pt-8 md:pb-16 ${className}`}>{children}</div>
    </main>
  );
}
