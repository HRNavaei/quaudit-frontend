import React, { useEffect, useState } from 'react';
import { Card, Tag, Typography, Spin } from 'antd';
import {
  InfoCircleOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { useNotifications } from '../../context/NotificationContext';
import { Notification } from '../../types';
import { EmptyState } from '../../components/common/EmptyState';
import { useIsMobile } from '../../hooks/useIsMobile';

const { Title, Text, Paragraph } = Typography;

export const NotificationListPage: React.FC = () => {
  const isMobile = useIsMobile();
  const { notifications, markAllAsRead, isLoading } = useNotifications();
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const unreadIds = notifications.filter((n) => !n.isRead).map((n) => n.id);
    if (unreadIds.length > 0) {
      setHighlightedIds((prev) => {
        const next = new Set(prev);
        unreadIds.forEach((id) => next.add(id));
        return next;
      });
      markAllAsRead();
    }
  }, [notifications, markAllAsRead]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'SUCCESS':
      case 'SUBMISSION':
        return <CheckCircleOutlined style={{ color: '#52c41a', fontSize: isMobile ? 18 : 20 }} />;
      case 'WARNING':
        return <WarningOutlined style={{ color: '#faad14', fontSize: isMobile ? 18 : 20 }} />;
      case 'URGENT':
        return <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: isMobile ? 18 : 20 }} />;
      case 'INFO':
      default:
        return <InfoCircleOutlined style={{ color: '#1677ff', fontSize: isMobile ? 18 : 20 }} />;
    }
  };

  return (
    <div style={{ maxWidth: 850, margin: '0 auto' }}>
      <div style={{ marginBottom: 16 }}>
        <Title level={isMobile ? 4 : 3} style={{ margin: 0, color: '#0f172a' }}>
          Notifications & Compliance Alerts
        </Title>
        <Text type="secondary" style={{ fontSize: isMobile ? 12 : 14 }}>
          System notices, assignment dispatches, and audit submission confirmations.
        </Text>
      </div>

      <Card
        bordered={false}
        styles={{ body: { padding: isMobile ? 12 : 20 } }}
        style={{ borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
      >
        {isLoading && notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin tip="Loading notifications..." />
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            title="No Notifications"
            description="You have not received any notifications yet."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {notifications.map((item: Notification) => {
              const isNew = !item.isRead || highlightedIds.has(item.id);
              return (
                <div
                  key={item.id}
                  style={{
                    padding: isMobile ? '12px 14px' : '16px 20px',
                    borderRadius: 8,
                    background: isNew ? '#f0f7ff' : '#ffffff',
                    border: isNew ? '1px solid #bae0ff' : '1px solid #f0f0f0',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: isMobile ? 12 : 16,
                  }}
                >
                  <div style={{ flexShrink: 0, marginTop: 2 }}>
                    {getNotificationIcon(item.type)}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Header: Title and tags */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        flexWrap: 'wrap',
                        marginBottom: 4,
                      }}
                    >
                      <Text
                        strong
                        style={{
                          color: '#0f172a',
                          fontSize: isMobile ? 13.5 : 14,
                          lineHeight: 1.4,
                          wordBreak: 'break-word',
                        }}
                      >
                        {item.title}
                      </Text>
                      {isNew && (
                        <Tag
                          color="processing"
                          style={{
                            fontSize: 10,
                            lineHeight: '16px',
                            padding: '0 6px',
                            margin: 0,
                          }}
                        >
                          NEW
                        </Tag>
                      )}
                      <Tag
                        color="default"
                        style={{
                          fontSize: 10,
                          lineHeight: '16px',
                          padding: '0 6px',
                          margin: 0,
                        }}
                      >
                        {item.type}
                      </Tag>
                    </div>

                    {/* Message body */}
                    <Paragraph
                      style={{
                        margin: '4px 0 8px',
                        color: '#334155',
                        fontSize: isMobile ? 13 : 13.5,
                        lineHeight: 1.5,
                        wordBreak: 'break-word',
                      }}
                    >
                      {item.message}
                    </Paragraph>

                    {/* Footer: timestamp */}
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      {new Date(item.createdAt).toLocaleString()}
                    </Text>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};
