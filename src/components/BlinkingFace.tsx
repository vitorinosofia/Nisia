export function BlinkingFace() {
  return (
    <div className="relative w-44 h-48 sm:w-52 sm:h-56 select-none overflow-hidden rounded-xl border-[1.5px] border-[#1F1F1F] bg-[#9CC322]">
      <img
        src="/face-open.svg"
        alt="Ilustração do rosto com olho aberto"
        className="w-full h-full object-contain block"
      />
      <img
        src="/face-closed.png"
        alt=""
        aria-hidden="true"
        className="w-full h-full object-contain block absolute inset-0 blink-layer"
      />
    </div>
  );
}