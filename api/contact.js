module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
  }

  let rawBody = '';
  req.on('data', (chunk) => {
    rawBody += chunk.toString();
  });

  req.on('end', () => {
    try {
      const payload = typeof req.body === 'object' && req.body !== null
        ? req.body
        : JSON.parse(rawBody || '{}');

      const { name, email, organization, message } = payload;
      if (!name || !email || !message) {
        res.statusCode = 400;
        return res.end(
          JSON.stringify({
            ok: false,
            error: 'Please provide your name, email, and message.'
          })
        );
      }

      res.statusCode = 200;
      return res.end(
        JSON.stringify({
          ok: true,
          timestamp: new Date().toISOString(),
          recipient: 'saimsandhu132@gmail.com',
          summary: `Thank you, ${name}. Your message${organization ? ` from ${organization}` : ''} has been prepared for Muhammad Saim.`
        })
      );
    } catch (err) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ ok: false, error: 'Invalid JSON payload.' }));
    }
  });
};
