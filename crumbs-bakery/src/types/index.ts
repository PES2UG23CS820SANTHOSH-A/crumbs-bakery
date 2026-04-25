export interface Product {
  id: string
  name: string
  description: string
  price: number
  imageUrl: string
  badge?: string | null
  inStock: boolean
  categoryId: string
  category?: Category
}

export interface Category {
  id: string
  name: string
  emoji: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface Order {
  id: string
  name: string
  email: string
  address: string
  city: string
  phone: string
  total: number
  status: string
  createdAt: string
  items: OrderItem[]
}

export interface OrderItem {
  id: string
  quantity: number
  price: number
  product: Product
}

export interface User {
  id: string
  name: string
  email: string
  role: string
}
