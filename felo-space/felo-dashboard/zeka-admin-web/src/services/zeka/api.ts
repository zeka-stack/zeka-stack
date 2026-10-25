/**
 * Zeka Admin 后端 API 封装.
 *
 * 后端为 Zeka Stack 统一响应结构 Result: { code, success, data, message, traceId },
 * 成功码 2000, success === false 时由 requestErrorConfig 的响应拦截器统一抛错.
 */
import { request } from '@umijs/max';

/** Token 在 localStorage 中的键名 */
export const TOKEN_KEY = 'zeka-admin-token';

/** 刷新令牌在 localStorage 中的键名 */
export const REFRESH_TOKEN_KEY = 'zeka-admin-refresh-token';

/** 默认客户端标识(与 domi-ums sys_client 注册一致) */
export const CLIENT_ID = 'dashboard';

/** 后端统一响应结构 */
export interface ZekaResult<T> {
  code: number;
  success: boolean;
  data: T;
  message?: string;
  traceId?: string;
}

/** 登录结果(domi-auth 双令牌结构) */
export interface LoginVO {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  refreshExpiresIn: number;
  clientId: string;
  user: API.CurrentUser;
}

/** 用户管理条目(后端 UserDTO) */
export interface SystemUser {
  id: number;
  username: string;
  nickname?: string;
  email?: string;
  mobile?: string;
  avatar?: string;
  /** 后端 EnabledEnum 的序列化结构; 查询参数仍传 ON/OFF */
  status?: { value?: boolean; desc?: string };
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

/** MyBatis Plus 分页结构 */
export interface ZekaPage<T> {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

/** 登录 POST /api/auth/login(经代理至 domi-auth 8081) */
export async function login(body: { username: string; password: string }) {
  return request<ZekaResult<LoginVO>>('/api/auth/login', {
    method: 'POST',
    data: { ...body, clientId: CLIENT_ID },
  });
}

/** 刷新令牌 POST /api/auth/refresh-token(轮换返回全新令牌对) */
export async function refreshToken(refreshToken: string) {
  return request<ZekaResult<LoginVO>>('/api/auth/refresh-token', {
    method: 'POST',
    data: { refreshToken },
  });
}

/** 当前登录用户 GET /api/auth/current */
export async function currentUser(options?: { [key: string]: any }) {
  return request<ZekaResult<API.CurrentUser>>('/api/auth/current', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 登出 POST /api/auth/logout (JWT 无状态, 后端仅确认, 前端清除本地 Token) */
export async function outLogin() {
  return request<ZekaResult<void>>('/api/auth/logout', {
    method: 'POST',
  });
}

/** 分页查询用户 GET /api/users */
export async function pageUsers(params: {
  page?: number;
  limit?: number;
  username?: string;
  nickname?: string;
  status?: string;
  ascs?: string;
  descs?: string;
}) {
  return request<ZekaResult<ZekaPage<SystemUser>>>('/api/users', {
    method: 'GET',
    params,
  });
}

/** 用户详情 GET /api/users/{id} */
export async function getUser(id: number) {
  return request<ZekaResult<SystemUser>>(`/api/users/${id}`, { method: 'GET' });
}

/** 新增用户 POST /api/users */
export async function createUser(body: Partial<SystemUser> & { password: string }) {
  return request<ZekaResult<void>>('/api/users', {
    method: 'POST',
    data: body,
  });
}

/** 更新用户 PUT /api/users/{id} */
export async function updateUser(id: number, body: Partial<SystemUser>) {
  return request<ZekaResult<void>>(`/api/users/${id}`, {
    method: 'PUT',
    data: { ...body, id },
  });
}

/** 启用/禁用用户 PUT /api/users/{id}/status?enabled= */
export async function changeUserStatus(id: number, enabled: boolean) {
  return request<ZekaResult<void>>(`/api/users/${id}/status`, {
    method: 'PUT',
    params: { enabled },
  });
}

/** 重置用户密码 PUT /api/users/{id}/password */
export async function resetUserPassword(id: number, password: string) {
  return request<ZekaResult<void>>(`/api/users/${id}/password`, {
    method: 'PUT',
    data: { password },
  });
}

/** 删除用户 DELETE /api/users/{id} */
export async function removeUser(id: number) {
  return request<ZekaResult<void>>(`/api/users/${id}`, { method: 'DELETE' });
}
