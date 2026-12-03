export function PorQuePerguntamos({ texto }: { texto: string }) {
  return (
    <p className="max-w-prose text-texto-suave">
      <strong className="text-marca">Por que perguntamos:</strong> {texto}
    </p>
  );
}
