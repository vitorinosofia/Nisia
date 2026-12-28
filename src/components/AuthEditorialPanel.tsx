interface AuthEditorialPanelProps {
  mode: 'login' | 'signup';
}

export function AuthEditorialPanel({ mode }: AuthEditorialPanelProps) {
  const imageSrc = mode === 'login' ? '/hero-editorial1.svg' : '/hero-editorial2.svg';
  const imageAlt =
    mode === 'login'
      ? 'Ilustração editorial da nísia na tela de login'
      : 'Ilustração editorial da nísia na tela de cadastro';

  return (
    <div className="hidden lg:flex flex-col border-l border-[#1F1F1F] bg-[#32112D] overflow-hidden">
      <div className="flex-1 bg-[#9CC322] border-b border-[#1F1F1F] overflow-hidden">
        <img
          src={imageSrc}
          alt={imageAlt}
          className="w-full h-full object-cover block"
        />
      </div>

      
    </div>
  );
}