import { SkinOutlined, ShoppingOutlined, ProductOutlined, TeamOutlined} from '@ant-design/icons';
import { Link } from 'react-router-dom';

export const items = [

    { key : '1', label: <Link to='/dashboard'>Dashboard</Link>, icon: <ProductOutlined /> },
    { key : '2', label: <Link to='/dashboard/products'>Products</Link>, icon: <SkinOutlined />, allowedRoles: ['superAdmin'] },
    { key : '3', label: <Link to='/dashboard/orders'>Orders</Link>, icon: <ShoppingOutlined /> },
    { key : '4', label: <Link to='/dashboard/users'>Users</Link>, icon: <TeamOutlined />, allowedRoles: ['superAdmin'] }

]