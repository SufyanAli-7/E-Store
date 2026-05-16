import { ConfigProvider } from 'antd'
import Routes from './pages/Routes'
import ScreenLoader from './components/Misc/ScreenLoader'
import { useAuth } from './context/AuthContext'


const App = () => {
  const { isAppLoading } = useAuth()
  return (
    <ConfigProvider theme={{components:{Button: { controlOutline: 'none' }}}}>
    {!isAppLoading ? <Routes /> : <ScreenLoader /> }
    </ConfigProvider>
  )
}

export default App