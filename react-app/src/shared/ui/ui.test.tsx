import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Ban, SearchX } from 'lucide-react'
import { Badge } from './Badge'
import { Button } from './Button'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'

describe('Button', () => {
  it('usa type="button" por padrão para não submeter formulários por engano', () => {
    render(<Button>Adicionar</Button>)
    expect(screen.getByRole('button', { name: 'Adicionar' })).toHaveAttribute('type', 'button')
  })

  it('respeita type="submit" quando informado', () => {
    render(<Button type="submit">Enviar</Button>)
    expect(screen.getByRole('button', { name: 'Enviar' })).toHaveAttribute('type', 'submit')
  })
})

describe('Badge', () => {
  it('comunica o status por texto, não só por cor', () => {
    render(
      <Badge tone="danger" icon={Ban}>
        Indisponível
      </Badge>,
    )
    expect(screen.getByText('Indisponível')).toBeInTheDocument()
  })
})

describe('EmptyState', () => {
  it('anuncia o estado vazio para leitores de tela', () => {
    render(
      <EmptyState
        icon={SearchX}
        title="Nenhum produto encontrado"
        description="Tente outro termo."
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Nenhum produto encontrado')
  })
})

describe('ErrorState', () => {
  it('mostra a mensagem e chama onRetry', async () => {
    const onRetry = vi.fn()
    render(<ErrorState message="Sem conexão." onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão.')
    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('não mostra o botão sem onRetry', () => {
    render(<ErrorState message="Falhou." />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
