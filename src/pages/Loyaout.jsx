import Bottomnavbar from "../components/Bottomnavbar";
import logo from "../assets/logo.png";
import { CircleUser, Search, ShareIcon,ShoppingCart } from "lucide-react";
import { Link, Outlet } from "react-router-dom";
import { useCart } from "../contexts/CartContext";

export default function Layout() {
  const { cartCount } = useCart();

  return (
    <div className="min-h-screen relative">
      <header className=" flex items-center">
        <div className="fixed bg-white z-50 -top-0 w-full p-6">
          <div className="flex items-center justify-between">
            <img className=" h-[51px] " src={logo} alt="Logo" />
           <div className="flex items-center justify-between gap-5">
             <div className="relative">
              <Link to="/cart">
                <ShoppingCart size={27} />
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{cartCount}</span>
              </Link>
            </div>
            <Link to="/profile">
              <CircleUser size={27} />
            </Link>
           </div>
          </div>
        </div>
      </header>
      <main className="mt-36">
        <Outlet />
      </main>
      <br /><br /><br /><br /><br /><br /><br /><br /><br /><br /><br /><br />
      <Bottomnavbar />
    </div>
  )
}
