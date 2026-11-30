import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  Space,
  Typography,
  Popconfirm,
  Tag,
  message,
  Tooltip,
  Select,
  Input,
  Modal,
  Form,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SendOutlined,
  BarChartOutlined,
  EyeOutlined,
  CopyOutlined,
  LockOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { questionnairesApi } from '../../api/questionnaires';
import { suppliersApi } from '../../api/suppliers';
import { productsApi } from '../../api/products';
import { assignmentsApi } from '../../api/assignments';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { Questionnaire, QuestionnaireStatus } from '../../types';
import { useIsMobile } from '../../hooks/useIsMobile';

const { Title, Text, Paragraph } = Typography;

export const QuestionnaireListPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [searchText, setSearchText] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm] = Form.useForm();
  const [assigningQuestionnaire, setAssigningQuestionnaire] = useState<Questionnaire | null>(null);
  const [assignForm] = Form.useForm();
  const formSupplierId = Form.useWatch('supplierId', assignForm);

  useEffect(() => {
    if (location.state?.openCreateModal) {
      createForm.resetFields();
      setIsCreateModalOpen(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state, createForm]);

  const { data: questionnaires = [], isLoading } = useQuery({
    queryKey: ['questionnaires'],
    queryFn: () => questionnairesApi.getAll(),
  });

  const { data: suppliers = [] } = useQuery({
    queryKey: ['suppliers'],
    queryFn: () => suppliersApi.getAll(),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => productsApi.getAll(),
  });

  const eligibleProducts = formSupplierId
    ? products.filter((p) => p.supplierId === formSupplierId)
    : [];

  const assignMutation = useMutation({
    mutationFn: assignmentsApi.create,
    onSuccess: () => {
      message.success('Questionnaire assigned successfully');
      queryClient.invalidateQueries({ queryKey: ['questionnaires'] });
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      setAssigningQuestionnaire(null);
      assignForm.resetFields();
    },
    onError: (err: any) => {
      if (err?.response?.status === 409) {
        message.error(
          err?.response?.data?.message ||
            'This questionnaire is already assigned to the selected supplier (and product).'
        );
      } else {
        message.error(err?.response?.data?.message || err?.message || 'Failed to assign questionnaire');
      }
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: { title: string; description?: string }) =>
      questionnairesApi.create({
        title: values.title.trim(),
        description: values.description?.trim(),
        status: 'DRAFT',
      }),
    onSuccess: (newQ) => {
      message.success(`Draft questionnaire "${newQ.title}" created successfully.`);
      queryClient.invalidateQueries({ queryKey: ['questionnaires'] });
      setIsCreateModalOpen(false);
      createForm.resetFields();
      navigate(`/questionnaires/${newQ.id}/edit`);
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message || err?.message || 'Failed to create questionnaire');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => questionnairesApi.delete(id),
    onSuccess: () => {
      message.success('Draft questionnaire deleted.');
      queryClient.invalidateQueries({ queryKey: ['questionnaires'] });
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message || err?.message || 'Failed to delete questionnaire');
    },
  });

  const cloneMutation = useMutation({
    mutationFn: (id: string) => questionnairesApi.clone(id),
    onSuccess: (newQ) => {
      message.success(`Questionnaire cloned successfully as draft: "${newQ.title}"`);
      queryClient.invalidateQueries({ queryKey: ['questionnaires'] });
      navigate(`/questionnaires/${newQ.id}/edit`);
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message || err?.message || 'Failed to clone questionnaire');
    },
  });

  const filteredQuestionnaires = questionnaires.filter((q) => {
    const text = `${q.title} ${q.description || ''}`.toLowerCase();
    const matchSearch = !searchText || text.includes(searchText.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || q.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0, color: '#0f172a' }}>
            Questionnaire Management
          </Title>
          <Text type="secondary">
            Author dynamic compliance checklists, configure conditional branches, and manage audit assignments.
          </Text>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            createForm.resetFields();
            setIsCreateModalOpen(true);
          }}
          style={{ height: 40 }}
          block={isMobile}
        >
          Create Questionnaire
        </Button>
      </div>

      <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <div style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Input
            placeholder="Search questionnaires by title or description..."
            prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ flex: isMobile ? '1 1 100%' : '1 1 300px', minWidth: 200 }}
            allowClear
          />

          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: isMobile ? '100%' : 180 }}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'DRAFT', label: 'Drafts Only' },
              { value: 'ASSIGNED', label: 'Assigned (Locked)' },
            ]}
          />
        </div>

        <Table
          dataSource={filteredQuestionnaires}
          rowKey="id"
          loading={isLoading}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText: (
              <EmptyState
                title="No Questionnaires Found"
                description={
                  searchText || statusFilter !== 'ALL'
                    ? 'No questionnaires match your search or filter criteria.'
                    : 'No questionnaires created yet. Start by authoring your first audit checklist.'
                }
                actionText="Create Questionnaire"
                onAction={() => {
                  createForm.resetFields();
                  setIsCreateModalOpen(true);
                }}
              />
            ),
          }}
          columns={[
            {
              title: 'Title & Summary',
              key: 'title',
              render: (_, record: Questionnaire) => (
                <div style={{ maxWidth: 360 }}>
                  <Text strong style={{ color: '#0f172a', fontSize: 14 }}>
                    {record.title}
                  </Text>
                  {record.description && (
                    <Paragraph
                      type="secondary"
                      ellipsis={{ rows: 2 }}
                      style={{ margin: '4px 0 0', fontSize: 12 }}
                    >
                      {record.description}
                    </Paragraph>
                  )}
                </div>
              ),
            },
            {
              title: 'Status',
              dataIndex: 'status',
              key: 'status',
              render: (status: QuestionnaireStatus) => (
                <Space size={4}>
                  <StatusBadge status={status} />
                  {status === 'ASSIGNED' && (
                    <Tooltip title="Assigned & Locked: Content is immutable">
                      <LockOutlined style={{ color: '#64748b', fontSize: 12 }} />
                    </Tooltip>
                  )}
                </Space>
              ),
            },
            {
              title: 'Questions',
              key: 'questionsCount',
              render: (_, record) => (
                <Tag color="cyan">{record.questions?.length || 0} Questions</Tag>
              ),
            },
            {
              title: 'Assignments & Submissions',
              key: 'stats',
              render: (_, record) => (
                <div style={{ fontSize: 13 }}>
                  <div>Assigned: <strong>{record.assignmentsCount || 0}</strong></div>
                  <div style={{ color: '#52c41a' }}>Responses: <strong>{record.responsesCount || 0}</strong></div>
                </div>
              ),
            },
            {
              title: 'Actions',
              key: 'actions',
              render: (_, record: Questionnaire) => {
                const isAssigned = record.status === 'ASSIGNED';
                const isDraft = record.status === 'DRAFT';
                const hasQuestions = (record.questions?.length || 0) > 0;

                return (
                  <Space size={8}>
                    <Tooltip title={isAssigned ? 'View in Builder (Read-Only)' : 'Edit in Builder'}>
                      <Button
                        type="text"
                        icon={isAssigned ? <EyeOutlined /> : <EditOutlined />}
                        onClick={() => navigate(`/questionnaires/${record.id}/edit`)}
                      >
                        {isAssigned ? 'View' : 'Edit'}
                      </Button>
                    </Tooltip>

                    {/* Assign Action */}
                    <Tooltip
                      title={
                        !hasQuestions
                          ? 'Add at least one question before assigning to suppliers'
                          : 'Assign to a supplier'
                      }
                    >
                      <Button
                        type="text"
                        icon={<SendOutlined style={{ color: hasQuestions ? '#1677ff' : '#94a3b8' }} />}
                        disabled={!hasQuestions}
                        onClick={() => {
                          assignForm.resetFields();
                          setAssigningQuestionnaire(record);
                        }}
                      >
                        Assign
                      </Button>
                    </Tooltip>

                    {/* Clone Action for ASSIGNED questionnaires */}
                    {isAssigned && (
                      <Tooltip title="Clone questionnaire to new editable draft">
                        <Button
                          type="text"
                          icon={<CopyOutlined style={{ color: '#08979c' }} />}
                          loading={cloneMutation.isPending && cloneMutation.variables === record.id}
                          onClick={() => cloneMutation.mutate(record.id)}
                        >
                          Clone
                        </Button>
                      </Tooltip>
                    )}

                    <Tooltip title="View Response Analytics">
                      <Button
                        type="text"
                        icon={<BarChartOutlined style={{ color: '#722ed1' }} />}
                        onClick={() => navigate('/analytics', { state: { questionnaireId: record.id } })}
                      >
                        Analytics
                      </Button>
                    </Tooltip>

                    {/* Delete Action only for DRAFT */}
                    {isDraft && (
                      <Popconfirm
                        title="Delete Questionnaire"
                        description="Are you sure you want to delete this draft?"
                        onConfirm={() => deleteMutation.mutate(record.id)}
                        okText="Yes, Delete"
                        cancelText="Cancel"
                      >
                        <Button type="text" danger icon={<DeleteOutlined />}>
                          Delete
                        </Button>
                      </Popconfirm>
                    )}
                  </Space>
                );
              },
            },
          ]}
        />
      </Card>

      {/* Create Questionnaire Modal */}
      <Modal
        title="Create Questionnaire"
        open={isCreateModalOpen}
        onCancel={() => {
          if (!createMutation.isPending) {
            setIsCreateModalOpen(false);
            createForm.resetFields();
          }
        }}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setIsCreateModalOpen(false);
              createForm.resetFields();
            }}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={createMutation.isPending}
            onClick={() => createForm.submit()}
          >
            Create
          </Button>,
        ]}
        width={isMobile ? 'calc(100vw - 24px)' : 540}
        style={{ top: isMobile ? 16 : undefined }}
        destroyOnClose
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={(values) => createMutation.mutate(values)}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="title"
            label="Questionnaire Title"
            rules={[{ required: true, message: 'Please provide a unique title' }]}
          >
            <Input
              size="large"
              placeholder="e.g. ISO 9001 & Electrical Appliance Safety Audit (2026)"
              style={{ fontWeight: 600 }}
            />
          </Form.Item>

          <Form.Item name="description" label="Instructions & Purpose">
            <Input.TextArea
              rows={3}
              placeholder="Detail the scope of this audit, standards referenced, and required documentation..."
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Assign Questionnaire Modal */}
      <Modal
        title="Assign Questionnaire to Supplier"
        open={!!assigningQuestionnaire}
        onCancel={() => {
          setAssigningQuestionnaire(null);
          assignForm.resetFields();
        }}
        onOk={async () => {
          if (!assigningQuestionnaire) return;
          try {
            const values = await assignForm.validateFields();
            assignMutation.mutate({
              questionnaireId: assigningQuestionnaire.id,
              supplierId: values.supplierId,
              productId: values.productId || null,
            });
          } catch {
            // validation error
          }
        }}
        okText="Assign"
        confirmLoading={assignMutation.isPending}
        width={isMobile ? 'calc(100vw - 24px)' : 540}
        style={{ top: isMobile ? 16 : undefined }}
        destroyOnClose
      >
        {assigningQuestionnaire && (
          <div style={{ marginBottom: 16, padding: '10px 12px', background: '#f8fafc', borderRadius: 6, border: '1px solid #e2e8f0' }}>
            <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
              Questionnaire
            </Text>
            <Text strong style={{ fontSize: 14, color: '#0f172a' }}>
              {assigningQuestionnaire.title}
            </Text>
          </div>
        )}

        <Form form={assignForm} layout="vertical">
          <Form.Item
            name="supplierId"
            label="Target Supplier"
            rules={[{ required: true, message: 'Please select a supplier' }]}
          >
            <Select
              showSearch
              placeholder="Select manufacturing supplier"
              filterOption={(input, option) =>
                (option?.label as string ?? '').toLowerCase().includes(input.toLowerCase())
              }
              onChange={() => assignForm.setFieldValue('productId', undefined)}
              options={suppliers.map((s) => ({
                value: s.id,
                label: s.companyName,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="productId"
            label="Specific Product Line (Optional)"
            tooltip="Choose if this audit targets a specific certified product; leave empty for general facility-wide audit."
            help={
              formSupplierId && eligibleProducts.length === 0 ? (
                <span style={{ color: '#64748b' }}>
                  This supplier currently has no registered products. This audit will automatically target the general facility.
                </span>
              ) : undefined
            }
          >
            <Select
              showSearch
              filterOption={(input, option) =>
                (option?.label as string ?? '').toLowerCase().includes(input.toLowerCase())
              }
              placeholder={
                formSupplierId
                  ? eligibleProducts.length > 0
                    ? 'Select product (or leave empty for facility audit)'
                    : 'Facility-wide audit (No registered products)'
                  : 'Select supplier first'
              }
              allowClear
              disabled={!formSupplierId || eligibleProducts.length === 0}
              options={eligibleProducts.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.category || 'Appliance'})`,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
