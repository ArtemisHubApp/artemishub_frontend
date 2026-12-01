const destaque = { backgroundColor: 'rgb(166 12 11)' };

export function Exemplo() {
  return (
    <p style={destaque} className="text-[oklch(50%_0.2_20)] border-[hsl(0_80%_40%)]">
      texto
    </p>
  );
}
