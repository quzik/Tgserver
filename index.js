export default {
  async fetch(request, env, ctx) {
    if (request.method !== "POST") {
      return new Response("Method not allowed. Use POST.", { status: 405 });
    }

    try {
      const botToken = request.headers.get("X-Bot-Token");
      if (!botToken) {
        return new Response(JSON.stringify({ error: "Missing X-Bot-Token header" }), { status: 400 });
      }

      const formData = await request.formData();
      const file = formData.get("file");
      const chatId = formData.get("chat_id");
      const filename = formData.get("filename") || (file && file.name) || "document.file";

      if (!file || !chatId) {
        return new Response(JSON.stringify({ error: "Missing 'file' or 'chat_id'" }), { status: 400 });
      }

      const tgFormData = new FormData();
      tgFormData.append("chat_id", chatId);
      tgFormData.append("document", file, filename);

      const tgUrl = `https://api.telegram.org/bot${botToken}/sendDocument`;
      const tgResponse = await fetch(tgUrl, {
        method: "POST",
        body: tgFormData
      });

      const tgResult = await tgResponse.text();
      return new Response(tgResult, {
        status: tgResponse.status,
        headers: { "Content-Type": "application/json" }
      });

    } catch (err) {
      return new Response(JSON.stringify({ error: "Worker error: " + err.message }), { 
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
  }
};
