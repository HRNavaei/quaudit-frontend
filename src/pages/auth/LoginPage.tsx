import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, Alert, Collapse, Tooltip, message } from 'antd';
import {
  LockOutlined,
  MailOutlined,
  SafetyCertificateOutlined,
  ShopOutlined,
  CopyOutlined,
  CheckOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoginDto } from '../../types';

const { Title, Text } = Typography;

export const LoginPage: React.FC = () => {
  const [form] = Form.useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleSubmit = async (values: LoginDto) => {
    setError(null);
    setLoading(true);
    try {
      const normalizedValues: LoginDto = {
        ...values,
        email: values.email.trim().toLowerCase(),
      };
      await login(normalizedValues);
      const stored = localStorage.getItem('quaudit_user');
      const currentUser = stored ? JSON.parse(stored) : null;
      if (
        currentUser?.role === 'SUPPLIER' &&
        (currentUser.isApproved === false || currentUser.supplier?.isApproved === false)
      ) {
        navigate('/pending-approval', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (value: string, fieldKey: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(fieldKey);
      message.success(`${label} copied to clipboard`);
      setTimeout(() => {
        setCopiedField((prev) => (prev === fieldKey ? null : prev));
      }, 1500);
    } catch {
      message.error('Failed to copy to clipboard');
    }
  };

  const renderCredentialRow = (label: string, value: string, fieldKey: string) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        padding: '4px 0',
      }}
    >
      <div style={{ minWidth: 0, flex: 1 }}>
        <Text type="secondary" style={{ fontSize: 12, marginRight: 6 }}>
          {label}:
        </Text>
        <Text code style={{ fontSize: 12.5, wordBreak: 'break-all' }}>
          {value}
        </Text>
      </div>
      <Tooltip title={copiedField === fieldKey ? 'Copied!' : `Copy ${label.toLowerCase()}`}>
        <Button
          type="text"
          size="small"
          icon={
            copiedField === fieldKey ? (
              <CheckOutlined style={{ color: '#52c41a' }} />
            ) : (
              <CopyOutlined style={{ color: '#64748b' }} />
            )
          }
          onClick={() => handleCopy(value, fieldKey, label)}
          aria-label={`Copy ${label.toLowerCase()}`}
        />
      </Tooltip>
    </div>
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f0f4f8 0%, #d9e2ec 100%)',
        padding: '24px 16px',
      }}
    >
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div
            style={{
              display: 'inline-flex',
              width: 52,
              height: 52,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 26,
              fontWeight: 800,
              boxShadow: '0 4px 12px rgba(22, 119, 255, 0.35)',
              marginBottom: 12,
            }}
          >
            Q
          </div>
          <Title level={2} style={{ margin: 0, fontWeight: 700, color: '#0f172a' }}>
            QuAudit
          </Title>
          <Text type="secondary" style={{ fontSize: 14 }}>
            Supplier Monitoring & Questionnaire Management
          </Text>
        </div>

        <Card
          style={{
            borderRadius: 12,
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.6)',
          }}
          bodyStyle={{ padding: '32px 28px' }}
        >
          {error && (
            <Alert
              message={error}
              type="error"
              showIcon
              closable
              onClose={() => setError(null)}
              style={{ marginBottom: 20 }}
            />
          )}

          <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark="optional">
            <Form.Item
              name="email"
              label="Email Address"
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Please enter a valid email' },
              ]}
            >
              <Input
                prefix={<MailOutlined style={{ color: '#9ca3af' }} />}
                placeholder="name@company.com"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true, message: 'Please enter your password' }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#9ca3af' }} />}
                placeholder="••••••••"
                size="large"
              />
            </Form.Item>

            <Form.Item style={{ marginTop: 24 }}>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={loading}
                style={{ fontWeight: 600, height: 44 }}
              >
                Sign In
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ fontWeight: 600 }}>
                Register as Supplier
              </Link>
            </Text>
          </div>

          <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px dashed #e2e8f0' }}>
            <Text
              type="secondary"
              style={{
                fontSize: 12,
                display: 'block',
                textAlign: 'center',
                marginBottom: 10,
                fontWeight: 600,
                letterSpacing: '0.03em',
              }}
            >
              DEMO ACCOUNTS
            </Text>

            <Collapse
              size="small"
              accordion
              items={[
                {
                  key: 'supervisor',
                  label: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 500 }}>
                      <SafetyCertificateOutlined style={{ color: '#1677ff' }} />
                      Supervisor Account
                    </span>
                  ),
                  children: (
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 6,
                          fontSize: 12,
                          color: '#475569',
                          background: '#f8fafc',
                          padding: '6px 10px',
                          borderRadius: 6,
                          marginBottom: 8,
                          lineHeight: 1.45,
                        }}
                      >
                        <InfoCircleOutlined style={{ color: '#1677ff', marginTop: 3, flexShrink: 0 }} />
                        <span>
                          There is only a single supervisor account, and self-registration is not available for this role.
                        </span>
                      </div>
                      {renderCredentialRow('Email', 'supervisor@quaudit.com', 'sup-email')}
                      {renderCredentialRow('Password', 'Supervisor@123456', 'sup-pass')}
                    </div>
                  ),
                },
                {
                  key: 'supplier',
                  label: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 500 }}>
                      <ShopOutlined style={{ color: '#13c2c2' }} />
                      Supplier Account
                    </span>
                  ),
                  children: (
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 6,
                          fontSize: 12,
                          color: '#475569',
                          background: '#f8fafc',
                          padding: '6px 10px',
                          borderRadius: 6,
                          marginBottom: 8,
                          lineHeight: 1.45,
                        }}
                      >
                        <InfoCircleOutlined style={{ color: '#13c2c2', marginTop: 3, flexShrink: 0 }} />
                        <span>
                          You can use the demo supplier account below, or register a new supplier account above.
                        </span>
                      </div>
                      {renderCredentialRow('Email', 'supplier@quaudit.com', 'spl-email')}
                      {renderCredentialRow('Password', 'Supplier@123456', 'spl-pass')}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};
