
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Прокси для API v4
  app.use(
    '/api/v4',
    createProxyMiddleware({
      target: 'https://api.football-data.org/v4',
      changeOrigin: true,
      pathRewrite: { '^/api/v4': '' },
      headers: {
        'X-Auth-Token': process.env.REACT_APP_FOOTBALL_API_KEY
      },
      onProxyReq: (proxyReq) => {
        console.log('Proxying V4 request:', proxyReq.path);
      }
    })
  );

  // Прокси для API v2
  app.use(
    '/api/v2',
    createProxyMiddleware({
      target: 'https://api.football-data.org/v2',
      changeOrigin: true,
      pathRewrite: { '^/api/v2': '' },
      headers: {
        'X-Auth-Token': process.env.REACT_APP_FOOTBALL_API_KEY
      },
      onProxyReq: (proxyReq) => {
        console.log('Proxying V2 request:', proxyReq.path);
      }
    })
  );
};