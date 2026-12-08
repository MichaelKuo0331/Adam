import { useEffect, useRef, useState } from 'react'
import styled, { css, keyframes } from 'styled-components'

import { Z_INDEX } from '../../../constants'

const shakeAnimation = keyframes`
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-6px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(6px);
  }
`

const CustomDropdownContainer = styled.div`
  width: 100%;
  position: relative;
  margin-top: 12px;

  ${({ $showError }) =>
    $showError &&
    css`
      input:invalid ~ span {
        display: block;
      }
    `}
`

const DropdownButton = styled.button`
  position: relative;
  width: 100%;
  display: flex;
  color: rgba(0, 0, 0, 0.6);
  font-size: 18px;
  font-weight: 400;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.3);
  background: #fff;
  cursor: pointer;

  &:focus {
    outline: 0;
    border: 1px solid rgba(0, 0, 0, 0.87);
  }

  ${({ $invalid }) =>
    $invalid &&
    css`
      border-color: #e51731;
      animation: ${shakeAnimation} 0.3s ease-in-out;

      &:focus {
        border-color: #e51731;
      }
    `}

  &:hover {
    &::before {
      transform: translateY(calc(-50% + 2.7px));
      filter: brightness(1.5);
    }
  }

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    right: 6px;
    transform: translateY(-50%);
    width: 28px;
    height: 28px;
    background-image: url('/images-next/arrow-down.svg');
    background-size: cover;
    transition: transform 0.3s ease-in-out;
    ${
      /**
       * @param {Object} param
       * @param {boolean} param.isOpen
       */ ({ isOpen }) =>
        isOpen ? 'transform: translateY(-50%) rotate(180deg);' : ''
    }
  }
`

const OptionsList = styled.ul`
  position: absolute;
  color: rgba(0, 0, 0, 0.6);
  font-size: 18px;
  font-weight: 400;
  top: 100%;
  left: 0;
  width: 100%;
  list-style: none;
  padding: 0;
  margin: 0;
  border: 1px solid #ccc;
  border-radius: 8px;
  overflow: hidden;
  background-color: #fff;
  z-index: ${Z_INDEX.coverContent}; /* Ensure the options list appears above other content */
`

const Option = styled.li`
  padding: 8px 12px;
  cursor: pointer;

  &:hover {
    background-color: #c5dae6;
  }
`

const ConstraintInput = styled.input`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 48px;
  margin: 0;
  padding: 0;
  border: 0;
  opacity: 0;
  pointer-events: none;
`

const ErrorText = styled.span`
  color: #e51731;
  font-size: 14px;
  font-weight: 400;
  margin-top: 8px;
  display: none;
`

/**
 * @typedef {{name: string}} Option
 *
 * @typedef Props
 * @property {Option[]} options
 * @property {string} [defaultText]
 * @property {string} [name]
 * @property {boolean} [required]
 * @property {string} [errorMessage]
 * @property {(value: Option) => void} onSelect
 *
 * @param {Props} props
 * @returns {React.ReactNode}
 */
export default function CustomDropdown({
  options,
  defaultText = '請選擇',
  name,
  required = false,
  errorMessage = '',
  onSelect,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [showError, setShowError] = useState(false)
  const [selectedOption, setSelectedOption] = useState(
    /** @type {Option | null} */ (null)
  )

  const containerRef = useRef(/** @type {HTMLDivElement | null}*/ (null))

  const handleInvalid = (event) => {
    event.preventDefault()
    setShowError(true)
  }

  /** @type {import('react').MouseEventHandler<HTMLButtonElement>} */
  const toggleDropdown = (e) => {
    e.preventDefault()
    setIsOpen(!isOpen)
  }

  /** @param {Option} option */
  const selectOption = (option) => {
    setSelectedOption(option)
    setIsOpen(false)

    // Call the callback with the selected option
    if (onSelect) {
      onSelect(option)
    }
  }

  /** @param {PointerEvent} event */
  const handleOutsideClick = (event) => {
    if (
      containerRef.current &&
      !containerRef.current.contains(/** @type {Node} */ (event.target))
    ) {
      setIsOpen(false)
    }
  }

  useEffect(() => {
    document.addEventListener('click', handleOutsideClick)
    return () => {
      document.removeEventListener('click', handleOutsideClick)
    }
  }, [])

  return (
    <CustomDropdownContainer ref={containerRef} $showError={showError}>
      <DropdownButton
        type="button"
        isOpen={isOpen}
        $invalid={showError && !selectedOption}
        onClick={toggleDropdown}
      >
        {selectedOption ? selectedOption.name : defaultText}
      </DropdownButton>
      {required ? (
        <ConstraintInput
          name={name}
          required
          value={selectedOption?.name ?? ''}
          onChange={() => {}}
          onInvalid={handleInvalid}
          tabIndex={-1}
          aria-hidden="true"
        />
      ) : null}
      {errorMessage ? <ErrorText>{errorMessage}</ErrorText> : null}
      {isOpen && (
        <OptionsList>
          {options.map((option, index) => (
            <Option key={index} onClick={() => selectOption(option)}>
              {option.name}
            </Option>
          ))}
        </OptionsList>
      )}
    </CustomDropdownContainer>
  )
}
