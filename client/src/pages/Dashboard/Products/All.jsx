import { useAuth } from '@/context/AuthContext'
import { Button, Card, Col, Image, Popconfirm, Row, Space, Table, Tag, Typography } from 'antd'
import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const { Title, Paragraph, Text } = Typography

const All = () => {
  const { backendURL } = useAuth()
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  const getProducts = async () => {
    setIsLoading(true)

    try {
      const res = await axios.get(`${backendURL}/api/product/all`, {
        withCredentials: true,
      })

      setProducts(res.data?.products || [])
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load products'
      window.toastify(message, 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (productId) => {
    try {
      const res = await axios.delete(`${backendURL}/api/product/delete/${productId}`, {
        withCredentials: true,
      })

      const { message } = res.data
      window.toastify(message || 'Product deleted successfully', 'success')
      getProducts()
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete product'
      window.toastify(message, 'error')
    }
  }

  useEffect(() => {
    if (backendURL) {
      getProducts()
    }
  }, [backendURL])

  const columns = useMemo(
    () => [
      {
        title: 'Image',
        dataIndex: 'imageUrl',
        key: 'imageUrl',
        width: 60,
        render: (imageUrl, record) => (
          <div className='flex items-center gap-3'>
            <Image
              src={imageUrl}
              alt={record.name}
              preview={true}
              width={56}
              height={56}
              style={{ borderRadius: 8, objectFit: 'cover', border: '1px solid #e2e8f0' }}
            />
          </div>
        ),
      },
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        width: 150,
      },
      {
        title: 'Price',
        dataIndex: 'price',
        key: 'price',
        width: 80,
        render: (price) => <Text strong>PKR {price}</Text>,
      },
      {
        title: 'Stock',
        dataIndex: 'stock',
        key: 'stock',
        width: 80,
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        width: 80,
        render: (status) => (
          <Tag color={status === 'active' ? 'green' : 'red'} className='capitalize'>
            {status || 'unknown'}
          </Tag>
        ),
      },
      {
        title: 'Category',
        dataIndex: 'category',
        key: 'category',
        width: 100,
      },
      {
        title: 'Description',
        dataIndex: 'description',
        key: 'description',
        ellipsis: true,
        width: 150,
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 100,
        render: (_, record) => (
          <Space size='small' wrap>
            <Button type='primary' size='small'>
              <Link to={`/dashboard/products/edit/${record.id}`}>Edit</Link>
            </Button>
            <Popconfirm
              title='Delete this product?'
              description='This action cannot be undone.'
              okText='Delete'
              cancelText='Cancel'
              okButtonProps={{ danger: true }}
              placement='topRight'
              onConfirm={() => handleDelete(record.id)}
            >
              <Button danger size='small'>
                Delete
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [backendURL]
  )

  return (
    <div className='min-h-screen bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.12),transparent_34%),linear-gradient(135deg,#f8fafc_0%,#eef2ff_55%,#ffffff_100%)] px-4 py-8'>
      <div className='mx-auto w-full max-w-7xl'>
        <Row gutter={[16, 16]} align='middle' justify='space-between' className='mb-6'>
          <Col>
            <Title level={2} className='mb-1!'>All Products</Title>
            {/* <Paragraph className='mb-0! text-slate-600'>Browse every product created from the dashboard.</Paragraph> */}
          </Col>
          <Col>
            <Button type='primary' size='large'>
              <Link to='/dashboard/products/add'>Add Product</Link>
            </Button>
          </Col>
        </Row>

        <Card className='shadow-xl shadow-slate-200/60' variant='borderless'>
          <Table
            columns={columns}
            dataSource={products}
            loading={isLoading}
            rowKey={(record) => record.id || record._id}
            pagination={{ pageSize: 8, showSizeChanger: true }}
            scroll={{ x: 1100 }}
            locale={{ emptyText: 'No products found' }}
          />
        </Card>
      </div>
    </div>
  )
}

export default All