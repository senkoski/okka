"use client"

import type React from "react"
import { productsApi, categoriesApi } from "@/lib/api"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface AddProductModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AddProductModal({ isOpen, onClose }: AddProductModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: "",
    minimum: "",
    maximum: "",
    description: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [categories, setCategories] = useState<{ id: string; nome: string }[]>([])

  // Carregar categorias do backend
  useEffect(() => {
    const loadCategories = async () => {
      const res = await categoriesApi.getCategories()
      if (res.success && Array.isArray(res.data)) {
        setCategories(res.data as any)
      }
    }
    loadCategories()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const categoriaSelecionada = categories.find((c) => c.nome === formData.category)
      const payload = {
        nome: formData.name,
        sku: formData.sku,
        valor: Number(String(formData.price).replace(/[^0-9.,]/g, "").replace(",", ".")) || 0,
        estoque: Number.parseInt(formData.stock),
        minimo: Number.parseInt(formData.minimum),
        maximo: formData.maximum ? Number.parseInt(formData.maximum) : undefined,
        descricao: formData.description,
        categoriaId: categoriaSelecionada?.id,
      }

      const res = await productsApi.createProduct(payload)
      if (!res.success) {
        throw new Error(res.error || "Erro ao criar produto")
      }

      onClose()
      setFormData({
        name: "",
        sku: "",
        category: "",
        price: "",
        stock: "",
        minimum: "",
        maximum: "",
        description: "",
      })

      // Recarregar a página para mostrar o novo produto
      window.location.reload()
    } catch (error) {
      console.error(error)
      alert("Não foi possível adicionar o produto")
    }

    setIsLoading(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Produto</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome do Produto</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Digite o nome do produto"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sku">SKU (Código Interno)</Label>
            <Input
              id="sku"
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              placeholder="Ex: SKU001"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Categoria</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.name}>
                      {cat.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="default" disabled>
                    Nenhuma categoria cadastrada
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Preço</Label>
              <Input
                id="price"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="R$ 0,00"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Estoque Atual</Label>
              <Input
                id="stock"
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                placeholder="0"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="minimum">Estoque Mínimo</Label>
              <Input
                id="minimum"
                type="number"
                value={formData.minimum}
                onChange={(e) => setFormData({ ...formData, minimum: e.target.value })}
                placeholder="0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maximum">Estoque Máximo</Label>
              <Input
                id="maximum"
                type="number"
                value={formData.maximum}
                onChange={(e) => setFormData({ ...formData, maximum: e.target.value })}
                placeholder="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição (Opcional)</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descrição do produto..."
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancelar
            </Button>
            <Button type="submit" className="flex-1 bg-primary hover:opacity-90" disabled={isLoading}>
              {isLoading ? "Adicionando..." : "Adicionar Produto"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
