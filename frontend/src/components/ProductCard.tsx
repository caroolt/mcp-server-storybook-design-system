import React from 'react'
import { Card } from './index'

interface Product {
  title: string
  subtitle: string
  description: string
}

interface ProductCardProps {
  product: Product
  variant?: 'default' | 'elevated' | 'outlined'
  padding?: 'sm' | 'md' | 'lg'
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant = 'elevated',
  padding = 'md'
}) => {
  return (
    <Card
      title={product.title}
      subtitle={product.subtitle}
      variant={variant}
      padding={padding}
    >
      <p className="text-slate-300 leading-relaxed">
        {product.description}
      </p>
    </Card>
  )
}

