/** Borda ondulada no topo de uma seção: o mesmo molho que empurra as etapas da abertura. */
export default function Onda({ cor }: { cor: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      style={{
        position: 'absolute',
        right: 0,
        bottom: 'calc(100% - 1px)',
        left: 0,
        width: '100%',
        height: 'clamp(2rem, 5vw, 5.5rem)',
        fill: cor,
      }}
    >
      <path d="M0 90V52c92-34 171-40 262-18 96 23 137 41 236 26 113-17 158-57 285-54 118 3 152 48 268 53 121 6 187-47 285-43 45 2 75 12 104 24v50Z" />
    </svg>
  );
}
