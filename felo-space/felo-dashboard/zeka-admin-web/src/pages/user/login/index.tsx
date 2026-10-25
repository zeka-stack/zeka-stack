/**
 * Zeka Admin 登录页.
 *
 * 对接后端 POST /api/auth/login, 成功后将 JWT 写入 localStorage(zeka-admin-token),
 * 由 requestErrorConfig 的请求拦截器统一附带 Authorization 头.
 */
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import {
  LoginForm,
  ProFormCheckbox,
  ProFormText,
} from '@ant-design/pro-components';
import { history, useModel } from '@umijs/max';
import { Alert, message } from 'antd';
import { createStyles } from 'antd-style';
import React, { useState } from 'react';

import { login, REFRESH_TOKEN_KEY, TOKEN_KEY } from '@/services/zeka/api';

/** 校验 redirect 参数, 只允许站内相对路径, 防开放重定向 */
const getSafeRedirectUrl = (redirect: string | null): string => {
  if (!redirect?.startsWith('/') || redirect.startsWith('//')) return '/';
  try {
    const parsed = new URL(redirect, window.location.origin);
    if (parsed.origin !== window.location.origin) return '/';
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return '/';
  }
};

const useStyles = createStyles(({ token }) => {
  return {
    container: {
      display: 'flex',
      flexDirection: 'column' as const,
      height: '100vh',
      overflow: 'auto',
      backgroundImage:
        "url('https://mdn.alipayobjects.com/yuyan_qk0oxh/afts/img/V-_oS6r-i7wAAAAAAAAAAAAAFl94AQBr')",
      backgroundSize: '100% 100%',
    },
    lang: {
      width: 42,
      height: 42,
      lineHeight: '42px',
      position: 'fixed' as const,
      right: 16,
      borderRadius: token.borderRadius,
      ':hover': {
        backgroundColor: token.colorBgTextHover,
      },
    },
    content: {
      flex: 1,
      padding: '32px 0',
    },
  };
});

const LoginMessage: React.FC<{ content: string }> = ({ content }) => (
  <Alert
    style={{
      marginBottom: 24,
    }}
    message={content}
    type="error"
    showIcon
  />
);

const Login: React.FC = () => {
  const [userLoginState, setUserLoginState] = useState<{ error?: string }>({});
  const { refresh } = useModel('@@initialState');
  const { styles } = useStyles();

  const handleSubmit = async (values: { username: string; password: string }) => {
    setUserLoginState({});
    try {
      // skipErrorHandler: 登录失败提示由本页控制, 不走全局 message
      const result = await login({
        username: values.username,
        password: values.password,
      });
      if (result.success && result.data?.accessToken) {
        localStorage.setItem(TOKEN_KEY, result.data.accessToken);
        if (result.data.refreshToken) {
          localStorage.setItem(REFRESH_TOKEN_KEY, result.data.refreshToken);
        }
        message.success('登录成功！');
        await refresh();
        const urlParams = new URL(window.location.href).searchParams;
        window.location.href = getSafeRedirectUrl(urlParams.get('redirect'));
        return;
      }
      setUserLoginState({ error: result.message || '登录失败' });
    } catch (error: any) {
      const text =
        error?.info?.errorMessage || error?.message || '登录失败，请重试';
      setUserLoginState({ error: text });
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <LoginForm
          contentStyle={{ minWidth: 280, maxWidth: '75vw' }}
          logo={<img alt="logo" src="/logo.svg" />}
          title="Zeka Admin"
          subTitle="基于 Zeka Stack 的后台管理系统"
          initialValues={{ autoLogin: true }}
          onFinish={async (values) => {
            await handleSubmit(values as { username: string; password: string });
          }}
        >
          {userLoginState.error && <LoginMessage content={userLoginState.error} />}
          <ProFormText
            name="username"
            fieldProps={{ size: 'large', prefix: <UserOutlined /> }}
            placeholder="用户名: admin"
            rules={[{ required: true, message: '请输入用户名' }]}
          />
          <ProFormText.Password
            name="password"
            fieldProps={{ size: 'large', prefix: <LockOutlined /> }}
            placeholder="密码: admin123"
            rules={[{ required: true, message: '请输入密码' }]}
          />
          <div style={{ marginBottom: 24 }}>
            <ProFormCheckbox noStyle name="autoLogin">
              自动登录
            </ProFormCheckbox>
            <a
              style={{ float: 'right' }}
              onClick={() => message.info('请联系管理员重置密码')}
            >
              忘记密码
            </a>
          </div>
        </LoginForm>
      </div>
    </div>
  );
};

export default Login;
