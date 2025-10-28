import type { Meta, StoryObj } from '@storybook/react';
import { Card } from '../components/Card';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['default', 'elevated', 'outlined'],
    },
    padding: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'Este é um card padrão com conteúdo simples.',
  },
};

export const WithTitle: Story = {
  args: {
    title: 'Card com Título',
    children: 'Este card possui um título e conteúdo.',
  },
};

export const WithTitleAndSubtitle: Story = {
  args: {
    title: 'Card Completo',
    subtitle: 'Este card possui título, subtítulo e conteúdo.',
    children: 'Aqui está o conteúdo principal do card.',
  },
};

export const Elevated: Story = {
  args: {
    title: 'Card Elevado',
    subtitle: 'Este card possui sombra para destaque',
    variant: 'elevated',
    children: 'O card elevado tem uma sombra mais pronunciada.',
  },
};

export const Outlined: Story = {
  args: {
    title: 'Card com Borda',
    subtitle: 'Este card possui borda mais destacada',
    variant: 'outlined',
    children: 'O card outlined tem uma borda mais espessa.',
  },
};

export const SmallPadding: Story = {
  args: {
    title: 'Padding Pequeno',
    padding: 'sm',
    children: 'Este card tem padding pequeno.',
  },
};

export const LargePadding: Story = {
  args: {
    title: 'Padding Grande',
    padding: 'lg',
    children: 'Este card tem padding grande.',
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl">
      <Card title="Card Padrão" subtitle="Variante default">
        <p>Este é um card padrão com borda sutil.</p>
      </Card>
      <Card title="Card Elevado" subtitle="Variante elevated" variant="elevated">
        <p>Este card possui sombra para destaque.</p>
      </Card>
      <Card title="Card com Borda" subtitle="Variante outlined" variant="outlined">
        <p>Este card possui borda mais destacada.</p>
      </Card>
    </div>
  ),
};
