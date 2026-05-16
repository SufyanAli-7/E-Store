import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Card, Form, Input, Modal, Popconfirm, Select, Space, Table, Tag, Typography } from 'antd'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import axios from 'axios'
import { useAuth } from '@/context/AuthContext'

const { Title, Text } = Typography

const roleOptions = [
  { label: 'User', value: 'user' },
  { label: 'Super Admin', value: 'superAdmin' },
]

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
]

const Users = () => {
  const { backendURL, user } = useAuth()
  const [form] = Form.useForm()
  const [documents, setDocuments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [isAccessDenied, setIsAccessDenied] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingUid, setDeletingUid] = useState('')

  const isSuperAdmin = user?.role === 'superAdmin'

  const getDocuments = useCallback(() => {
    axios.get(`${backendURL}/api/user/all-users`, { withCredentials: true })
      .then((res) => {
        const { users: fetchedUsers = [] } = res.data || {}
        setDocuments(fetchedUsers)
      })
      .catch((err) => {
        const status = err.response?.status
        const message = err.response?.data?.message || 'Failed to load users'

        if (status === 403) {
          setIsAccessDenied(true)
          setErrorMessage(message)
          setDocuments([])
          return
        }

        setErrorMessage(message)
        setDocuments([])
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [backendURL])

  useEffect(() => {
    if (backendURL) {
      getDocuments()
    }
  }, [backendURL, getDocuments  ])

  const handleRefresh = () => {
    setIsLoading(true)
    setErrorMessage('')
    setIsAccessDenied(false)
    getDocuments()
  }

  const openEditModal = (record) => {
    setEditingUser(record)
    setIsEditModalOpen(true)
    form.setFieldsValue({
      fullName: record.fullName,
      email: record.email,
      role: record.role,
      status: record.status,
    })
  }

  const closeEditModal = () => {
    setIsEditModalOpen(false)
    setEditingUser(null)
    form.resetFields()
  }

  const handleEditSubmit = (values) => {
    if (!editingUser) return

    setIsSaving(true)

    axios.patch(
      `${backendURL}/api/user/update-user-by-superAdmin`,
      {
        uid: editingUser.uid,
        ...values,
      },
      { withCredentials: true }
    )
      .then((res) => {
        const { message } = res.data || {}
        window.toastify(message || 'User updated successfully', 'success')
        closeEditModal()
        handleRefresh()
      })
      .catch((err) => {
        const message = err.response?.data?.message || 'Failed to update user'
        window.toastify(message, 'error')
      })
      .finally(() => {
        setIsSaving(false)
      })
  }

  const handleDeleteUser = (record) => {
    setDeletingUid(record.uid)

    axios.delete(`${backendURL}/api/user/delete-user-by-superAdmin/${record.uid}`, {
      withCredentials: true,
    })
      .then((res) => {
        const { message } = res.data || {}
        window.toastify(message || 'User deleted successfully', 'success')
        handleRefresh()
      })
      .catch((err) => {
        const message = err.response?.data?.message || 'Failed to delete user'
        window.toastify(message, 'error')
      })
      .finally(() => {
        setDeletingUid('')
      })
  }

  const columns = [
    {
      title: 'Full Name',
      dataIndex: 'fullName',
      key: 'fullName',
      render: (value) => <Text strong>{value || '-'}</Text>,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (value) => (
        <Tag color={value === 'superAdmin' ? 'gold' : 'blue'}>{value || '-'}</Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (value) => (
        <Tag color={value === 'active' ? 'green' : 'red'}>{value || '-'}</Tag>
      ),
    },
    ...(isSuperAdmin ? [{
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      render: (_, record) => (
        <Space size='small'>
          <Button
            type='link'
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          >
            Edit
          </Button>

          {record.uid !== user?.uid ? (
            <Popconfirm
              title='Delete this user?'
              description='This action cannot be undone.'
              okText='Delete'
              okButtonProps={{ danger: true, loading: deletingUid === record.uid }}
              cancelText='Cancel'
              onConfirm={() => handleDeleteUser(record)}
            >
              <Button
                type='link'
                danger
                icon={<DeleteOutlined />}
                loading={deletingUid === record.uid}
              >
                Delete
              </Button>
            </Popconfirm>
          ) : (
            <Button type='link' danger icon={<DeleteOutlined />} disabled>
              Delete
            </Button>
          )}
        </Space>
      ),
    }] : []),
  ]

  return (
    <Card className='shadow-sm'>
      <Space orientation='vertical' size='middle' style={{ width: '100%' }}>
        <div className='flex flex-col gap-2 md:flex-row md:items-end md:justify-between mb-2'>
          <div>
            <Title level={2} style={{ marginBottom: 0 }}>Users</Title>            
          </div>
          <Button onClick={handleRefresh} loading={isLoading} type='primary'>
            Refresh
          </Button>
        </div>

        {isAccessDenied && (
          <Alert
            type='error'
            showIcon
            title='Access denied'
            description={errorMessage}
          />
        )}

        {!isAccessDenied && errorMessage && (
          <Alert
            type='error'
            showIcon
            title='Unable to load users'
            description={errorMessage}
          />
        )}

        <Table
          rowKey='uid'
          loading={isLoading}
          columns={columns}
          dataSource={documents}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          locale={{ emptyText: 'No users found.' }}
          scroll={{ x: 900 }}
        />

        <Modal
          title={`Edit User${editingUser?.fullName ? `: ${editingUser.fullName}` : ''}`}
          open={isEditModalOpen}
          onCancel={closeEditModal}
          okText='Save Changes'
          confirmLoading={isSaving}
          destroyOnHidden
          onOk={() => form.submit()}
        >
          <Form
            form={form}
            layout='vertical'
            preserve={false}
            onFinish={handleEditSubmit}
          >
            <Form.Item
              label='Full Name'
              name='fullName'
              rules={[{ required: true, message: 'Full name is required' }]}
            >
              <Input placeholder='Enter full name' />
            </Form.Item>

            <Form.Item
              label='Email'
              name='email'
              rules={[
                { required: true, message: 'Email is required' },
                { type: 'email', message: 'Enter a valid email' },
              ]}
            >
              <Input placeholder='Enter email address' />
            </Form.Item>

            <Form.Item
              label='Role'
              name='role'
              rules={[{ required: true, message: 'Role is required' }]}
            >
              <Select options={roleOptions} />
            </Form.Item>

            <Form.Item
              label='Status'
              name='status'
              rules={[{ required: true, message: 'Status is required' }]}
            >
              <Select options={statusOptions} />
            </Form.Item>
          </Form>
        </Modal>
      </Space>
    </Card>
  )
}

export default Users