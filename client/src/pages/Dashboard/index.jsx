import { useState } from 'react';
import { Button, Layout, Menu, theme, Typography } from 'antd';
import { Link } from 'react-router-dom';
import { items } from './SidebarItems';
import { useAuth } from '@/context/AuthContext';
import Routes from './Routes';

const { Header, Content, Footer, Sider } = Layout;


const Dashboard = () => {
  const { handleLogout, user } = useAuth()
  const [collapsed, setCollapsed] = useState(false);
  const { token: { colorBgContainer }} = theme.useToken();

  const currentYear = new Date().getFullYear();
  
  const menuItems = items
    .filter(item => !item.allowedRoles || item.allowedRoles.includes(user.role))
    .map(({ key, label, icon }) => ({ key, label, icon }))

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        breakpoint='lg'
        collapsible
        collapsed={collapsed}
        onCollapse={value => setCollapsed(value)}
        style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'auto', alignSelf: 'flex-start' }}
      >
        <div className='py-4 text-center'>
            <Typography.Title level={4} style={{ margin: 0 }}>
              <Link to='/' style={{ color: '#fff' }}>
                E-Store
              </Link>
            </Typography.Title>
        </div>
        <Menu theme='dark' defaultSelectedKeys={['1']} mode="inline" items={menuItems} />
      </Sider>
      <Layout>
        <Header className='text-end' style={{ background: colorBgContainer }}>
            <Button type="primary" size="large" danger onClick={handleLogout}>
                Logout
            </Button>
        </Header>
        <Content className='p-3'>    
           <Routes />      
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          E-Store &copy;{currentYear} Created by <b>Muhammad Sufyan Ali</b>
        </Footer>
      </Layout>
    </Layout>
  );
};
export default Dashboard;