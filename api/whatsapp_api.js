export default async function handler(req, res) {
  if (req.method === 'GET') {
    // Verificación del webhook (retorna el hub.challenge si el token coincide)
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.status(403).send('Forbidden');
  }

  if (req.method === 'POST') {
    // Recibir eventos entrantes
    const body = req.body;
    console.log('Webhook event:', JSON.stringify(body));

    // ¡Siempre responde 200 rápido!
    res.status(200).json({ status: 'received' });

    // (Opcional) Responder automáticamente si hay mensaje entrante de texto
    try {
      const entry = body?.entry?.[0];
      const change = entry?.changes?.[0];
      const msg = change?.value?.messages?.[0];
      const from = msg?.from; // número del usuario con prefijo país (ej: 506XXXXXXXX)
      const text = msg?.text?.body;

      if (from && text) {
        await fetch('https://waba.360dialog.io/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'D360-API-KEY': process.env.WHATSAPP_API_KEY,
          },
          body: JSON.stringify({
            to: from,
            type: 'text',
            text: { body: `👋 Recibido: ${text}` },
          }),
        });
      }
    } catch (e) {
      console.error('Auto-reply error:', e);
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end('Method Not Allowed');
  }
}
