import styled from 'styled-components'

import Spinner from './spinner'

const Wrapper = styled.div`
  width: 100%;
  display: flex;
  justify-content: center;
  margin-bottom: 48px;
`

const StyledCheckoutBtn = styled.button`
  width: 100%;
  height: 48px;
  max-width: 420px;
  min-height: 48px;
  padding: 12px 16px;
  border-radius: 8px;
  text-align: center;
  font-size: 18px;
  line-height: 100%;
  font-weight: 500;
  box-shadow: 0px 4px 8px 0px rgba(0, 0, 0, 0.07);
  background: #054f77;
  color: #fff;
  &:focus {
    outline: none;
  }

  &:hover {
    background: #9cb7c6;
    color: rgba(0, 0, 0, 0.87);
  }

  transition: all 0.25s ease;

  &[disabled] {
    background: #e3e3e3;
    color: rgba(0, 0, 0, 0.3);
    cursor: default;
  }
`

/**
 * @typedef Props
 * @property {boolean} isAcceptedConditions
 * @property {boolean} isProcessing
 * @property {() => void} onCheckoutAttempt
 *
 * @param {Props} props
 * @returns {React.ReactNode}
 */
export default function CheckoutBtn({
  isAcceptedConditions,
  isProcessing,
  onCheckoutAttempt,
}) {
  const isButtonDisabled = !isAcceptedConditions

  const handleCheckout = () => {
    if (!isAcceptedConditions) return
    onCheckoutAttempt()
  }

  return (
    <Wrapper>
      <StyledCheckoutBtn disabled={isButtonDisabled} onClick={handleCheckout}>
        {isProcessing ? <Spinner /> : '確認訂購'}
      </StyledCheckoutBtn>
    </Wrapper>
  )
}
