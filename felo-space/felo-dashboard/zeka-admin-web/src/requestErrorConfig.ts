import type { RequestOptions } from '@@/plugin-request/request';
import type { RequestConfig } from '@umijs/max';
import { getIntl, history } from '@umijs/max';
import { message, notification } from 'antd';

// 错误处理方案： 错误类型
enum ErrorShowType {
  SILENT = 0,
  WARN_MESSAGE = 1,
  ERROR_MESSAGE = 2,
  NOTIFICATION = 3,
  REDIRECT = 9,
}
// 与后端约定的响应数据格式: Zeka Stack 统一 Result 结构
interface ResponseStructure {
  code?: number;
  success: boolean;
  data?: unknown;
  message?: string;
  traceId?: string;
}

/**
 * @name 错误处理
 * pro 自带的错误处理， 可以在这里做自己的改动
 * @doc https://umijs.org/docs/max/request#配置
 */
export const errorConfig: RequestConfig = {
  // 错误处理： umi@3 的错误处理方案。
  errorConfig: {
    // 错误抛出
    errorThrower: (res) => {
      const { success, data, code, message } = res as unknown as ResponseStructure;
      if (!success) {
        const error: any = new Error(message);
        error.name = 'BizError';
        error.info = { errorCode: code, errorMessage: message, data };
        throw error; // 抛出自制的错误
      }
    },
    // 错误接收及处理
    errorHandler: (error: any, opts: any) => {
      if (opts?.skipErrorHandler) throw error;
      // 我们的 errorThrower 抛出的错误。
      if (error.name === 'BizError') {
        const errorInfo = error.info;
        if (errorInfo) {
          const { errorMessage, errorCode } = errorInfo;
          // 未授权: Token 缺失/过期/验签失败, 清除本地登录态并回登录页
          if (errorCode === 40001) {
            localStorage.removeItem('zeka-admin-token');
            history.replace('/user/login');
            return;
          }
          switch (errorInfo.showType) {
            case ErrorShowType.SILENT:
              // do nothing
              break;
            case ErrorShowType.WARN_MESSAGE:
              message.warning(errorMessage);
              break;
            case ErrorShowType.NOTIFICATION:
              notification.open({
                title: errorCode,
                description: errorMessage,
              });
              break;
            default:
              message.error(errorMessage || '请求失败');
          }
        }
      } else if (error.response) {
        // Axios 的错误
        // 请求成功发出且服务器也响应了状态码，但状态代码超出了 2xx 的范围
        message.error(`Response status:${error.response.status}`);
      } else if (typeof navigator !== 'undefined' && !navigator.onLine) {
        message.error(
          getIntl().formatMessage({
            id: 'app.request.offline',
            defaultMessage:
              'Network unavailable. Please check your connection and try again.',
          }),
        );
      } else if (error.request) {
        message.error('None response! Please retry.');
      } else {
        message.error('Request error, please retry.');
      }
    },
  },

  // 请求拦截器: 统一附带 JWT
  requestInterceptors: [
    (config: RequestOptions) => {
      const token = localStorage.getItem('zeka-admin-token');
      if (token) {
        config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
      }
      return config;
    },
  ],

  // 响应拦截器: 适配 Zeka Stack 统一 Result 结构, 业务失败统一转 BizError
  responseInterceptors: [
    (response: any) => {
      const body = response?.data;
      if (body && typeof body.success === 'boolean' && !body.success) {
        // 401 语义归一化: 旧单体 code=4000+message="B.A-40001"; 统一认证 SDK 错误码 4720-4723
        const code = Number(body.code);
        const isUnauthorized =
          String(body.message ?? '').includes('B.A-40001') ||
          code === 40001 ||
          (code >= 4720 && code <= 4723);
        const error: any = new Error(
          isUnauthorized ? '登录状态已失效，请重新登录' : body.message || '请求失败',
        );
        error.name = 'BizError';
        error.info = {
          errorCode: isUnauthorized ? 40001 : body.code,
          errorMessage: isUnauthorized ? '登录状态已失效' : body.message,
          data: body.data,
        };
        throw error;
      }
      return response;
    },
  ],
};
