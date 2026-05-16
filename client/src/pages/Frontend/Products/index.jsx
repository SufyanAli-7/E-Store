import { useAuth } from '@/context/AuthContext'
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Empty,
  Form,
  Image,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
} from 'antd'
import axios from 'axios'
import { useEffect, useState } from 'react'

const { Title, Paragraph, Text } = Typography

const paymentOptions = [
  { label: 'Cash on Delivery', value: 'cod' },
  { label: 'Card', value: 'card' },
  { label: 'Bank Transfer', value: 'bank_transfer' },
]

const Products = () => {
  const { backendURL, isAuth } = useAuth()
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false)
  const [activeProduct, setActiveProduct] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [form] = Form.useForm()
  const watchedQuantity = Form.useWatch('quantity', form) || 1

  const fetchProducts = () => {
    if (!backendURL) return

    setIsLoading(true)
    axios
      .get(`${backendURL}/api/product/public-all`)
      .then((res) => {
        setProducts(res.data?.products || [])
      })
      .catch((err) => {
        window.toastify(err.response?.data?.message || 'Failed to load products', 'error')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  useEffect(() => {
    fetchProducts()
  }, [backendURL])

  const openOrderModal = (product) => {
    setActiveProduct(product)
    form.resetFields()
    form.setFieldsValue({
      quantity: 1,
      paymentMethod: 'cod',
    })
    setIsOrderModalOpen(true)
  }

  const closeOrderModal = () => {
    setIsOrderModalOpen(false)
    setActiveProduct(null)
    form.resetFields()
  }

  const handlePlaceOrder = (values) => {
    if (!backendURL || !activeProduct) {
      window.toastify('Product data is missing', 'error')
      return
    }

    const quantity = Number(values.quantity || 1)
    const totalAmount = Number(activeProduct.price || 0) * quantity

    const payload = {
      items: [
        {
          productId: activeProduct.id,
          name: activeProduct.name,
          price: Number(activeProduct.price),
          quantity,
          imageUrl: activeProduct.imageUrl,
          category: activeProduct.category,
        },
      ],
      totalAmount,
      shippingAddress: {
        fullName: values.fullName,
        phone: values.phone,
        address: values.address,
        city: values.city,
        state: values.state,
        postalCode: values.postalCode,
        country: values.country,
      },
      paymentMethod: values.paymentMethod,
    }

    setIsSubmitting(true)
    axios
      .post(`${backendURL}/api/order/create`, payload, {
        withCredentials: true,
      })
      .then((res) => {
        window.toastify(res.data?.message || 'Order placed successfully', 'success')
        closeOrderModal()
        fetchProducts()
      })
      .catch((err) => {
        window.toastify(err.response?.data?.message || 'Failed to place order', 'error')
      })
      .finally(() => {
        setIsSubmitting(false)
      })
  }

  return (
    <main className='min-h-screen bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.14),transparent_30%),linear-gradient(135deg,#f8fafc_0%,#eef2ff_52%,#ffffff_100%)] px-4 py-10 sm:px-6 lg:px-8'>
      <section className='mx-auto flex w-full max-w-7xl flex-col gap-8'>
        <div className='rounded-3xl border border-white/70 bg-white/75 p-6 shadow-2xl shadow-slate-200/70 backdrop-blur-xl sm:p-8'>
          <Row gutter={[20, 20]} align='middle' justify='space-between'>
            <Col xs={24} lg={14}>
              <Space direction='vertical' size={12} className='w-full'>
                <Tag color='blue' className='w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]'>
                  E-Store
                </Tag>
                <Title level={2} className='mb-0!'>
                  Browse products and place an order
                </Title>
                {/* <Paragraph className='mb-0! max-w-2xl text-base text-slate-600'>
                  Cards below are loaded from the public products API. Click order, choose quantity, and submit a checkout request with your shipping details.
                </Paragraph> */}
              </Space>
            </Col>
            <Col xs={24} lg={10} className='lg:text-right'>
              <div className='inline-flex rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left shadow-sm'>
                <div>
                  <Text className='block text-xs uppercase tracking-[0.2em] text-slate-500'>Available Products</Text>
                  <Text strong className='text-2xl text-slate-900'>
                    {products.length}
                  </Text>
                </div>
              </div>
            </Col>
          </Row>

          {!isAuth ? (
            <Alert
              className='mt-6'
              type='info'
              showIcon
              message='Login required for ordering'
              description='The order button uses the protected create-order endpoint, so you need to be logged in before placing an order.'
            />
          ) : null}
        </div>

        <Spin spinning={isLoading} size='large'>
          {products.length > 0 ? (
            <Row gutter={[20, 20]}>
              {products.map((product) => {
                const isSoldOut = Number(product.stock) <= 0

                return (
                  <Col key={product.id} xs={24} sm={12} xl={8} xxl={6}>
                    <Card
                      hoverable
                      className='h-full overflow-hidden rounded-3xl border-0 shadow-xl shadow-slate-200/70'
                      styles={{ body: { padding: 18 } }}
                      cover={
                        <div className='relative h-56 overflow-hidden bg-slate-100'>
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            preview={false}
                            className='h-full w-full object-cover transition duration-500 hover:scale-105'
                            wrapperClassName='h-full w-full'
                          />
                          <div className='absolute left-4 top-4'>
                            <Tag color={isSoldOut ? 'red' : 'green'} className='rounded-full px-3 py-1'>
                              {isSoldOut ? 'Out of stock' : `Stock ${product.stock}`}
                            </Tag>
                          </div>
                        </div>
                      }
                    >
                      <Space direction='vertical' size={10} className='w-full'>
                        <Space direction='vertical' size={2} className='w-full'>
                          <Text className='text-xs font-semibold uppercase tracking-[0.2em] text-slate-500'>
                            {product.category}
                          </Text>
                          <Title level={4} className='mb-0!'>
                            {product.name}
                          </Title>
                        </Space>

                        <Paragraph ellipsis={{ rows: 3 }} className='mb-0! text-slate-600'>
                          {product.description}
                        </Paragraph>

                        <Divider className='my-3!' />

                        <div className='flex items-center justify-between gap-3'>
                          <div>
                            <Text className='block text-xs uppercase tracking-[0.2em] text-slate-500'>Price</Text>
                            <Text strong className='text-xl text-slate-900'>
                              PKR {product.price}
                            </Text>
                          </div>
                          <Button type='primary' size='large' disabled={isSoldOut} onClick={() => openOrderModal(product)}>
                            Order Now
                          </Button>
                        </div>
                      </Space>
                    </Card>
                  </Col>
                )
              })}
            </Row>
          ) : (
            <Card className='rounded-3xl border-0 shadow-xl shadow-slate-200/60'>
              <Empty description='No products found' />
            </Card>
          )}
        </Spin>
      </section>

      <Modal
        open={isOrderModalOpen}
        title={activeProduct ? `Order ${activeProduct.name}` : 'Place Order'}
        onCancel={closeOrderModal}
        footer={null}
        centered
        width={760}
        destroyOnHidden
      >
        <Space direction='vertical' size={16} className='w-full'>
          {activeProduct ? (
            <Card className='rounded-2xl border-slate-200 bg-slate-50' styles={{ body: { padding: 16 } }}>
              <Row gutter={[16, 16]} align='middle'>
                <Col xs={24} sm={8}>
                  <Image
                    src={activeProduct.imageUrl}
                    alt={activeProduct.name}
                    preview={false}
                    className='h-32 w-full rounded-xl object-cover'
                    wrapperClassName='w-full'
                  />
                </Col>
                <Col xs={24} sm={16}>
                  <Space direction='vertical' size={4} className='w-full'>
                    <Text className='text-xs font-semibold uppercase tracking-[0.2em] text-slate-500'>
                      {activeProduct.category}
                    </Text>
                    <Title level={4} className='mb-0!'>
                      {activeProduct.name}
                    </Title>
                    <Text className='text-slate-600'>
                      PKR {(activeProduct.price).toLocaleString()} x {watchedQuantity} = PKR {(Number(activeProduct.price || 0) * Number(watchedQuantity || 1)).toLocaleString()}
                    </Text>
                  </Space>
                </Col>
              </Row>
            </Card>
          ) : null}

          <Form
            form={form}
            layout='vertical'
            onFinish={handlePlaceOrder}
            initialValues={{ quantity: 1, paymentMethod: 'cod' }}
          >
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  label='Quantity'
                  name='quantity'
                  rules={[{ required: true, message: 'Please enter quantity' }]}
                >
                  <InputNumber min={1} max={activeProduct?.stock || 1} className='w-full' style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label='Payment Method'
                  name='paymentMethod'
                  rules={[{ required: true, message: 'Please select payment method' }]}
                >
                  <Select options={paymentOptions} />
                </Form.Item>
              </Col>
            </Row>

            <Divider orientation='center'>Shipping Address</Divider>

            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  label='Full Name'
                  name='fullName'
                  rules={[{ required: true, message: 'Please enter full name' }]}
                >
                  <Input placeholder='Your full name' />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label='Phone'
                  name='phone'
                  rules={[{ required: true, message: 'Please enter phone number' }]}
                >
                  <Input placeholder='03xx-xxxxxxx' />
                </Form.Item>
              </Col>
              <Col xs={24}>
                <Form.Item
                  label='Address'
                  name='address'
                  rules={[{ required: true, message: 'Please enter address' }]}
                >
                  <Input.TextArea rows={3} placeholder='House, street, area' />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label='City' name='city' rules={[{ required: true, message: 'Please enter city' }]}>
                  <Input placeholder='City' />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label='State' name='state'>
                  <Input placeholder='State' />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label='Postal Code' name='postalCode'>
                  <Input placeholder='Postal code' />
                </Form.Item>
              </Col>
              <Col xs={24}>
                <Form.Item
                  label='Country'
                  name='country'
                  rules={[{ required: true, message: 'Please enter country' }]}
                >
                  <Input placeholder='Country' />
                </Form.Item>
              </Col>
            </Row>

            <Space className='flex w-full justify-between' align='center'>
              <Text className='text-slate-600'>
                Total Amount: <Text strong>PKR {(activeProduct ? Number(activeProduct.price || 0) * Number(watchedQuantity || 1) : 0).toLocaleString()}</Text>
              </Text>
              <Space>
                <Button onClick={closeOrderModal}>Cancel</Button>
                <Button type='primary' htmlType='submit' loading={isSubmitting} disabled={!activeProduct}>
                  Place Order
                </Button>
              </Space>
            </Space>
          </Form>
        </Space>
      </Modal>
    </main>
  )
}

export default Products