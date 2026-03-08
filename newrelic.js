/**
 * New Relic agent configuration.
 *
 * app_name    → Nombre que aparece en el panel de New Relic
 * license_key → Obtener en: https://one.newrelic.com/
 *               Configura la variable de entorno NEW_RELIC_LICENSE_KEY en Heroku.
 *
 * Ver documentación completa:
 * https://docs.newrelic.com/docs/agents/nodejs-agent/installation-configuration/nodejs-agent-configuration
 */
'use strict';

exports.config = {
  app_name:    [process.env.NEW_RELIC_APP_NAME || 'bike-rental-tegucigalpa'],
  license_key: process.env.NEW_RELIC_LICENSE_KEY || 'REEMPLAZA_CON_TU_LICENSE_KEY',

  logging: {
    level:    'info',
    filepath: 'stdout'    // Heroku lee los logs desde stdout
  },

  allow_all_headers: true,
  distributed_tracing: { enabled: true },

  attributes: {
    exclude: [
      'request.headers.cookie',
      'request.headers.authorization',
      'request.headers.proxyAuthorization',
      'request.headers.setCookie*',
      'request.headers.x*',
      'response.headers.cookie',
      'response.headers.authorization',
      'response.headers.proxyAuthorization',
      'response.headers.setCookie*',
      'response.headers.x*'
    ]
  }
};
