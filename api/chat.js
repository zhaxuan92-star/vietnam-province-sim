//chunfeng
// Vercel Serverless Function: giữ API key ở phía máy chủ, không gửi xuống trình duyệt.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.AI_MODEL || "gemini-2.5-flash";
  if (!apiKey) {
    return res.status(503).json({ error: "Máy chủ chưa được cấu hình GEMINI_API_KEY." });
  }

  try {
    const messages = Array.isArray(req.body && req.body.messages) ? req.body.messages : [];
    if (!messages.length || messages.length > 10) {
      return res.status(400).json({ error: "Danh sách messages không hợp lệ." });
    }

    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 350
      })
    });

    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: (payload.error && payload.error.message) || "Nhà cung cấp AI từ chối yêu cầu."
      });
    }

    return res.status(200).json(payload);
  } catch (error) {
    return res.status(500).json({ error: "Không thể kết nối dịch vụ AI." });
  }
};
