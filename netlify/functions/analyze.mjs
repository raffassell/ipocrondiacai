export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "Chiave API mancante" }), { status: 500 });
  }

  try {
    const body = await req.json();
   const models = ["gemini-3.5-flash-lite", "gemini-3-flash-preview"];
    let lastStatus = 500;
    let lastData = { error: "Nessun modello disponibile" };

    for (const model of models) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();
      if (response.ok) {
        return new Response(JSON.stringify(data), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      lastStatus = response.status;
      lastData = data;
      // Se è 503 (sovraccarico) o 429 (limite), prova automaticamente il modello successivo
      if (response.status !== 503 && response.status !== 429) {
        break;
      }
    }

    return new Response(JSON.stringify(lastData), {
      status: lastStatus,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
