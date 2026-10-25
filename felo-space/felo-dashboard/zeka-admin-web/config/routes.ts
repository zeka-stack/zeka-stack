/**
 * @name umi 的路由配置
 * @description Zeka Admin 精简路由: 登录 + 首页 + 系统管理(用户管理) + 404.
 * 移除了 ant-design-pro 自带的全部示例页面.
 * @doc https://umijs.org/docs/guides/routes
 */
export default [
  {
    path: '/user',
    layout: false,
    routes: [
      {
        path: '/user/login',
        name: 'login',
        component: './user/login',
      },
      {
        path: '/user',
        redirect: '/user/login',
      },
      {
        name: '404',
        component: './exception/404',
        path: '/user/*',
      },
    ],
  },
  {
    path: '/',
    redirect: '/welcome',
  },
  {
    path: '/welcome',
    name: 'welcome',
    icon: 'home',
    component: './Welcome',
  },
  {
    path: '/system',
    name: 'system',
    icon: 'crown',
    routes: [
      {
        path: '/system',
        redirect: '/system/user',
      },
      {
        path: '/system/user',
        name: 'user',
        icon: 'user',
        component: './system/user',
      },
    ],
  },
  {
    path: '*',
    layout: false,
    component: './exception/404',
  },
];
