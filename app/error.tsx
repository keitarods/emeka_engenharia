'use client';
export default function ErrorPage({ reset }: { reset: () => void }) { return <div className="page"><h1>Conteúdo indisponível.</h1><p>Não foi possível carregar esta página. Tente novamente em instantes.</p><button className="button" onClick={reset}>Tentar novamente</button></div>; }
