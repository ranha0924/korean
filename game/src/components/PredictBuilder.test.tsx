import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PredictBuilder } from './PredictBuilder'

const spec = { syllables: ['국', '물'], editSyllable: 0, answerJamo: 'ㅇ' }

describe('PredictBuilder', () => {
  it('편집 음절 받침이 ?로 비워진 미리보기', () => {
    render(<PredictBuilder spec={spec} lastWrong={0} onPick={() => {}} />)
    expect(screen.getByTestId('predict-preview')).toHaveTextContent('구?물')
  })
  it('팔레트 픽 → onPick', async () => {
    const onPick = vi.fn()
    render(<PredictBuilder spec={spec} lastWrong={0} onPick={onPick} />)
    await userEvent.click(screen.getByRole('button', { name: '자모 ㅇ' }))
    expect(onPick).toHaveBeenCalledWith('ㅇ')
  })
  it('onOpenChoices 없으면(전이) 좁히기 버튼 미표시', () => {
    render(<PredictBuilder spec={spec} lastWrong={0} onPick={() => {}} />)
    expect(screen.queryByText(/용의자 좁히기/)).not.toBeInTheDocument()
  })
})
