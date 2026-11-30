function apiKeyMiddleware(req, res, next) {
  const expected = process.env.API_KEY;
  const received = req.header("x-api-key");

  if (!expected) {
    return res.status(500).json({ error: "API_KEY não configurada no servidor." });
  }
  if (!received || received !== expected) {
    return res.status(401).json({ error: "Chave API ausente ou inválida." });
  }
  next();
}

module.exports = apiKeyMiddleware;
