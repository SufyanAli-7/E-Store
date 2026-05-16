import { Button } from 'antd'
import React from 'react'

const Home = () => {
  return (
    <main>
      <section className='flex flex-col md:flex-row items-center justify-between gap-6 px-4 py-16'>
        <div className='flex flex-col gap-6 max-w-lg mx-auto'>
          <h1 className='text-4xl md:text-5xl font-bold text-gray-800'>Welcome to E-Store</h1>
          <p className='text-gray-600'>Discover the best products at the lowest prices.</p>
          <Button type='primary' size='large'>
            Shop Now
          </Button>
        </div>
      </section>
    </main>
  )
}

export default Home