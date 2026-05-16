import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alert, Button, Card, Col, Descriptions, Divider, Row, Space, Table, Tag, Typography } from 'antd'
import axios from 'axios'
import { useAuth } from '@/context/AuthContext'

const { Title, Text } = Typography

const paymentStatusColors = {
  pending: 'gold',
  paid: 'green',
  failed: 'red',
  refunded: 'purple',
}

const orderStatusColors = {
  pending: 'gold',
  confirmed: 'blue',
  shipped: 'cyan',
  delivered: 'green',
  cancelled: 'red',
}

const Orders = () => {
  const { backendURL, user } = useAuth()
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [isAccessDenied, setIsAccessDenied] = useState(false)
  const [deletingOrderId, setDeletingOrderId] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState('')

  const isSuperAdmin = user?.role === 'superAdmin'

  const getOrders = useCallback(() => {
    if (!backendURL) {
      setIsLoading(false)
      return
    }

    axios.get(`${backendURL}/api/order/all`, { withCredentials: true })
      .then((res) => {
        const { orders: fetchedOrders = [] } = res.data || {}
        setOrders(fetchedOrders)
      })
      .catch((err) => {
        const status = err.response?.status
        const message = err.response?.data?.message || 'Failed to load orders'

        if (status === 401 || status === 403) {
          setIsAccessDenied(true)
          setErrorMessage(message)
          setOrders([])
          return
        }

        setErrorMessage(message)
        setOrders([])
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [backendURL])

  useEffect(() => {
    if (backendURL) {
      getOrders()
    }
  }, [backendURL, getOrders])

  const handleRefresh = () => {
    setIsLoading(true)
    setErrorMessage('')
    setIsAccessDenied(false)
    getOrders()
  }

  const handleDeleteOrder = (orderId) => {
    if (!backendURL || !orderId) return

    setDeletingOrderId(orderId)

    axios.delete(`${backendURL}/api/order/delete/${orderId}`, {
      withCredentials: true,
    })
      .then((res) => {
        window.toastify(res.data?.message || 'Order deleted successfully', 'success')
        handleRefresh()
      })
      .catch((err) => {
        window.toastify(err.response?.data?.message || 'Failed to delete order', 'error')
      })
      .finally(() => {
        setDeletingOrderId('')
      })
  }

  const handleMarkAsDelivered = (orderId) => {
    if (!backendURL || !orderId) return

    setUpdatingOrderId(orderId)

    axios.patch(`${backendURL}/api/order/update/${orderId}`, {
      status: 'delivered',
      paymentStatus: 'paid',
    }, {
      withCredentials: true,
    })
      .then((res) => {
        window.toastify(res.data?.message || 'Order marked as delivered', 'success')
        handleRefresh()
      })
      .catch((err) => {
        window.toastify(err.response?.data?.message || 'Failed to update order', 'error')
      })
      .finally(() => {
        setUpdatingOrderId('')
      })
  }

  const columns = useMemo(() => [
    {
      title: 'Order ID',
      dataIndex: 'id',
      key: 'id',
      render: (value) => <Text copyable strong>{value || '-'}</Text>,
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_, record) => (
        <Space direction='vertical' size={0}>
          <Text strong>{record.shippingAddress?.fullName || '-'}</Text>
          <Text copyable type='secondary'>{record.uid || '-'}</Text>
        </Space>
      ),
    },
    {
      title: 'Items',
      key: 'items',
      render: (_, record) => (
        <Space wrap size={[6, 6]}>
          {(record.items || []).map((item) => (
            <Tag key={`${record.id}-${item.productId}`} color='blue' className='m-0'>
              {item.name} x{item.quantity}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: 'Total',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (value) => <Text strong>PKR {value ?? 0}</Text>,
    },
    {
      title: 'Payment',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      render: (value) => (
        <Tag color={paymentStatusColors[value] || 'default'} className='capitalize'>
          {value || 'pending'}
        </Tag>
      ),
    },
    {
      title: 'Order Status',
      dataIndex: 'status',
      key: 'status',
      render: (value) => (
        <Tag color={orderStatusColors[value] || 'default'} className='capitalize'>
          {value || 'pending'}
        </Tag>
      ),
    },
    {
      title: 'Placed At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (value) => (value ? new Date(value).toLocaleString() : '-'),
    },
    ...(isSuperAdmin ? [{
      title: 'Action',
      key: 'action',
      fixed: 'right',
      width: 180,
      render: (_, record) => (
        <Space size='small' wrap>
          <Button
            type='primary'
            size='small'
            loading={updatingOrderId === record.id}
            disabled={record.status === 'delivered'}
            onClick={() => handleMarkAsDelivered(record.id)}
          >
            Mark Delivered
          </Button>
          <Button
            danger
            size='small'
            loading={deletingOrderId === record.id}
            onClick={() => handleDeleteOrder(record.id)}
          >
            Delete
          </Button>
        </Space>
      ),
    }] : []),
  ], [deletingOrderId, handleDeleteOrder, handleMarkAsDelivered, isSuperAdmin, updatingOrderId])

  const expandedRowRender = (record) => (
    <div className='rounded-2xl border border-slate-200 bg-slate-50 p-4'>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={10}>
          <Card className='h-full rounded-2xl border-slate-200' styles={{ body: { padding: 16 } }}>
            <Descriptions title='Shipping Details' column={1} size='small' colon={false}>
              <Descriptions.Item label='Full Name'>{record.shippingAddress?.fullName || '-'}</Descriptions.Item>
              <Descriptions.Item label='Phone'>{record.shippingAddress?.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label='Address'>{record.shippingAddress?.address || '-'}</Descriptions.Item>
              <Descriptions.Item label='City'>{record.shippingAddress?.city || '-'}</Descriptions.Item>
              <Descriptions.Item label='State'>{record.shippingAddress?.state || '-'}</Descriptions.Item>
              <Descriptions.Item label='Postal Code'>{record.shippingAddress?.postalCode || '-'}</Descriptions.Item>
              <Descriptions.Item label='Country'>{record.shippingAddress?.country || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} lg={14}>
          <Card className='h-full rounded-2xl border-slate-200' styles={{ body: { padding: 16 } }}>
            <Space direction='vertical' size={12} className='w-full'>
              <div>
                <Title level={5} style={{ marginBottom: 4 }}>Order Items</Title>
                <Text type='secondary'>{(record.items || []).length} item(s) in this order</Text>
              </div>

              <Divider className='my-0' />

              <Space direction='vertical' size={12} className='w-full'>
                {(record.items || []).map((item) => (
                  <div key={`${record.id}-${item.productId}`} className='flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between'>
                    <div className='min-w-0'>
                      <Text strong className='block truncate'>{item.name}</Text>
                      <Text type='secondary' className='block'>
                        {item.category} | Qty: {item.quantity} | Product ID: {item.productId}
                      </Text>
                    </div>
                    <div className='flex flex-wrap items-center gap-2'>
                      <Tag color='blue' className='m-0'>PKR {item.price}</Tag>
                      <Tag color='green' className='m-0'>Subtotal PKR {Number(item.price || 0) * Number(item.quantity || 0)}</Tag>
                    </div>
                  </div>
                ))}
              </Space>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  )

  return (
    <Card className='shadow-sm'>
      <Space orientation='vertical' size='middle' style={{ width: '100%' }}>
        <div className='mb-2 flex flex-col gap-2 md:flex-row md:items-end md:justify-between'>
          <div>
            <Title level={2} style={{ marginBottom: 0 }}>Orders</Title>
          </div>
          <Button onClick={handleRefresh} loading={isLoading} type='primary'>
            Refresh
          </Button>
        </div>

        {isAccessDenied && (
          <Alert
            type='error'
            showIcon
            message='Access denied'
            description={errorMessage}
          />
        )}

        {!isAccessDenied && errorMessage && (
          <Alert
            type='error'
            showIcon
            message='Unable to load orders'
            description={errorMessage}
          />
        )}

        <Table
          rowKey='id'
          loading={isLoading}
          columns={columns}
          dataSource={orders}
          expandable={{
            expandedRowRender,
            rowExpandable: (record) => Boolean(record.items?.length || record.shippingAddress),
          }}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          locale={{ emptyText: 'No orders found.' }}
          scroll={{ x: 1400 }}
        />
      </Space>
    </Card>
  )
}

export default Orders