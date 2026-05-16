import { Col, Row } from 'antd'
import React from 'react'

const CopyRight = () => {
    const year = new Date().getFullYear()
  return (
    <Row>
        <Col span={24} className='text-center py-3 text-sm text-white bg-linear-to-r from-indigo-700 to-violet-500 '>
            <p>&copy; {year} E-Store . All rights reserved.</p>
        </Col>
    </Row>
  )
}

export default CopyRight