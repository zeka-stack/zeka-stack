/**
 * @name 代理的配置
 * @see 在生产环境 代理是无法生效的，所以这里没有生产环境的配置
 * -------------------------------
 * The agent cannot take effect in the production environment
 * so there is no configuration of the production environment
 * For details, please see
 * https://pro.ant.design/docs/deploy
 *
 * @doc https://umijs.org/docs/guides/proxy
 */
export default {
  // 本地开发: 按域分发到三个后端(更具体的前缀在前)
  // /api/auth/** -> domi-auth(8081); /api/users|roles|menus|clients/** -> domi-ums(8082); 其余 -> felo-dashboard(8080)
  dev: {
    '/api/auth': {
      target: 'http://localhost:8081',
      changeOrigin: true,
    },
    '/api/users': {
      target: 'http://localhost:8082',
      changeOrigin: true,
    },
    '/api/roles': {
      target: 'http://localhost:8082',
      changeOrigin: true,
    },
    '/api/menus': {
      target: 'http://localhost:8082',
      changeOrigin: true,
    },
    '/api/clients': {
      target: 'http://localhost:8082',
      changeOrigin: true,
    },
    '/api/': {
      target: 'http://localhost:8080',
      changeOrigin: true,
    },
  },
  /**
   * @name 详细的代理配置
   * @doc https://github.com/chimurai/http-proxy-middleware
   */
  test: {
    // localhost:8000/api/** -> https://pro-api.ant-design-demo.workers.dev/api/**
    '/api/': {
      target: 'https://pro-api.ant-design-demo.workers.dev',
      changeOrigin: true,
    },
  },
  pre: {
    '/api/': {
      target: 'your pre url',
      changeOrigin: true,
    },
  },
};
