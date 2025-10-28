import type { Meta, StoryObj } from '@storybook/react';
import { Input } from '../components/Input';

const meta: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: { type: 'select' },
      options: ['text', 'email', 'password', 'number', 'tel', 'url'],
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
    },
    disabled: {
      control: { type: 'boolean' },
    },
    required: {
      control: { type: 'boolean' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: 'Digite algo aqui...',
  },
};

export const WithLabel: Story = {
  args: {
    label: 'Nome',
    placeholder: 'Digite seu nome',
  },
};

export const WithLabelAndHelp: Story = {
  args: {
    label: 'Email',
    placeholder: 'seu@email.com',
    helpText: 'Digite um email válido',
  },
};

export const WithError: Story = {
  args: {
    label: 'Senha',
    placeholder: 'Digite sua senha',
    error: 'A senha deve ter pelo menos 8 caracteres',
  },
};

export const Required: Story = {
  args: {
    label: 'Campo Obrigatório',
    placeholder: 'Este campo é obrigatório',
    required: true,
  },
};

export const Disabled: Story = {
  args: {
    label: 'Campo Desabilitado',
    placeholder: 'Este campo está desabilitado',
    disabled: true,
  },
};

export const Small: Story = {
  args: {
    label: 'Input Pequeno',
    placeholder: 'Tamanho pequeno',
    size: 'sm',
  },
};

export const Large: Story = {
  args: {
    label: 'Input Grande',
    placeholder: 'Tamanho grande',
    size: 'lg',
  },
};

export const Email: Story = {
  args: {
    label: 'Email',
    type: 'email',
    placeholder: 'seu@email.com',
    helpText: 'Digite um endereço de email válido',
  },
};

export const Password: Story = {
  args: {
    label: 'Senha',
    type: 'password',
    placeholder: 'Digite sua senha',
  },
};

export const AllSizes: Story = {
  render: () => (
    <div className="space-y-4 w-80">
      <Input
        label="Input Pequeno"
        placeholder="Tamanho pequeno"
        size="sm"
      />
      <Input
        label="Input Médio"
        placeholder="Tamanho médio"
        size="md"
      />
      <Input
        label="Input Grande"
        placeholder="Tamanho grande"
        size="lg"
      />
    </div>
  ),
};

export const AllStates: Story = {
  render: () => (
    <div className="space-y-4 w-80">
      <Input
        label="Estado Normal"
        placeholder="Campo normal"
      />
      <Input
        label="Com Erro"
        placeholder="Campo com erro"
        error="Este campo tem um erro"
      />
      <Input
        label="Desabilitado"
        placeholder="Campo desabilitado"
        disabled={true}
      />
      <Input
        label="Obrigatório"
        placeholder="Campo obrigatório"
        required={true}
      />
    </div>
  ),
};
