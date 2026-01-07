import { Link } from "react-router-dom";

export default function CardProd({ product }) {
  const { id, name, description, price, image, tag, className = "" } = product;

  return (
    <Link to={`/product/${id}`} className={`block ${className}`}>
      <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition overflow-hidden group h-full flex flex-col">
        <div className="relative">
          <img
            src={image}
            alt={name}
            crossOrigin="anonymous"
            onError={(e) => e.target.src = "https://via.placeholder.com/400x300?text=Image+Not+Found"}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
          />
          {tag && (
            <span className="absolute top-2 right-2 bg-black text-white text-xs px-2 py-1 rounded">
              {tag}
            </span>
          )}
        </div>
        <div className="p-4 flex-grow">
          <h3 className="text-md font-bold text-gray-900 mb-1">{name}</h3>
          <p className="text-xs text-gray-500 mb-2">{description}</p>
          <div className="flex justify-between items-center mt-auto pt-2">
            <span className="text-base font-semibold text-green-600">XAF {price.toFixed(2)}</span>
            <button className="bg-black text-white px-3 py-1.5 rounded-lg hover:bg-gray-800 text-sm">
              Buy
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
