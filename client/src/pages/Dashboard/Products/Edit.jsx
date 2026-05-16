import { useAuth } from '@/context/AuthContext'
import { InboxOutlined, LeftOutlined, LoadingOutlined } from '@ant-design/icons'
import { Button, Card, Col, Form, Input, InputNumber, Row, Select, Space, Typography, Upload } from 'antd'
import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

const { Title, Paragraph, Text } = Typography

const categoryOptions = [
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Clothing', label: 'Clothing' },
  { value: 'Books', label: 'Books' },
  { value: 'Home & Kitchen', label: 'Home & Kitchen' },
]

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

const Edit = () => {
  const { backendURL } = useAuth()
  const navigate = useNavigate()
  const { id } = useParams()
  const [form] = Form.useForm()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [fileList, setFileList] = useState([])
  const [currentImageUrl, setCurrentImageUrl] = useState('')

  const selectedFile = useMemo(() => fileList[0]?.originFileObj || null, [fileList])

  const getProduct = async () => {
    setIsLoading(true)

    try {
      const res = await axios.get(`${backendURL}/api/product/get-single/${id}`, {
        withCredentials: true,
      })

      const product = res.data?.product

      if (!product) {
        window.toastify('Product not found', 'error')
        navigate('/dashboard/products')
        return
      }

      form.setFieldsValue({
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        stock: product.stock,
        status: product.status || 'active',
      })
      setCurrentImageUrl(product.imageUrl || '')
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load product'
      window.toastify(message, 'error')
      navigate('/dashboard/products')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (backendURL && id) {
      getProduct()
    }
  }, [backendURL, id])

  const handleFileChange = ({ fileList: nextFileList }) => {
    setFileList(nextFileList.slice(-1))
  }

  const handleReset = () => {
    form.resetFields()
    setFileList([])
    setCurrentImageUrl('')
  }

  const handleSubmit = async (values) => {
    if (!id) {
      window.toastify('Product id is missing', 'error')
      return
    }

    const formData = new FormData()
    formData.append('name', values.name)
    formData.append('description', values.description)
    formData.append('price', values.price)
    formData.append('category', values.category)
    formData.append('stock', values.stock)
    formData.append('status', values.status)

    if (selectedFile) {
      formData.append('image', selectedFile)
    }

    setIsSubmitting(true)

    try {
      const res = await axios.patch(`${backendURL}/api/product/update/${id}`, formData, {
        withCredentials: true,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      const { message } = res.data
      window.toastify(message || 'Product updated successfully', 'success')
      handleReset()
      navigate('/dashboard/products')
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update product'
      window.toastify(message, 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className='min-h-screen bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.16),transparent_38%),linear-gradient(135deg,#f8fafc_0%,#eef2ff_55%,#ffffff_100%)] px-4 py-8'>
      <div className='mx-auto w-full max-w-5xl'>
        <div className='mb-6 flex items-center justify-between gap-4'>
          <div>
            <Title level={2} className='mb-1!'>Edit Product</Title>
            <Paragraph className='mb-0! text-slate-600'>Update product details and optionally replace the current image.</Paragraph>
          </div>
          <Button size='large' type='primary' icon={<LeftOutlined />}>
            <Link to='/dashboard/products'>Back to Products</Link>
          </Button>
        </div>

        <Card className='shadow-xl shadow-slate-200/60' variant='borderless'>
          <Form
            form={form}
            layout='vertical'
            initialValues={{ category: 'Electronics', status: 'active' }}
            onFinish={handleSubmit}
            scrollToFirstError
          >
            <Row gutter={20}>
              <Col xs={24} lg={14}>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      label='Product Name'
                      name='name'
                      rules={[
                        { required: true, message: 'Product name is required' },
                        { min: 3, message: 'Product name must be at least 3 characters' },
                      ]}
                    >
                      <Input size='large' placeholder='Enter product name' />
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={12}>
                    <Form.Item
                      label='Category'
                      name='category'
                      rules={[{ required: true, message: 'Category is required' }]}
                    >
                      <Select size='large' options={categoryOptions} placeholder='Select category' />
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={12}>
                    <Form.Item
                      label='Price'
                      name='price'
                      rules={[{ required: true, message: 'Price is required' }]}
                    >
                      <InputNumber
                        size='large'
                        min={0}
                        className='w-full'
                        style={{ width: '100%' }}
                        placeholder='Enter price'
                        controls={false}
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={12}>
                    <Form.Item
                      label='Stock'
                      name='stock'
                      rules={[{ required: true, message: 'Stock is required' }]}
                    >
                      <InputNumber
                        size='large'
                        min={0}
                        className='w-full'
                        style={{ width: '100%' }}
                        placeholder='Enter stock'
                        controls={false}
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={12}>
                    <Form.Item
                      label='Status'
                      name='status'
                      rules={[{ required: true, message: 'Status is required' }]}
                    >
                      <Select size='large' options={statusOptions} placeholder='Select status' />
                    </Form.Item>
                  </Col>

                  <Col span={24}>
                    <Form.Item
                      label='Description'
                      name='description'
                      rules={[
                        { required: true, message: 'Description is required' },
                        { min: 10, message: 'Description must be at least 10 characters' },
                      ]}
                    >
                      <Input.TextArea rows={7} placeholder='Enter product description' />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>

              <Col xs={24} lg={10}>
                <div className='rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5'>
                  <div className='mb-3 flex items-center gap-3'>
                    <div className='flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white'>
                      <InboxOutlined />
                    </div>
                    <div>
                      <Text strong className='block text-base'>Product Image</Text>
                      <Text className='text-slate-500'>Upload a new image to replace the current one.</Text>
                    </div>
                  </div>

                  <Upload.Dragger
                    accept='image/*'
                    beforeUpload={() => false}
                    fileList={fileList}
                    maxCount={1}
                    onChange={handleFileChange}
                    onRemove={() => {
                      setFileList([])
                      return true
                    }}
                    className='bg-white!'
                  >
                    <p className='ant-upload-drag-icon'>
                      <InboxOutlined />
                    </p>
                    <p className='ant-upload-text'>Click or drag image to this area</p>
                    <p className='ant-upload-hint'>PNG, JPG, JPEG, or WEBP are supported.</p>
                  </Upload.Dragger>

                  <div className='mt-4 rounded-xl bg-white p-4 text-sm text-slate-600'>
                    {selectedFile ? (
                      <div>
                        <Text strong className='block text-slate-800'>Selected File</Text>
                        <Text>{selectedFile.name}</Text>
                      </div>
                    ) : currentImageUrl ? (
                      <div className='space-y-2'>
                        <Text strong className='block text-slate-800'>Current Image</Text>
                        <img src={currentImageUrl} alt='Current product' className='h-40 w-full rounded-lg object-cover' />
                      </div>
                    ) : (
                      <Text>No image selected yet.</Text>
                    )}
                  </div>
                </div>
              </Col>

              <Col span={24} className='mt-2'>
                <Space size='middle' wrap>
                  <Button type='primary' htmlType='submit' size='large' loading={isSubmitting || isLoading} icon={isSubmitting ? <LoadingOutlined /> : null}>
                    Update Product
                  </Button>
                  <Button size='large' onClick={handleReset} disabled={isSubmitting}>
                    Reset Form
                  </Button>
                </Space>
              </Col>
            </Row>
          </Form>
        </Card>
      </div>
    </div>
  )
}

export default Edit