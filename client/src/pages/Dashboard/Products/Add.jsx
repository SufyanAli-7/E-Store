import { useAuth } from '@/context/AuthContext'
import { InboxOutlined, LeftOutlined, LoadingOutlined } from '@ant-design/icons'
import { Button, Card, Col, Form, Input, InputNumber, Row, Select, Space, Typography, Upload } from 'antd'
import axios from 'axios'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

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

const Add = () => {
  const { backendURL } = useAuth()
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fileList, setFileList] = useState([])

  const selectedFile = useMemo(() => fileList[0]?.originFileObj || null, [fileList])

  const handleFileChange = ({ fileList: nextFileList }) => {
    setFileList(nextFileList.slice(-1))
  }

  const handleReset = () => {
    form.resetFields()
    setFileList([])
  }

  const handleSubmit = async (values) => {
    if (!selectedFile) {
      window.toastify('Please select a product image', 'error')
      return
    }

    const formData = new FormData()
    formData.append('name', values.name)
    formData.append('description', values.description)
    formData.append('price', values.price)
    formData.append('category', values.category)
    formData.append('stock', values.stock)
    formData.append('status', values.status)
    formData.append('image', selectedFile)

    setIsSubmitting(true)

    try {
      const res = await axios.post(`${backendURL}/api/product/create`, formData, {
        withCredentials: true,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      const { message } = res.data
      window.toastify(message || 'Product created successfully', 'success')
      handleReset()
      navigate('/dashboard/products')
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create product'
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
            <Title level={2} className='mb-1!'>Add Product</Title>
            <Paragraph className='mb-0! text-slate-600'>Create a new product and upload its main image in one step.</Paragraph>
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
                      <Input.TextArea rows={5} placeholder='Enter product description' />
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
                      <Text className='text-slate-500'>Upload one image that will be sent as `image`.</Text>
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
                    ) : (
                      <Text>No image selected yet.</Text>
                    )}
                  </div>
                </div>
              </Col>

              <Col span={24} className='mt-2'>
                <Space size='middle' wrap>
                  <Button type='primary' htmlType='submit' size='large' loading={isSubmitting} icon={isSubmitting ? <LoadingOutlined /> : null}>
                    Create Product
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

export default Add