/**
 * 用户管理页面.
 *
 * 对接 Zeka Admin 后端 /api/users 系列 REST 接口:
 * 分页/搜索(ProTable) + 新增/编辑(ModalForm) + 启用/禁用 + 重置密码 + 删除.
 * 分页参数映射: current->page, pageSize->limit; 状态列展示后端 EnabledEnum 序列化对象.
 */
import { PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  ModalForm,
  ProFormText,
  ProFormTextArea,
  ProTable,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tag } from 'antd';
import React, { useRef, useState } from 'react';

import {
  changeUserStatus,
  createUser,
  pageUsers,
  removeUser,
  resetUserPassword,
  updateUser,
  type SystemUser,
} from '@/services/zeka/api';

/** 新增/编辑表单值 */
interface UserFormValues {
  id?: number;
  username?: string;
  password?: string;
  nickname?: string;
  email?: string;
  mobile?: string;
  remark?: string;
}

const UserManagement: React.FC = () => {
  const actionRef = useRef<ActionType | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<SystemUser | null>(null);
  const [resetTarget, setResetTarget] = useState<SystemUser | null>(null);

  /** 操作成功后统一刷新列表 */
  const reload = () => actionRef.current?.reload();

  const columns: ProColumns<SystemUser>[] = [
    { title: 'ID', dataIndex: 'id', width: 64, search: false },
    {
      title: '用户名',
      dataIndex: 'username',
      width: 140,
      fieldProps: { placeholder: '用户名模糊搜索' },
    },
    { title: '昵称', dataIndex: 'nickname', width: 120, search: false },
    { title: '邮箱', dataIndex: 'email', width: 180, search: false },
    { title: '手机号', dataIndex: 'mobile', width: 130, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      valueType: 'select',
      fieldProps: { options: [
        { label: '启用', value: 'ON' },
        { label: '禁用', value: 'OFF' },
      ] },
      render: (_, record) =>
        record.status?.value ? (
          <Tag color="success">启用</Tag>
        ) : (
          <Tag color="error">禁用</Tag>
        ),
    },
    { title: '备注', dataIndex: 'remark', ellipsis: true, search: false },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 170,
      search: false,
      sorter: (left, right) =>
        (left.createTime ?? '').localeCompare(right.createTime ?? ''),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 240,
      render: (_, record) => [
        <a key="edit" onClick={() => setEditTarget(record)}>
          编辑
        </a>,
        <Popconfirm
          key="status"
          title={record.status?.value ? '确认禁用该用户？' : '确认启用该用户？'}
          onConfirm={async () => {
            await changeUserStatus(record.id, !record.status?.value);
            message.success('状态已更新');
            reload();
          }}
        >
          <a>{record.status?.value ? '禁用' : '启用'}</a>
        </Popconfirm>,
        <a key="reset" onClick={() => setResetTarget(record)}>
          重置密码
        </a>,
        <Popconfirm
          key="remove"
          title="确认删除该用户？（逻辑删除，不可对当前登录用户执行）"
          onConfirm={async () => {
            await removeUser(record.id);
            message.success('已删除');
            reload();
          }}
        >
          <a style={{ color: 'red' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  return (
    <>
      <ProTable<SystemUser>
        headerTitle="用户列表"
        rowKey="id"
        actionRef={actionRef}
        columns={columns}
        search={{ labelWidth: 'auto' }}
        request={async (params) => {
          // 后端分页参数: page/limit; 排序仅支持 create_time/update_time 白名单
          const result = await pageUsers({
            page: params.current,
            limit: params.pageSize,
            username: params.username || undefined,
            nickname: params.nickname || undefined,
            status: params.status || undefined,
          });
          return {
            data: result.data?.records ?? [],
            total: result.data?.total ?? 0,
            success: result.success,
          };
        }}
        toolBarRender={() => [
          <Button
            key="create"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateOpen(true)}
          >
            新建用户
          </Button>,
        ]}
        pagination={{ defaultPageSize: 10, showSizeChanger: true }}
      />

      {/* 新建用户 */}
      <ModalForm<UserFormValues>
        title="新建用户"
        width={480}
        open={createOpen}
        onOpenChange={setCreateOpen}
        modalProps={{ destroyOnClose: true }}
        onFinish={async (values) => {
          await createUser({
            username: values.username!,
            password: values.password!,
            nickname: values.nickname,
            email: values.email,
            mobile: values.mobile,
            remark: values.remark,
          });
          message.success('创建成功');
          reload();
          return true;
        }}
      >
        <ProFormText
          name="username"
          label="用户名"
          rules={[{ required: true }, { max: 64 }]}
        />
        <ProFormText.Password
          name="password"
          label="初始密码"
          rules={[{ required: true }, { min: 6, max: 32 }]}
        />
        <ProFormText name="nickname" label="昵称" rules={[{ max: 64 }]} />
        <ProFormText name="email" label="邮箱" rules={[{ type: 'email' }]} />
        <ProFormText name="mobile" label="手机号" />
        <ProFormTextArea name="remark" label="备注" fieldProps={{ maxLength: 255 }} />
      </ModalForm>

      {/* 编辑用户: 用户名与密码不在此变更 */}
      <ModalForm<UserFormValues>
        title={`编辑用户: ${editTarget?.username ?? ''}`}
        width={480}
        open={!!editTarget}
        onOpenChange={(open) => !open && setEditTarget(null)}
        modalProps={{ destroyOnClose: true }}
        initialValues={editTarget ?? {}}
        onFinish={async (values) => {
          if (!editTarget) return false;
          await updateUser(editTarget.id, {
            id: editTarget.id,
            nickname: values.nickname,
            email: values.email,
            mobile: values.mobile,
            remark: values.remark,
          });
          message.success('更新成功');
          setEditTarget(null);
          reload();
          return true;
        }}
      >
        <ProFormText name="username" label="用户名" disabled />
        <ProFormText name="nickname" label="昵称" rules={[{ max: 64 }]} />
        <ProFormText name="email" label="邮箱" rules={[{ type: 'email' }]} />
        <ProFormText name="mobile" label="手机号" />
        <ProFormTextArea name="remark" label="备注" fieldProps={{ maxLength: 255 }} />
      </ModalForm>

      {/* 重置密码 */}
      <ModalForm<{ password: string }>
        title={`重置密码: ${resetTarget?.username ?? ''}`}
        width={420}
        open={!!resetTarget}
        onOpenChange={(open) => !open && setResetTarget(null)}
        modalProps={{ destroyOnClose: true }}
        onFinish={async (values) => {
          if (!resetTarget) return false;
          await resetUserPassword(resetTarget.id, values.password);
          message.success('密码已重置');
          setResetTarget(null);
          return true;
        }}
      >
        <ProFormText.Password
          name="password"
          label="新密码"
          placeholder="6-32 位"
          rules={[{ required: true }, { min: 6, max: 32 }]}
        />
      </ModalForm>
    </>
  );
};

export default UserManagement;
