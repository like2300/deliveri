import React, { useState, useEffect } from "react"
import { useKeenSlider } from "keen-slider/react"
import { useNavigate } from "react-router-dom"
import "keen-slider/keen-slider.min.css"
import "../styles.css"
import { supabase } from "../../lib/supabase"

export default function Slider() {
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const [sliderRef] = useKeenSlider({
    mode: "free-snap",
    slides: {
      origin: "center",
      perView: 1.1,
      spacing: 15,
    },
  })

  useEffect(() => {
    fetchStores()
  }, [])

  const fetchStores = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .eq('is_active', true)
        .limit(10)

      if (error) throw error

      setStores(data)
    } catch (err) {
      console.error('Error fetching stores:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-5 text-center">
        <div className="text-lg">Loading stores...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-5 text-center text-red-500">
        Error loading stores: {error}
      </div>
    )
  }

  return (
    <div ref={sliderRef} className="keen-slider">
      {stores.map((store) => (
        <article
          key={store.id}
          className="keen-slider__slide relative isolate flex flex-col justify-end overflow-hidden rounded-2xl px-8 pb-8 w-full aspect-video cursor-pointer"
          onClick={() => navigate(`/store/${store.id}`)}
        >
          <img
            src={store.banner_url || store.logo_url || "https://via.placeholder.com/500x260?text=No+Image"}
            alt={store.name}
            crossOrigin="anonymous"
            onError={(e) => e.target.src = "https://via.placeholder.com/500x260?text=No+Image"}
            className="absolute inset-0 h-full w-full object-cover rounded-2xl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 rounded-2xl"></div>
          <h3 className="z-10 mt-3 text-3xl font-bold text-white">{store.name}</h3>
          <div className="z-10 gap-y-1 overflow-hidden text-sm leading-6 text-gray-300">{store.description || "Shop description"}</div>
        </article>
      ))}
    </div>
  )
}
