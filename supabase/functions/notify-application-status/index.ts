import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RecipientItem {
  email: string;
  name?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      mode = 'single',
      to,
      recipients = [] as RecipientItem[],
      candidateName,
      jobTitle,
      companyName,
      stageName,
      nextStageName,
      customMessage,
      hasTest,
      testTitle,
      testUrl,
      status,
      feedbackNote,
    } = body;

    const resendKey = Deno.env.get('RESEND_API_KEY');
    const fromAddress = Deno.env.get('MAIL_FROM') || 'Nísia Carreiras <onboarding@resend.dev>';

    if (!resendKey) {
      return new Response(
        JSON.stringify({ sent: false, reason: 'RESEND_API_KEY_not_configured' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    if (mode === 'batch_advance') {
      const list: RecipientItem[] = Array.isArray(recipients)
        ? recipients.filter((r) => Boolean(r?.email))
        : [];

      if (list.length === 0) {
        return new Response(
          JSON.stringify({ sent: false, sentCount: 0, reason: 'no_recipients' }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        );
      }

      const subject = `Etapa concluída · Próxima fase em ${jobTitle} (${companyName})`;
      let sentCount = 0;

      const testBlock =
        hasTest && testUrl
          ? `
            <div style="background:#F4E7F1;padding:14px;border-radius:12px;border:1px solid #1F1F1F;margin:14px 0">
              <p style="margin:0 0 6px;font-weight:700;color:#6B0F62">${testTitle || 'Teste / Avaliação da etapa'}</p>
              <a href="${testUrl}" style="display:inline-block;background:#6B0F62;color:#FFFDFA;padding:10px 16px;border-radius:999px;text-decoration:none;font-weight:700">Ir para o teste</a>
            </div>
          `
          : '';

      for (const person of list) {
        const displayName = person.name || 'Candidata';
        const html = `
          <div style="font-family:sans-serif;color:#251823;max-width:580px;line-height:1.6">
            <h2 style="color:#6B0F62">Parabéns, ${displayName}!</h2>
            <p>A etapa <strong>${stageName}</strong> da vaga <strong>${jobTitle}</strong> na <strong>${companyName}</strong> foi concluída e você avançou para <strong>${nextStageName || 'a próxima etapa'}</strong>.</p>
            ${
              customMessage
                ? `<div style="background:#FAF6F0;padding:14px;border-radius:10px;border:1px solid #DACECA;margin:14px 0;white-space:pre-line">${customMessage}</div>`
                : ''
            }
            ${testBlock}
            <p>Você também pode acessar o teste direto na sua área <strong>Minhas candidaturas</strong> na Nísia.</p>
            <p style="font-size:12px;color:#57454F">Equipe ${companyName} · via Nísia</p>
          </div>
        `;

        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ from: fromAddress, to: [person.email], subject, html }),
        });
        if (res.ok) sentCount += 1;
      }

      return new Response(
        JSON.stringify({ sent: sentCount > 0, sentCount, total: list.length }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    if (!to) {
      return new Response(
        JSON.stringify({ sent: false, reason: 'missing_recipient' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const isRejected = status === 'Recusada';
    const subject = isRejected
      ? `Atualização sobre sua candidatura · ${jobTitle} (${companyName})`
      : `Você avançou no processo seletivo · ${jobTitle} (${companyName})`;

    const html = isRejected
      ? `
        <div style="font-family:sans-serif;color:#251823;max-width:560px;line-height:1.6">
          <h2 style="color:#6B0F62">Olá, ${candidateName}!</h2>
          <p>Agradecemos muito pelo seu tempo e interesse na vaga <strong>${jobTitle}</strong> na <strong>${companyName}</strong>.</p>
          <p>Neste momento, optamos por seguir com outros perfis para a próxima etapa do processo seletivo.</p>
          ${
            feedbackNote
              ? `<p style="background:#FAF6F0;padding:12px;border-radius:10px;border:1px solid #DACECA"><strong>Retorno do time:</strong> ${feedbackNote}</p>`
              : ''
          }
          <p>Seu perfil continua ativo na plataforma Nísia para novas oportunidades alinhadas às suas competências.</p>
          <p style="font-size:12px;color:#57454F">Equipe ${companyName} · via Nísia</p>
        </div>
      `
      : `
        <div style="font-family:sans-serif;color:#251823;max-width:560px;line-height:1.6">
          <h2 style="color:#6B0F62">Boas notícias, ${candidateName}!</h2>
          <p>Sua candidatura para <strong>${jobTitle}</strong> na <strong>${companyName}</strong> avançou para <strong>${status}</strong>.</p>
        </div>
      `;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: fromAddress, to: [to], subject, html }),
    });
    const data = await res.json();

    return new Response(
      JSON.stringify({ sent: res.ok, providerResponse: data }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ sent: false, error: String(err) }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});