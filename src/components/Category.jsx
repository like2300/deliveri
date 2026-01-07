import React, { useState, useEffect } from "react"
import { useKeenSlider } from "keen-slider/react"
import "keen-slider/keen-slider.min.css"
import "../styles.css"
import { supabase } from "../../lib/supabase"

export default function Category({ onCategorySelect, selectedCategory }) {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [CategoryRef] = useKeenSlider({
    mode: "free-snap",

    slides: {
      perView:2,
      spacing: 10,
      loop: true,
    },
  })

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('categories')
        .select('*')

      if (error) throw error

      setCategories(data)
    } catch (err) {
      console.error('Error fetching categories:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryClick = (categoryId) => {
    onCategorySelect(categoryId)
  }

  if (loading) {
    return (
      <div className="p-5 text-center">
        <div className="text-lg">Loading categories...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-5 text-center text-red-500">
        Error loading categories: {error}
      </div>
    )
  }

  return (
    <div ref={CategoryRef} className="keen-slider p-5">
      <button
        type="button"
        className={`keen-slider__slide w-[120px !important] px-4 py-3 md:text-lg relative rounded-[30px] text-center hover:shadow ${
          selectedCategory === null ? 'bg-blue-500 text-white' : 'bg-gray-100'
        }`}
        onClick={() => handleCategoryClick(null)}
      >
        All
      </button>
      {categories.map((category) => (
        <button
          type="button"
          key={category.id}
          className={`keen-slider__slide w-[120px !important] px-4 py-3 md:text-lg relative rounded-[30px] text-center hover:shadow ${
            selectedCategory === category.id ? 'bg-blue-500 text-white' : 'bg-gray-100'
          }`}
          onClick={() => handleCategoryClick(category.id)}
        >
          {category.name}
        </button>
      ))}
    </div>
  )
}
