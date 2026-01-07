import React from 'react';
import { Home, Phone, Search, ShoppingBag } from 'lucide-react';
import { Link, useLocation } from "react-router-dom";

const Bottomnavbar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <div className="fixed bottom-0 z-50 w-full -translate-x-1/2 left-1/2">
      <div className="w-full p-4 mx-auto rounded-full">
        <div 
          className="grid backdrop-blur-lg rounded-full max-w-xs grid-cols-4 gap-1 p-1 mx-auto my-2 bg-white/20 border border-white/30 shadow-xl" 
          role="group"
        >
          
          {/* Bouton 1 : Accueil */}
          <Link
            to="/"
            className={`px-2 flex items-center justify-center flex-col py-2 text-xs font-medium rounded-full transition-all ${
              isActive('/')
                ? 'bg-[#049dc8] text-white shadow-md'
                : 'text-gray-800 hover:bg-white/30'
            }`}
          >
            <Home />
            <span className="text-[10px] mt-1">Home</span>
          </Link>

          {/* Bouton 2 : Store */}
          <Link
            to="/store"
            className={`px-2 flex items-center justify-center flex-col py-2 text-xs font-medium rounded-full transition-colors ${
              isActive('/store')
                ? 'bg-[#049dc8] text-white shadow-md'
                : 'text-gray-800 hover:bg-white/30'
            }`}
          >
            <ShoppingBag />
            <span className="text-[10px] mt-1">Store</span>
          </Link>

          {/* Bouton 3 : Search */}
          <Link
            to="/search"
            className={`px-2 flex items-center justify-center flex-col py-2 text-xs font-medium rounded-full transition-colors ${
              isActive('/search')
                ? 'bg-[#049dc8] text-white shadow-md'
                : 'text-gray-800 hover:bg-white/30'
            }`}
          >
            <Search />
            <span className="text-[10px] mt-1">Search</span>
          </Link>

          {/* Bouton 4 : Contact */}
          <Link
            to="/contact"
            className={`px-2 flex items-center justify-center flex-col py-2 text-xs font-medium rounded-full transition-colors ${
              isActive('/contact')
                ? 'bg-[#049dc8] text-white shadow-md'
                : 'text-gray-800 hover:bg-white/30'
            }`}
          >
            <Phone />
            <span className="text-[10px] mt-1">Contact</span>
          </Link> 

        </div>
      </div> 
    </div>
  );
};

export default Bottomnavbar;