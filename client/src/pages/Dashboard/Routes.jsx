import { Routes, Route } from 'react-router-dom'
import Home from './Home'
import Products from './Products'
import Users from './Users'
import Orders from './Orders'
import ProtectedRoute from '@/components/Misc/ProtectedRoute'

const Index = () => {
  return (
    <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/products/*' element={<ProtectedRoute allowedRoles={['superAdmin']} Component={Products} />} />
        <Route path='/users/*' element={<ProtectedRoute allowedRoles={['superAdmin']} Component={Users} />} />
        <Route path='/orders/*' element={<ProtectedRoute allowedRoles={['superAdmin', 'user']} Component={Orders} />} />
    </Routes>
  )
}

export default Index