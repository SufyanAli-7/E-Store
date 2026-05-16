import { useAuth } from '@/context/AuthContext'
import { Button, Col, Form, Input, Row, Typography } from 'antd'
import axios from 'axios'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const { Title, Paragraph } = Typography
const { Item } = Form

const initialState = {
  email: '',
  password: '',
}

const Login = () => {
  const { backendURL, readProfile } = useAuth()
  const navigate = useNavigate()
  const [state, setState] = useState(initialState)
  const [isloading, setIsLoading] = useState(false)

  const handleChange = (e) => {
    setState((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }
  const handleSubmit = () => {
    let { email, password } = state

    if(!window.isValidEmail(email)) return window.toastify('Please enter a valid email address', 'error')
    if(password.length < 6) return window.toastify('Password must be at least 6 characters long', 'error')
     
    const formData = {
      email,
      password
    }  
    
    setIsLoading(true)
    
    axios.post(`${backendURL}/api/auth/login`, formData)
      .then((res) => {
        const { message } = res.data
        if (res.status === 200) {
          window.toastify(message, 'success')
          readProfile()
          navigate('/')
        }
      })
      .catch((err) => {
        const { message } = err.response?.data || { message: 'Login failed' }
        window.toastify(message, 'error')  
      })
      .finally(() => {
        setIsLoading(false)        
      })

  }
  return (
    <div className='flex justify-center items-center bg-linear-to-r from-indigo-700 to-violet-500  min-h-screen px-4'>
      <div className='p-4 md:px-6 rounded-lg bg-white w-full max-w-md py-5 shadow-lg'>
        <Title className='text-center' level={1}>Login</Title>
        <Paragraph className='text-center'>Don't have an account? <Link to='/auth/register' >Register here</Link></Paragraph>
        <Form layout='vertical'>
          <Row>
            <Col span={24}>
              <Item label='Email' required>
                <Input placeholder='Enter your email' size='large' name='email' onChange={handleChange} />
              </Item>
            </Col>
            <Col span={24}>
              <Item label='Password' required>
                <Input.Password placeholder='Enter your password' size='large' name='password' onChange={handleChange} />
              </Item>
            </Col>
            <Col span={24}>
              <Button onClick={handleSubmit} loading={isloading} type='primary' size='large' htmlType='submit' block>Login</Button>
            </Col>
          </Row>
        </Form>
      </div>
    </div>
  )
}

export default Login