import { useAuth } from '@/context/AuthContext'
import { Button, Col, Form, Input, Row, Typography } from 'antd'
import axios from 'axios'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const { Title, Paragraph } = Typography
const { Item } = Form

const initialState = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
}

const Register = () => {
  const { backendURL } = useAuth()
  const navigate = useNavigate()
  const [state, setState] = useState(initialState)
  const [isloading, setIsLoading] = useState(false)

  const handleChange = (e) => {
    setState((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }
  const handleSubmit = () => {
    let { fullName, email, password, confirmPassword } = state

    fullName = fullName.trim()

    if(fullName.length < 3) return window.toastify('Full name must be at least 3 characters long', 'error')
    if(!window.isValidEmail(email)) return window.toastify('Please enter a valid email address', 'error')
    if(password.length < 6) return window.toastify('Password must be at least 6 characters long', 'error')
    if(password !== confirmPassword) return window.toastify('Passwords do not match', 'error')
     
    const formData = {
      fullName,
      email,
      password
    }  
    
    setIsLoading(true)
    
    axios.post(`${backendURL}/api/auth/register`, formData)
      .then((res) => {
        const { message } = res.data
        if (res.status === 201) {
          window.toastify(message, 'success')
          navigate('/auth/login')
        }
      })
      .catch((err) => {
        const { message } = err.response?.data || { message: 'Registration failed' }
        window.toastify(message, 'error')  
      })
      .finally(() => {
        setIsLoading(false)
      })

  }
  return (
    <div className='flex justify-center items-center bg-linear-to-r from-indigo-700 to-violet-500  min-h-screen px-4'>
      <div className='p-4 md:px-6 rounded-lg bg-white w-full max-w-md py-5 shadow-lg'>
        <Title className='text-center' level={1}>Register</Title>
        <Paragraph className='text-center'>Already have an account? <Link to='/auth/login' >Login here</Link></Paragraph>
        <Form layout='vertical'>
          <Row>
            <Col span={24}>
              <Item label='Full Name' required>
                <Input placeholder='Enter your full name' size='large' name='fullName' onChange={handleChange} />
              </Item>
            </Col>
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
              <Item label='Confirm Password' required>
                <Input.Password placeholder='Confirm your password' size='large' name='confirmPassword' onChange={handleChange} />
              </Item>
            </Col>
            <Col span={24}>
              <Button onClick={handleSubmit} loading={isloading} type='primary' size='large' htmlType='submit' block>Register</Button>
            </Col>
          </Row>
        </Form>
      </div>
    </div>
  )
}

export default Register