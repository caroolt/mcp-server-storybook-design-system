import React from 'react'
import { Button, Card, Input, ProductCard } from './components'

function App() {
  // Product data from your JSON
  const productData = {
    title: "Product 1",
    subtitle: "Product 1 subtitle",
    description: "Product 1 desc"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
            Sistema de Design
          </h1>
          <p className="text-lg text-slate-300">
            Componentes construídos com React, Vite e Tailwind CSS
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Botões */}
          <Card title="Botões" subtitle="Diferentes variantes e tamanhos">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
              </div>
              <Button disabled>Desabilitado</Button>
            </div>
          </Card>

          {/* Inputs */}
          <Card title="Inputs" subtitle="Campos de entrada com validação">
            <div className="space-y-4">
              <Input
                label="Nome"
                placeholder="Digite seu nome"
                helpText="Campo obrigatório"
              />
              <Input
                label="Email"
                type="email"
                placeholder="seu@email.com"
                required
              />
              <Input
                label="Senha"
                type="password"
                placeholder="Digite sua senha"
                error="A senha deve ter pelo menos 8 caracteres"
              />
              <Input
                label="Campo Desabilitado"
                placeholder="Este campo está desabilitado"
                disabled
              />
            </div>
          </Card>

          {/* Cards */}
          <Card title="Cards" subtitle="Containers para conteúdo">
            <div className="space-y-4">
              <Card variant="elevated" padding="sm">
                <p className="text-sm">Card elevado com padding pequeno</p>
              </Card>
              <Card variant="outlined" padding="lg">
                <p className="text-sm">Card com borda destacada e padding grande</p>
              </Card>
              <Card title="ola" subtitle="teste mcp" variant="elevated" padding="md">
                eu fui criado via mcp
              </Card>
            </div>
          </Card>
        </div>

        {/* Product Display */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Product Display
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProductCard 
              product={productData} 
              variant="elevated" 
              padding="md" 
            />
            <ProductCard 
              product={productData} 
              variant="outlined" 
              padding="lg" 
            />
            <ProductCard 
              product={productData} 
              variant="default" 
              padding="sm" 
            />
          </div>
        </div>

        {/* Exemplo de uso */}
        <Card title="Exemplo de Formulário" subtitle="Demonstração prática dos componentes" className="mt-8">
          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nome Completo"
                placeholder="Digite seu nome completo"
                required
              />
              <Input
                label="Email"
                type="email"
                placeholder="seu@email.com"
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Telefone"
                type="tel"
                placeholder="(11) 99999-9999"
              />
              <Input
                label="Website"
                type="url"
                placeholder="https://seusite.com"
              />
            </div>
            <div className="flex gap-4">
              <Button type="submit" variant="primary">
                Enviar Formulário
              </Button>
              <Button type="button" variant="outline">
                Cancelar
              </Button>
            </div>
          </form>
        </Card>

        <div className="text-center mt-8 text-slate-300">
          <p>Para ver mais exemplos e interagir com os componentes, execute:</p>
          <code className="bg-slate-800/50 backdrop-blur-sm px-3 py-2 rounded-lg text-sm text-purple-300 border border-purple-500/20">
            pnpm storybook
          </code>
        </div>
      </div>
    </div>
  )
}

export default App
