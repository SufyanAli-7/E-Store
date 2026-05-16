import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './Home'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Products from './Products'
import Page404 from '@/components/Misc/Page404'

const Frontend = () => {
  return (
    <>
    <Header />
    <Routes>
        <Route path='/' element={<Home />} />
        <Route path='products' element={<Products />} />
        <Route path='*' element={<Page404 />} />
    </Routes>
    <Footer />
    </>
  )
}

export default Frontend