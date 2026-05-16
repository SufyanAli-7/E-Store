import axios from "axios";
import { createContext, useContext, useEffect, useReducer, useState } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext()

const initialState = { isAuth: false, user: {} }

const reducer = (state, action) => {
  const { type, payload } = action
  switch (type) {
    case 'LOGIN':
      return { isAuth: true, user: payload }
    case 'LOGOUT':
      return initialState
    default:
      return state
  }
}

const AuthProvider = ({ children }) => {
  const navigate = useNavigate()
  const [state, dispatch] = useReducer(reducer, initialState)
  const [isAppLoading, setIsAppLoading] = useState(true)
  const backendURL = import.meta.env.VITE_BACKEND_URL

   const readProfile = () => {
    axios.defaults.withCredentials = true
    axios.get(`${backendURL}/api/user/data`)
      .then((res) => {
        const { status, data } = res
        if (status === 200 || status === 304) {
          dispatch({ type: 'LOGIN', payload: data?.user})
        }
      })
      .catch((err) => {
          console.error('Error fetching user data catch block:', err?.response || err)
      })
      .finally(() => {
        setIsAppLoading(false)
      })
   }

   useEffect(() => { readProfile() }, [])

   const handleLogout = () => {
    axios.post(`${backendURL}/api/auth/logout`)
        .then((res) => {
            const { isError } = res.data;
            if (!isError) {
              dispatch({ type: 'LOGOUT' });
              navigate('/auth/login')
              window.toastify("Logged out successfully", "success")
            }
        })
        .catch((err) => {
            console.error(err.response?.data?.message || "Failed to logout");
        });
   }

  return (
    <AuthContext.Provider value={{ ...state , dispatch, backendURL, isAppLoading, handleLogout , readProfile }}>
      {children}
    </AuthContext.Provider>
  )
} 


export const useAuth = () => useContext(AuthContext)
export default AuthProvider