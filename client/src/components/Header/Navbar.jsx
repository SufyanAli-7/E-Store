import { useAuth } from '@/context/AuthContext'
import { useState } from 'react'
import { Link } from 'react-router-dom'


const Navbar = () => {
    const { isAuth , handleLogout } = useAuth()
    const [open, setOpen] = useState(false)
    return (
        <nav className="h-17.5 relative w-full px-6 md:px-16 lg:px-24 xl:px-32 flex items-center justify-between z-30 bg-linear-to-r from-indigo-700 to-violet-500 transition-all">

            <Link to="/" className="flex items-center gap-2">
                <h1 className="text-2xl font-semibold text-white">E-Store</h1>
            </Link>

            <ul className="text-white md:flex hidden items-center gap-10">
                <li><Link to="/" className="hover:text-white/70 transition">Home</Link></li>
                <li><Link to="/products" className="hover:text-white/70 transition">Products</Link></li>
            </ul>

            <div className="hidden md:flex items-center gap-3">
                {isAuth 
                ?
                <>
                <Link to="/dashboard" className="bg-white text-gray-700 text-sm hover:opacity-90 active:scale-95 transition-all w-32 h-11 rounded-full flex items-center justify-center">
                    Dashboard
                </Link>
                <Link onClick={handleLogout} className="bg-white text-gray-700 text-sm hover:opacity-90 active:scale-95 transition-all w-32 h-11 rounded-full flex items-center justify-center">
                    Logout
                </Link>
                </>
                :
                <>
                <Link to="/auth/login" className="bg-white text-gray-700 text-sm hover:opacity-90 active:scale-95 transition-all w-32 h-11 rounded-full flex items-center justify-center">
                    Login
                </Link>
                <Link to="/auth/register" className="bg-white text-gray-700 text-sm hover:opacity-90 active:scale-95 transition-all w-32 h-11 rounded-full flex items-center justify-center">
                    Register
                </Link>
                </>
                }
            </div>
            
            <button
                onClick={() => setOpen((prev) => !prev)}
                aria-label="menu-btn"
                aria-expanded={open}
                type="button"
                className="inline-block md:hidden active:scale-90 transition"
            >
                {/* Menu Icon SVG */}
                <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" fill="#fff">
                    <path d="M3 7a1 1 0 1 0 0 2h24a1 1 0 1 0 0-2zm0 7a1 1 0 1 0 0 2h24a1 1 0 1 0 0-2zm0 7a1 1 0 1 0 0 2h24a1 1 0 1 0 0-2z" />
                </svg>
            </button>

            {/* Mobile Menu */}
            <div className={`${open ? 'block' : 'hidden'} absolute top-17.5 left-0 w-full bg-linear-to-r from-indigo-700 to-violet-500 p-6 md:hidden`}>
                <ul className="flex flex-col space-y-4 text-white text-lg">
                    <li><Link to="/" onClick={()=>setOpen(false)} className="text-sm">Home</Link></li>
                    <li><Link to="/products" onClick={()=>setOpen(false)} className="text-sm">Products</Link></li>
                </ul>
                <div className="mt-6 flex flex-col gap-3">
                    {isAuth
                    ?
                    <>
                    <Link to="/dashboard" onClick={()=>setOpen(false)} className="bg-white text-gray-700 text-sm hover:opacity-90 active:scale-95 transition-all w-40 h-11 rounded-full flex items-center justify-center">
                        Dashboard
                    </Link>
                    <Link onClick={handleLogout} className="bg-white text-gray-700 text-sm hover:opacity-90 active:scale-95 transition-all w-40 h-11 rounded-full flex items-center justify-center">
                        Logout
                    </Link>
                    </>
                    :
                    <>
                    <Link to="/auth/login" onClick={()=>setOpen(false)} className="bg-white text-gray-700 text-sm hover:opacity-90 active:scale-95 transition-all w-40 h-11 rounded-full flex items-center justify-center">
                        Login
                    </Link>
                    <Link to="/auth/register" onClick={()=>setOpen(false)} className="bg-white text-gray-700 text-sm hover:opacity-90 active:scale-95 transition-all w-40 h-11 rounded-full flex items-center justify-center">
                        Register
                    </Link>
                    </>
                    }
                </div>
            </div>

        </nav>
    )
}

export default Navbar